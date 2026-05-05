import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { ProcessingStatus } from '../types';
import { Colors, FontSize, Spacing, Radius } from '../constants/theme';

const STATUS_LABELS: Partial<Record<ProcessingStatus, string>> = {
  uploading: '音声をアップロード中...',
  transcribing: '文字起こし中...',
  summarizing: 'AI要約を生成中...',
  saving: 'Notionに保存中...',
  done: '保存完了！',
  error: 'エラーが発生しました',
};

interface Props {
  status: ProcessingStatus;
  error?: string | null;
}

export function ProcessingModal({ status, error }: Props) {
  const visible = status !== 'idle' && status !== 'recording';
  const isDone = status === 'done';
  const isError = status === 'error';

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          {isError ? (
            <Text style={styles.errorIcon}>❌</Text>
          ) : isDone ? (
            <Text style={styles.doneIcon}>✅</Text>
          ) : (
            <ActivityIndicator size="large" color={Colors.blue} />
          )}
          <Text style={[styles.label, isError && styles.errorText]}>
            {isError ? error ?? 'エラーが発生しました' : STATUS_LABELS[status]}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    minWidth: 200,
    gap: Spacing.md,
  },
  label: {
    color: Colors.text,
    fontSize: FontSize.base,
    textAlign: 'center',
  },
  errorText: {
    color: Colors.red,
  },
  doneIcon: {
    fontSize: 36,
  },
  errorIcon: {
    fontSize: 36,
  },
});
