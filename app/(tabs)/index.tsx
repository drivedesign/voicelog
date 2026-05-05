import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRecording } from '../../hooks/useRecording';
import { useNotion } from '../../hooks/useNotion';
import { RecordButton } from '../../components/RecordButton';
import { WaveformView } from '../../components/WaveformView';
import { ProcessingModal } from '../../components/ProcessingModal';
import { LogItem } from '../../components/LogItem';
import { Colors, FontSize, Spacing } from '../../constants/theme';
import { VoiceLog } from '../../types';

export default function HomeScreen() {
  const {
    status,
    duration,
    error,
    lastLog,
    startRecording,
    stopRecording,
    resetToIdle,
  } = useRecording();
  const { settings } = useNotion();

  const recentLogs = useRef<VoiceLog[]>([]);

  useEffect(() => {
    if (status === 'done' && lastLog) {
      recentLogs.current = [lastLog, ...recentLogs.current].slice(0, 5);
      const timer = setTimeout(resetToIdle, 2500);
      return () => clearTimeout(timer);
    }
  }, [status, lastLog, resetToIdle]);

  const isRecording = status === 'recording';
  const isProcessing =
    status === 'uploading' ||
    status === 'transcribing' ||
    status === 'summarizing' ||
    status === 'saving';

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Page header */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageEmoji}>🎙️</Text>
          <Text style={styles.pageTitle}>Voicelog</Text>
        </View>

        {/* DB property row */}
        <View style={styles.propertyRow}>
          <Text style={styles.propertyLabel}>保存先</Text>
          <Text style={styles.propertyValue}>
            {settings.defaultDbName || '未設定（設定タブで選択）'}
          </Text>
        </View>

        {/* Recording block */}
        <View style={styles.recordBlock}>
          {isRecording && <WaveformView isRecording={true} />}
          <RecordButton
            status={status}
            duration={duration}
            onStart={startRecording}
            onStop={stopRecording}
          />
        </View>

        {/* Recent logs */}
        {recentLogs.current.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>最近のログ</Text>
            {recentLogs.current.map((log) => (
              <LogItem key={log.id} log={log} />
            ))}
          </View>
        )}
      </ScrollView>

      <ProcessingModal status={status} error={error} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  pageEmoji: {
    fontSize: FontSize.xl,
  },
  pageTitle: {
    color: Colors.text,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  propertyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.bgSecondary,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  propertyLabel: {
    color: Colors.textDim,
    fontSize: FontSize.sm,
    minWidth: 48,
  },
  propertyValue: {
    color: Colors.textMid,
    fontSize: FontSize.sm,
    flex: 1,
  },
  recordBlock: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    minHeight: 160,
    justifyContent: 'center',
  },
  section: {
    marginTop: Spacing.base,
  },
  sectionTitle: {
    color: Colors.textDim,
    fontSize: FontSize.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
});
