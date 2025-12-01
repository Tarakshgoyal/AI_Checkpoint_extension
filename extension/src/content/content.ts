// Content script for AI chat platforms
class CheckpointManager {
  private checkpoints: any[] = [];
  private sidebar: HTMLElement | null = null;
  private platform: string = '';

  constructor() {
    this.detectPlatform();
    this.init();
  }

  private detectPlatform() {
    const hostname = window.location.hostname;
    if (hostname.includes('chatgpt') || hostname.includes('openai')) {
      this.platform = 'ChatGPT';
    } else if (hostname.includes('claude') || hostname.includes('anthropic')) {
      this.platform = 'Claude';
    } else if (hostname.includes('gemini') || hostname.includes('bard')) {
      this.platform = 'Gemini';
    }
  }

  private init() {
    console.log('CheckpointManager initialized on:', window.location.hostname);
    this.loadCheckpoints();
    this.createSidebar();
    setTimeout(() => {
      this.addCheckpointButtons();
    }, 2000);
    this.observeChanges();
  }

  private async loadCheckpoints() {
    const result = await chrome.storage.local.get(['checkpoints']);
    this.checkpoints = result.checkpoints || [];
    this.updateSidebar();
  }

  private createSidebar() {
    if (this.sidebar) return;

    this.sidebar = document.createElement('div');
    this.sidebar.id = 'ai-checkpoint-sidebar';
    this.sidebar.style.cssText = `
      position: fixed;
      top: 0;
      right: 0;
      width: 300px;
      height: 100vh;
      background: white;
      border-left: 1px solid #e5e7eb;
      box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
      z-index: 10000;
      transform: translateX(0);
      transition: transform 0.3s ease;
      font-family: system-ui, sans-serif;
    `;
    
    this.sidebar.innerHTML = `
      <div style="height: 100%; display: flex; flex-direction: column;">
        <div style="padding: 16px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 16px; font-weight: 600; color: #1f2937;">Checkpoints</h3>
          <button id="toggle-sidebar" style="background: none; border: none; font-size: 18px; cursor: pointer; color: #6b7280;">×</button>
        </div>
        <div id="checkpoint-list" style="flex: 1; overflow-y: auto; padding: 8px;">
          <p style="padding: 16px; color: #666; text-align: center; margin: 0;">No checkpoints yet</p>
        </div>
        <div style="padding: 16px; border-top: 1px solid #e5e7eb; display: flex; gap: 8px;">
          <button id="export-btn" style="flex: 1; padding: 8px 12px; border: 1px solid #d1d5db; background: white; border-radius: 4px; font-size: 12px; cursor: pointer;">Export MD</button>
          <button id="clear-btn" style="flex: 1; padding: 8px 12px; border: 1px solid #d1d5db; background: white; border-radius: 4px; font-size: 12px; cursor: pointer;">Clear All</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.sidebar);
    
    const toggleBtn = document.getElementById('toggle-sidebar');
    toggleBtn?.addEventListener('click', () => {
      const isCollapsed = this.sidebar?.style.transform === 'translateX(280px)';
      if (this.sidebar) {
        this.sidebar.style.transform = isCollapsed ? 'translateX(0)' : 'translateX(280px)';
      }
    });

    const exportBtn = document.getElementById('export-btn');
    exportBtn?.addEventListener('click', () => this.exportMarkdown());

    const clearBtn = document.getElementById('clear-btn');
    clearBtn?.addEventListener('click', () => this.clearAll());

    (window as any).checkpointManager = this;
  }

  private addCheckpointButtons() {
    const messages = this.getMessageElements();
    console.log('Found messages:', messages.length);
    
    messages.forEach((message, index) => {
      if (message.querySelector('.checkpoint-btn')) return;
      
      const btn = document.createElement('button');
      btn.className = 'checkpoint-btn';
      btn.innerHTML = '📌';
      btn.title = 'Create checkpoint';
      btn.style.cssText = `
        position: absolute;
        top: 8px;
        right: 8px;
        background: #3b82f6;
        color: white;
        border: none;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        font-size: 12px;
        cursor: pointer;
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.2s;
      `;
      
      btn.onclick = () => this.createCheckpoint(message, index);
      
      message.style.position = 'relative';
      message.appendChild(btn);
      
      // Show button on hover
      message.addEventListener('mouseenter', () => {
        btn.style.opacity = '1';
      });
      
      message.addEventListener('mouseleave', () => {
        btn.style.opacity = '0';
      });
    });
  }

  private getMessageElements(): HTMLElement[] {
    // Current ChatGPT selectors
    const messages = Array.from(document.querySelectorAll('[data-message-author-role]')) as HTMLElement[];
    console.log('Found', messages.length, 'messages');
    return messages;
  }

  private async createCheckpoint(messageElement: HTMLElement, index: number) {
    const content = messageElement.innerText || messageElement.textContent || '';
    const title = content.substring(0, 50) + (content.length > 50 ? '...' : '');
    
    // Create unique ID for the message element
    const elementId = `checkpoint-${Date.now()}`;
    messageElement.setAttribute('data-checkpoint-id', elementId);
    
    const checkpoint = {
      id: Date.now().toString(),
      title,
      content,
      platform: this.platform,
      timestamp: new Date().toISOString(),
      elementId,
      scrollPosition: window.scrollY
    };
    
    this.checkpoints.push(checkpoint);
    await chrome.storage.local.set({ checkpoints: this.checkpoints });
    
    this.updateSidebar();
    
    const btn = messageElement.querySelector('.checkpoint-btn') as HTMLElement;
    if (btn) {
      btn.style.background = '#10b981';
      btn.innerHTML = '✓';
      setTimeout(() => {
        btn.style.background = '#3b82f6';
        btn.innerHTML = '📌';
      }, 1000);
    }
  }

  private updateSidebar() {
    const list = document.getElementById('checkpoint-list');
    if (!list) return;
    
    if (this.checkpoints.length === 0) {
      list.innerHTML = '<p style="padding: 16px; color: #666; text-align: center; margin: 0;">No checkpoints yet</p>';
      return;
    }
    
    list.innerHTML = this.checkpoints.map((cp, index) => `
      <div style="padding: 12px; border-radius: 6px; margin-bottom: 8px; background: #f9fafb; border: 1px solid #e5e7eb; cursor: pointer;">
        <div style="font-size: 14px; font-weight: 500; color: #1f2937; margin-bottom: 4px;">${cp.title}</div>
        <div style="font-size: 12px; color: #6b7280; margin-bottom: 8px;">${new Date(cp.timestamp).toLocaleTimeString()}</div>
        <button onclick="window.checkpointManager.jumpTo('${cp.id}')" style="background: #3b82f6; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer;">Jump</button>
      </div>
    `).join('');
  }

  public jumpTo(checkpointId: string) {
    console.log('Jumping to checkpoint:', checkpointId);
    const checkpoint = this.checkpoints.find(cp => cp.id === checkpointId);
    if (!checkpoint) {
      console.log('Checkpoint not found');
      return;
    }
    
    console.log('Found checkpoint:', checkpoint);
    
    // Try to find the element by data attribute first
    const element = document.querySelector(`[data-checkpoint-id="${checkpoint.elementId}"]`);
    console.log('Found element:', element);
    
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Highlight the message briefly
      const originalBg = (element as HTMLElement).style.backgroundColor;
      (element as HTMLElement).style.backgroundColor = '#fef3c7';
      (element as HTMLElement).style.border = '2px solid #f59e0b';
      setTimeout(() => {
        (element as HTMLElement).style.backgroundColor = originalBg;
        (element as HTMLElement).style.border = '';
      }, 3000);
    } else {
      console.log('Element not found, using scroll position:', checkpoint.scrollPosition);
      // Fallback to scroll position
      window.scrollTo({ top: checkpoint.scrollPosition, behavior: 'smooth' });
    }
  }

  public exportMarkdown() {
    const markdown = this.checkpoints.map((cp, index) => 
      `## ${index + 1}. ${cp.title}\n\n**Platform:** ${cp.platform}\n**Time:** ${new Date(cp.timestamp).toLocaleString()}\n\n${cp.content}\n\n---\n`
    ).join('\n');
    
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'checkpoints.md';
    a.click();
  }

  public async clearAll() {
    if (confirm('Clear all checkpoints?')) {
      this.checkpoints = [];
      await chrome.storage.local.set({ checkpoints: [] });
      this.updateSidebar();
    }
  }

  private observeChanges() {
    const observer = new MutationObserver(() => {
      setTimeout(() => this.addCheckpointButtons(), 1000);
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new CheckpointManager());
} else {
  new CheckpointManager();
}