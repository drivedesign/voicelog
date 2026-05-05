import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NotionDatabase } from '../types';
import { Colors, FontSize, Spacing, Radius } from '../constants/theme';

interface Props {
  database: NotionDatabase;
  isSelected: boolean;
  onSelect: (db: NotionDatabase) => void;
}

export function NotionCard({ database, isSelected, onSelect }: Props) {
  return (
    <TouchableOpacity
      style={[styles.container, isSelected && styles.selected]}
      onPress={() => onSelect(database)}
    >
      {database.icon && <Text style={styles.icon}>{database.icon}</Text>}
      <Text style={styles.name} numberOfLines={1}>
        {database.name}
      </Text>
      {isSelected && <Text style={styles.check}>✓</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: Spacing.sm,
  },
  selected: {
    borderColor: Colors.blue,
    backgroundColor: Colors.blueBg,
  },
  icon: {
    fontSize: FontSize.base,
  },
  name: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.base,
  },
  check: {
    color: Colors.blue,
    fontSize: FontSize.base,
    fontWeight: '600',
  },
});
