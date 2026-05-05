import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';

const WHISPER_ENDPOINT = 'https://api.openai.com/v1/audio/transcriptions';
const TIMEOUT_MS = 30000;

async function getApiKey(): Promise<string> {
  const stored = await SecureStore.getItemAsync('openai_api_key');
  const envKey = process.env.EXPO_PUBLIC_OPENAI_KEY;
  const key = stored ?? envKey;
  if (!key) throw new Error('OpenAI API key not configured');
  return key;
}

export async function transcribeAudio(
  audioUri: string,
  language = 'ja',
): Promise<string> {
  const apiKey = await getApiKey();

  const formData = new FormData();
  formData.append('file', {
    uri: audioUri,
    name: 'audio.m4a',
    type: 'audio/m4a',
  } as unknown as Blob);
  formData.append('model', 'whisper-1');
  if (language) formData.append('language', language);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(WHISPER_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
      signal: controller.signal,
    });

    if (response.status === 401) throw new Error('Invalid OpenAI API key');
    if (response.status === 429) throw new Error('OpenAI rate limit exceeded');
    if (!response.ok) throw new Error(`Whisper API error: ${response.status}`);

    const data = await response.json();
    return data.text as string;
  } finally {
    clearTimeout(timeoutId);
    await FileSystem.deleteAsync(audioUri, { idempotent: true });
  }
}

export async function saveOpenAIKey(key: string): Promise<void> {
  await SecureStore.setItemAsync('openai_api_key', key);
}
