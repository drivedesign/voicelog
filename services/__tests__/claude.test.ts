import { summarizeTranscript } from '../claude';

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('claude.summarizeTranscript', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.EXPO_PUBLIC_ANTHROPIC_KEY = 'test-anthropic-key';
  });

  it('parses valid JSON response correctly', async () => {
    const mockStructured = {
      title: 'テスト会議',
      summary: '会議の要約です',
      tags: ['会議', 'テスト'],
      actionItems: ['タスクA', 'タスクB'],
      category: '会議',
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        content: [{ text: JSON.stringify(mockStructured) }],
      }),
    });

    const result = await summarizeTranscript('テスト文字起こし');
    expect(result.title).toBe('テスト会議');
    expect(result.category).toBe('会議');
    expect(result.tags).toHaveLength(2);
  });

  it('returns fallback on invalid JSON', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        content: [{ text: 'これはJSONではありません' }],
      }),
    });

    const result = await summarizeTranscript('テスト');
    expect(result.title).toBe('音声メモ');
    expect(result.tags).toHaveLength(0);
  });

  it('truncates title to 15 characters', async () => {
    const longTitle = 'これは非常に長いタイトルです超過分';
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        content: [
          {
            text: JSON.stringify({
              title: longTitle,
              summary: 'テスト',
              tags: [],
              actionItems: [],
              category: '雑談',
            }),
          },
        ],
      }),
    });

    const result = await summarizeTranscript('テスト');
    expect(result.title.length).toBeLessThanOrEqual(15);
  });

  it('limits tags to 3 items', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        content: [
          {
            text: JSON.stringify({
              title: 'テスト',
              summary: 'テスト',
              tags: ['A', 'B', 'C', 'D', 'E'],
              actionItems: [],
              category: 'アイデア',
            }),
          },
        ],
      }),
    });

    const result = await summarizeTranscript('テスト');
    expect(result.tags).toHaveLength(3);
  });

  it('throws when API key is missing', async () => {
    delete process.env.EXPO_PUBLIC_ANTHROPIC_KEY;
    await expect(summarizeTranscript('test')).rejects.toThrow(
      'Anthropic API key not configured',
    );
  });
});
