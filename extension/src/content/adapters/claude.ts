import { ChatAdapter } from '../../types';

export class ClaudeAdapter implements ChatAdapter {
  platform = 'claude';

  getChatContainer(): Element | null {
    return document.querySelector('[data-testid="chat-messages"]') ||
           document.querySelector('.conversation') ||
           document.querySelector('main');
  }

  getMessages(container: Element): Element[] {
    return Array.from(container.querySelectorAll('[data-testid="message"]') ||
                     container.querySelectorAll('.message'));
  }

  getMessageContent(message: Element): string {
    const contentElement = message.querySelector('.message-content') ||
                          message.querySelector('[data-testid="message-content"]') ||
                          message;
    return contentElement?.textContent?.trim() || '';
  }
}