import { useState, useCallback, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { NotionDatabase, AppSettings } from '../types';
import {
  getAccessToken,
  getDatabases,
  startOAuth,
  clearAccessToken,
} from '../services/notion';

const DEFAULT_SETTINGS: AppSettings = {
  defaultDbId: '',
  defaultDbName: '',
  quickMode: false,
  enableAISummary: true,
  enableAutoTag: true,
  notionAccessToken: '',
  notionWorkspaceName: '',
};

export function useNotion() {
  const [isConnected, setIsConnected] = useState(false);
  const [workspaceName, setWorkspaceName] = useState('');
  const [databases, setDatabases] = useState<NotionDatabase[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    const token = await getAccessToken();
    const wsName =
      (await SecureStore.getItemAsync('notion_workspace_name')) ?? '';
    const defaultDbId =
      (await SecureStore.getItemAsync('default_db_id')) ?? '';
    const defaultDbName =
      (await SecureStore.getItemAsync('default_db_name')) ?? '';
    const enableAISummary =
      (await SecureStore.getItemAsync('enable_ai_summary')) !== 'false';
    const enableAutoTag =
      (await SecureStore.getItemAsync('enable_auto_tag')) !== 'false';
    const quickMode =
      (await SecureStore.getItemAsync('quick_mode')) === 'true';

    setIsConnected(!!token);
    setWorkspaceName(wsName);
    setSettings({
      defaultDbId,
      defaultDbName,
      quickMode,
      enableAISummary,
      enableAutoTag,
      notionAccessToken: token ?? '',
      notionWorkspaceName: wsName,
    });
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const fetchDatabases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const dbs = await getDatabases();
      setDatabases(dbs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch databases');
    } finally {
      setLoading(false);
    }
  }, []);

  const selectDatabase = useCallback(
    async (db: NotionDatabase) => {
      await SecureStore.setItemAsync('default_db_id', db.id);
      await SecureStore.setItemAsync('default_db_name', db.name);
      setSettings((s) => ({
        ...s,
        defaultDbId: db.id,
        defaultDbName: db.name,
      }));
    },
    [],
  );

  const updateSetting = useCallback(
    async (key: keyof AppSettings, value: boolean | string) => {
      const storageKey = {
        enableAISummary: 'enable_ai_summary',
        enableAutoTag: 'enable_auto_tag',
        quickMode: 'quick_mode',
      }[key as string];

      if (storageKey) {
        await SecureStore.setItemAsync(storageKey, String(value));
      }
      setSettings((s) => ({ ...s, [key]: value }));
    },
    [],
  );

  const connectNotion = useCallback(() => {
    startOAuth();
  }, []);

  const disconnectNotion = useCallback(async () => {
    await clearAccessToken();
    await SecureStore.deleteItemAsync('notion_workspace_name');
    setIsConnected(false);
    setWorkspaceName('');
    setDatabases([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    isConnected,
    workspaceName,
    databases,
    settings,
    loading,
    error,
    loadSettings,
    fetchDatabases,
    selectDatabase,
    updateSetting,
    connectNotion,
    disconnectNotion,
  };
}
