import * as SecureStore from 'expo-secure-store';
import { getDatabases, createPage } from '../notion';

const mockSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('notion.getDatabases', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSecureStore.getItemAsync.mockResolvedValue('test-token');
  });

  it('returns parsed databases', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [
          {
            id: 'db-1',
            title: [{ plain_text: 'My DB' }],
            icon: { type: 'emoji', emoji: '📋' },
          },
        ],
      }),
    });

    const dbs = await getDatabases();
    expect(dbs).toHaveLength(1);
    expect(dbs[0].id).toBe('db-1');
    expect(dbs[0].name).toBe('My DB');
    expect(dbs[0].icon).toBe('📋');
  });

  it('includes Notion-Version header', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    });

    await getDatabases();
    const headers = mockFetch.mock.calls[0][1].headers;
    expect(headers['Notion-Version']).toBe('2022-06-28');
  });

  it('throws when not connected', async () => {
    mockSecureStore.getItemAsync.mockResolvedValue(null);
    await expect(getDatabases()).rejects.toThrow('Notion not connected');
  });
});

describe('notion.createPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSecureStore.getItemAsync.mockResolvedValue('test-token');
  });

  it('sends correct page structure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 'page-123' }),
    });

    const pageId = await createPage({
      databaseId: 'db-1',
      title: 'テスト',
      summary: '要約',
      transcript: '全文テキスト',
      tags: ['タグ1'],
      actionItems: ['タスクA'],
      category: '会議',
      duration: 90,
    });

    expect(pageId).toBe('page-123');

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.parent.database_id).toBe('db-1');
    expect(body.properties.Name.title[0].text.content).toBe('テスト');

    const calloutBlock = body.children[0];
    expect(calloutBlock.type).toBe('callout');
    expect(calloutBlock.callout.color).toBe('blue_background');
  });

  it('includes action items as to_do blocks', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 'page-456' }),
    });

    await createPage({
      databaseId: 'db-1',
      title: 'テスト',
      summary: '要約',
      transcript: '全文',
      tags: [],
      actionItems: ['タスク1', 'タスク2'],
      category: 'タスク',
      duration: 60,
    });

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    const todoBlocks = body.children.filter(
      (b: { type: string }) => b.type === 'to_do',
    );
    expect(todoBlocks).toHaveLength(2);
  });
});
