import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { handleOAuthCallback } from '../services/notion';
import { Colors, FontSize, Spacing } from '../constants/theme';

export default function OAuthCallbackScreen() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const process = async (url: string) => {
      const { queryParams } = Linking.parse(url);
      const code = queryParams?.code as string | undefined;
      if (!code) {
        setError('認証コードが見つかりません');
        return;
      }
      try {
        await handleOAuthCallback(code);
        router.replace('/settings');
      } catch (err) {
        setError(err instanceof Error ? err.message : '認証に失敗しました');
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) process(url);
    });

    const sub = Linking.addEventListener('url', ({ url }) => process(url));
    return () => sub.remove();
  }, [router]);

  return (
    <View style={styles.container}>
      {error ? (
        <>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorText}>{error}</Text>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={Colors.blue} />
          <Text style={styles.text}>Notionと接続中...</Text>
        </>
      )}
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
  errorIcon: {
    fontSize: 48,
  },
  errorText: {
    color: Colors.red,
    fontSize: FontSize.base,
    textAlign: 'center',
    padding: Spacing.base,
  },
});
