import { ChatAdapter } from '../../types';

const API_BASE_URL = 'http://localhost:5000';

export class ChatGPTAdapter implements ChatAdapter {
  platform = 'chatgpt';
  private token: string | null = null;

  constructor(token?: string) {
    if (token) {
      this.token = token;
    }
  }

  setToken(token: string) {
    this.token = token;
  }

  async saveCheckpoint(content: string, elementId?: string) {
    if (!this.token) {
      throw new Error('Authentication token not set');
    }

    const checkpoint = {
      title: 'ChatGPT Conversation',
      content,
      platform: this.platform,
      element_id: elementId,
      scroll_position: window.scrollY
    };

    const response = await fetch(`${API_BASE_URL}/checkpoints`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(checkpoint)
    });

    return response.json();
  }

  getChatContainer(): Element | null {
    return document.querySelector('[data-testid="conversation-turn"]')?.parentElement || 
           document.querySelector('main') ||
           document.querySelector('.flex.flex-col.items-center');
  }

  getMessages(container: Element): Element[] {
    return Array.from(container.querySelectorAll('[data-testid="conversation-turn"]'));
  }

  getMessageContent(message: Element): string {
    const contentElement = message.querySelector('.markdown') || 
                          message.querySelector('[data-message-author-role]') ||
                          message;
    return contentElement?.textContent?.trim() || '';
  }
}