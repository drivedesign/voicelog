import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { QueueItem } from '../types';
import { transcribeAudio } from './whisper';
import { summarizeTranscript } from './claude';
import { createPage, getAccessToken } from './notion';
import * as SecureStore from 'expo-secure-store';

const QUEUE_KEY = 'voicelog_offline_queue';
const MAX_RETRIES = 3;

async function loadQueue(): Promise<QueueItem[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as QueueItem[];
  } catch {
    return [];
  }
}

async function saveQueue(items: QueueItem[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

export async function enqueue(item: QueueItem): Promise<void> {
  const queue = await loadQueue();
  queue.push(item);
  await saveQueue(queue);
}

export async function getQueueLength(): Promise<number> {
  const queue = await loadQueue();
  return queue.length;
}

export async function processQueue(): Promise<void> {
  const netState = await NetInfo.fetch();
  if (!netState.isConnected) return;

  const queue = await loadQueue();
  if (queue.length === 0) return;

  const defaultDbId = await SecureStore.getItemAsync('default_db_id');
  if (!defaultDbId) return;

  const remaining: QueueItem[] = [];

  for (const item of queue) {
    try {
      let transcript = item.transcript;
      if (!transcript && item.audioUri) {
        transcript = await transcribeAudio(item.audioUri);
      }

      const structured = await summarizeTranscript(transcript);
      await createPage({
        databaseId: defaultDbId,
        title: structured.title,
        summary: structured.summary,
        transcript,
        tags: structured.tags,
        actionItems: structured.actionItems,
        category: structured.category,
        duration: 0,
      });
    } catch {
      if (item.retryCount < MAX_RETRIES) {
        remaining.push({ ...item, retryCount: item.retryCount + 1 });
      }
    }
  }

  await saveQueue(remaining);
}

export function subscribeToNetwork(onReconnect: () => void): () => void {
  return NetInfo.addEventListener((state) => {
    if (state.isConnected) onReconnect();
  });
}
