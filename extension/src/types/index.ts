export interface Checkpoint {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  elementId: string;
  scrollPosition: number;
  platform?: 'chatgpt' | 'claude' | 'gemini';
}

export interface ChatAdapter {
  getChatContainer(): Element | null;
  getMessages(container: Element): Element[];
  getMessageContent(message: Element): string;
  platform: string;
}

export interface ExportOptions {
  format: 'pdf' | 'markdown';
  includeTimestamps: boolean;
  title?: string;
}

export interface SyncSettings {
  enabled: boolean;
  apiUrl: string;
  token?: string;
}