import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Colors, FontSize, Spacing } from '../../constants/theme';

export default function LogsScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.emoji}>📋</Text>
        <Text style={styles.title}>ログ一覧</Text>
        <Text style={styles.subtitle}>
          録音したログがここに表示されます。{'\n'}
          Notionと連携するとページへのリンクが表示されます。
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  emoji: {
    fontSize: 48,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '600',
  },
  subtitle: {
    color: Colors.textMid,
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
});
