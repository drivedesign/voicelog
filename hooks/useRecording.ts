import { useState, useCallback, useRef, useEffect } from 'react';
import { ProcessingStatus, StructuredSummary, VoiceLog } from '../types';
import * as audioService from '../services/audio';
import { transcribeAudio } from '../services/whisper';
import { summarizeTranscript } from '../services/claude';
import { createPage, getAccessToken } from '../services/notion';
import { enqueue, processQueue } from '../services/queue';
import * as SecureStore from 'expo-secure-store';
import 'react-native-get-random-values';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface RecordingState {
  status: ProcessingStatus;
  duration: number;
  transcript: string;
  structured: StructuredSummary | null;
  error: string | null;
  lastLog: VoiceLog | null;
}

export function useRecording() {
  const [state, setState] = useState<RecordingState>({
    status: 'idle',
    duration: 0,
    transcript: '',
    structured: null,
    error: null,
    lastLog: null,
  });

  const durationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const durationRef = useRef(0);

  const updateStatus = (status: ProcessingStatus) =>
    setState((s) => ({ ...s, status }));

  useEffect(() => {
    return () => {
      if (durationInterval.current) clearInterval(durationInterval.current);
    };
  }, []);

  const startDurationTimer = useCallback(() => {
    durationRef.current = 0;
    setState((s) => ({ ...s, duration: 0 }));
    durationInterval.current = setInterval(() => {
      durationRef.current += 1;
      setState((s) => ({ ...s, duration: durationRef.current }));
    }, 1000);
  }, []);

  const stopDurationTimer = useCallback(() => {
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
      durationInterval.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      updateStatus('recording');
      await audioService.startRecording();
      startDurationTimer();
    } catch (err) {
      setState((s) => ({
        ...s,
        status: 'error',
        error: err instanceof Error ? err.message : 'Recording failed',
      }));
    }
  }, [startDurationTimer]);

  const stopRecording = useCallback(async () => {
    stopDurationTimer();
    const duration = durationRef.current;

    try {
      updateStatus('uploading');
      const audioUri = await audioService.stopRecording();

      updateStatus('transcribing');
      const transcript = await transcribeAudio(audioUri);
      setState((s) => ({ ...s, transcript }));

      const defaultDbId = await SecureStore.getItemAsync('default_db_id');
      const token = await getAccessToken();

      let structured: StructuredSummary;
      updateStatus('summarizing');
      structured = await summarizeTranscript(transcript);
      setState((s) => ({ ...s, structured }));

      if (token && defaultDbId) {
        updateStatus('saving');
        const notionPageId = await createPage({
          databaseId: defaultDbId,
          title: structured.title,
          summary: structured.summary,
          transcript,
          tags: structured.tags,
          actionItems: structured.actionItems,
          category: structured.category,
          duration,
        });

        const log: VoiceLog = {
          id: generateId(),
          title: structured.title,
          summary: structured.summary,
          transcript,
          tags: structured.tags,
          actionItems: structured.actionItems,
          category: structured.category,
          createdAt: new Date(),
          duration,
          notionPageId,
          notionDbId: defaultDbId,
        };
        setState((s) => ({ ...s, status: 'done', lastLog: log }));
      } else {
        await enqueue({
          id: generateId(),
          audioUri: '',
          transcript,
          createdAt: new Date(),
          retryCount: 0,
        });
        setState((s) => ({ ...s, status: 'done' }));
        processQueue().catch(() => undefined);
      }
    } catch (err) {
      setState((s) => ({
        ...s,
        status: 'error',
        error: err instanceof Error ? err.message : 'Processing failed',
      }));
    }
  }, [stopDurationTimer]);

  const cancelRecording = useCallback(async () => {
    stopDurationTimer();
    await audioService.cancelRecording();
    setState({
      status: 'idle',
      duration: 0,
      transcript: '',
      structured: null,
      error: null,
      lastLog: null,
    });
  }, [stopDurationTimer]);

  const resetToIdle = useCallback(() => {
    setState((s) => ({ ...s, status: 'idle', error: null }));
  }, []);

  return {
    ...state,
    startRecording,
    stopRecording,
    cancelRecording,
    resetToIdle,
  };
}
