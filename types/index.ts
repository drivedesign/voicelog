export type ProcessingStatus =
  | 'idle'
  | 'recording'
  | 'uploading'
  | 'transcribing'
  | 'summarizing'
  | 'saving'
  | 'done'
  | 'error';

export interface VoiceLog {
  id: string;
  title: string;
  summary: string;
  transcript: string;
  tags: string[];
  actionItems: string[];
  category: 'アイデア' | '会議' | '通話後' | 'タスク' | '雑談';
  createdAt: Date;
  duration: number;
  notionPageId?: string;
  notionDbId?: string;
}

export interface NotionDatabase {
  id: string;
  name: string;
  icon?: string;
}

export interface AppSettings {
  defaultDbId: string;
  defaultDbName: string;
  quickMode: boolean;
  enableAISummary: boolean;
  enableAutoTag: boolean;
  notionAccessToken: string;
  notionWorkspaceName: string;
}

export interface QueueItem {
  id: string;
  audioUri: string;
  transcript: string;
  createdAt: Date;
  retryCount: number;
}

export interface StructuredSummary {
  title: string;
  summary: string;
  tags: string[];
  actionItems: string[];
  category: VoiceLog['category'];
}
