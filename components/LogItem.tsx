import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { VoiceLog } from '../types';
import { Colors, FontSize, Spacing, Radius } from '../constants/theme';

const CATEGORY_COLORS: Record<VoiceLog['category'], string> = {
  アイデア: Colors.blue,
  会議: Colors.green,
  通話後: Colors.yellow,
  タスク: Colors.red,
  雑談: Colors.textMid,
};

interface Props {
  log: VoiceLog;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function LogItem({ log }: Props) {
  const categoryColor = CATEGORY_COLORS[log.category] ?? Colors.textMid;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {log.title}
        </Text>
        <Text style={styles.duration}>{formatDuration(log.duration)}</Text>
      </View>
      <Text style={styles.summary} numberOfLines={2}>
        {log.summary}
      </Text>
      <View style={styles.footer}>
        <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}33` }]}>
          <Text style={[styles.categoryText, { color: categoryColor }]}>
            {log.category}
          </Text>
        </View>
        {log.tags.map((tag) => (
          <View key={tag} style={styles.tagBadge}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    gap: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.base,
    fontWeight: '600',
    flex: 1,
    marginRight: Spacing.sm,
  },
  duration: {
    color: Colors.textDim,
    fontSize: FontSize.xs,
    fontVariant: ['tabular-nums'],
  },
  summary: {
    color: Colors.textMid,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  categoryText: {
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  tagBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgSecondary,
  },
  tagText: {
    color: Colors.textMid,
    fontSize: FontSize.xs,
  },
});
