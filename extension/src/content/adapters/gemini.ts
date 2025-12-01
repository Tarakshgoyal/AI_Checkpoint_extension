import { ChatAdapter } from '../../types';

export class GeminiAdapter implements ChatAdapter {
  platform = 'gemini';

  getChatContainer(): Element | null {
    return document.querySelector('.conversation-container') ||
           document.querySelector('[data-testid="chat-container"]') ||
           document.querySelector('main');
  }

  getMessages(container: Element): Element[] {
    return Array.from(container.querySelectorAll('.message-container') ||
                     container.querySelectorAll('[role="presentation"]'));
  }

  getMessageContent(message: Element): string {
    const contentElement = message.querySelector('.message-content') ||
                          message.querySelector('[data-testid="message-text"]') ||
                          message;
    return contentElement?.textContent?.trim() || '';
  }
}