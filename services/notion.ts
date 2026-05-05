import * as SecureStore from 'expo-secure-store';
import * as Linking from 'expo-linking';
import { NotionDatabase, VoiceLog } from '../types';

const NOTION_API_BASE = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync('notion_access_token');
}

export async function saveAccessToken(token: string): Promise<void> {
  await SecureStore.setItemAsync('notion_access_token', token);
}

export async function clearAccessToken(): Promise<void> {
  await SecureStore.deleteItemAsync('notion_access_token');
}

async function notionFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = await getAccessToken();
  if (!token) throw new Error('Notion not connected');

  return fetch(`${NOTION_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
}

export async function getDatabases(): Promise<NotionDatabase[]> {
  const response = await notionFetch('/search', {
    method: 'POST',
    body: JSON.stringify({
      filter: { value: 'database', property: 'object' },
      sort: { direction: 'descending', timestamp: 'last_edited_time' },
    }),
  });

  if (!response.ok) throw new Error(`Notion API error: ${response.status}`);

  const data = await response.json();
  return (data.results ?? []).map((db: Record<string, unknown>) => {
    const titleArr = (db.title as Array<{ plain_text: string }>) ?? [];
    const iconObj = db.icon as { type?: string; emoji?: string } | null;
    return {
      id: db.id as string,
      name: titleArr.map((t) => t.plain_text).join('') || 'Untitled',
      icon: iconObj?.type === 'emoji' ? iconObj.emoji : undefined,
    };
  });
}

interface CreatePageParams {
  databaseId: string;
  title: string;
  summary: string;
  transcript: string;
  tags: string[];
  actionItems: string[];
  category: VoiceLog['category'];
  duration: number;
}

export async function createPage(params: CreatePageParams): Promise<string> {
  const {
    databaseId,
    title,
    summary,
    transcript,
    tags,
    actionItems,
    category,
    duration,
  } = params;

  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60);
  const durationStr = `${minutes}:${String(seconds).padStart(2, '0')}`;

  const actionItemBlocks = actionItems.map((item) => ({
    object: 'block',
    type: 'to_do',
    to_do: {
      rich_text: [{ type: 'text', text: { content: item } }],
      checked: false,
    },
  }));

  const body = {
    parent: { database_id: databaseId },
    properties: {
      Name: {
        title: [{ text: { content: title } }],
      },
      Tags: {
        multi_select: tags.map((tag) => ({ name: tag })),
      },
      Category: {
        select: { name: category },
      },
      Duration: {
        rich_text: [{ text: { content: durationStr } }],
      },
    },
    children: [
      {
        object: 'block',
        type: 'callout',
        callout: {
          rich_text: [{ type: 'text', text: { content: summary } }],
          icon: { emoji: '📝' },
          color: 'blue_background',
        },
      },
      ...(actionItems.length > 0
        ? [
            {
              object: 'block',
              type: 'heading_3',
              heading_3: {
                rich_text: [{ text: { content: 'アクションアイテム' } }],
              },
            },
            ...actionItemBlocks,
          ]
        : []),
      { object: 'block', type: 'divider', divider: {} },
      {
        object: 'block',
        type: 'heading_3',
        heading_3: {
          rich_text: [{ text: { content: '全文' } }],
        },
      },
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ type: 'text', text: { content: transcript } }],
        },
      },
    ],
  };

  const response = await notionFetch('/pages', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Notion page creation failed: ${JSON.stringify(err)}`);
  }

  const data = await response.json();
  return data.id as string;
}

export function startOAuth(): void {
  const clientId = process.env.EXPO_PUBLIC_NOTION_CLIENT_ID;
  const redirectUri = 'voicelog://oauth';
  const authUrl =
    `https://api.notion.com/v1/oauth/authorize` +
    `?client_id=${clientId}` +
    `&response_type=code` +
    `&owner=user` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}`;
  Linking.openURL(authUrl);
}

export async function handleOAuthCallback(code: string): Promise<void> {
  const vercelApiUrl = process.env.EXPO_PUBLIC_VERCEL_API_URL;
  if (!vercelApiUrl) throw new Error('Vercel API URL not configured');

  const response = await fetch(`${vercelApiUrl}/api/notion-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) throw new Error('Token exchange failed');

  const data = await response.json();
  await saveAccessToken(data.access_token);

  if (data.workspace_name) {
    await SecureStore.setItemAsync('notion_workspace_name', data.workspace_name);
  }
}
