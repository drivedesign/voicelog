import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import * as Linking from 'expo-linking';
import { Colors } from '../constants/theme';

export default function RootLayout() {
  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      const parsed = Linking.parse(url);
      // Handled by individual screens via useURL()
    });
    return () => subscription.remove();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.bg },
        headerTintColor: Colors.text,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.bgSecondary,
        },
        tabBarActiveTintColor: Colors.blue,
        tabBarInactiveTintColor: Colors.textDim,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: '録音', tabBarLabel: '録音' }}
      />
      <Tabs.Screen
        name="logs"
        options={{ title: 'ログ', tabBarLabel: 'ログ' }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: '設定', tabBarLabel: '設定' }}
      />
    </Tabs>
  );
}
