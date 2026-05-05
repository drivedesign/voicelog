import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import { transcribeAudio } from '../whisper';

const mockSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const mockFileSystem = FileSystem as jest.Mocked<typeof FileSystem>;

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('whisper.transcribeAudio', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSecureStore.getItemAsync.mockResolvedValue(null);
    process.env.EXPO_PUBLIC_OPENAI_KEY = 'test-key';
  });

  it('returns transcript on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ text: 'テスト文字起こし' }),
    });

    const result = await transcribeAudio('/tmp/audio.m4a');
    expect(result).toBe('テスト文字起こし');
    expect(mockFileSystem.deleteAsync).toHaveBeenCalledWith('/tmp/audio.m4a', {
      idempotent: true,
    });
  });

  it('throws on 401 unauthorized', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 401 });
    await expect(transcribeAudio('/tmp/audio.m4a')).rejects.toThrow(
      'Invalid OpenAI API key',
    );
  });

  it('throws on 429 rate limit', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 429 });
    await expect(transcribeAudio('/tmp/audio.m4a')).rejects.toThrow(
      'OpenAI rate limit exceeded',
    );
  });

  it('throws when API key is missing', async () => {
    delete process.env.EXPO_PUBLIC_OPENAI_KEY;
    await expect(transcribeAudio('/tmp/audio.m4a')).rejects.toThrow(
      'OpenAI API key not configured',
    );
  });

  it('prefers SecureStore key over env key', async () => {
    mockSecureStore.getItemAsync.mockResolvedValue('stored-key');
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ text: 'result' }),
    });

    await transcribeAudio('/tmp/audio.m4a');
    const authHeader = mockFetch.mock.calls[0][1].headers.Authorization;
    expect(authHeader).toBe('Bearer stored-key');
  });
});
