import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useRecording } from '../hooks/useRecording';
import { Colors, FontSize, Spacing } from '../constants/theme';

export default function ShortcutScreen() {
  const router = useRouter();
  const { startRecording } = useRecording();

  useEffect(() => {
    const handleURL = async (url: string) => {
      const { hostname } = Linking.parse(url);
      if (hostname === 'record') {
        await startRecording();
        router.replace('/');
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) handleURL(url);
    });

    const sub = Linking.addEventListener('url', ({ url }) => handleURL(url));
    return () => sub.remove();
  }, [startRecording, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.blue} />
      <Text style={styles.text}>起動中...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  text: {
    color: Colors.textMid,
    fontSize: FontSize.base,
  },
});
