// Background service worker for Chrome extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('AI Chat Checkpoints extension installed');
});

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'saveCheckpoint':
      handleSaveCheckpoint(request.data);
      break;
    case 'syncCheckpoints':
      handleSyncCheckpoints(request.data);
      break;
    default:
      break;
  }
  return true;
});

async function handleSaveCheckpoint(checkpoint: any) {
  try {
    const result = await chrome.storage.local.get(['checkpoints']);
    const checkpoints = result.checkpoints || [];
    checkpoints.push(checkpoint);
    await chrome.storage.local.set({ checkpoints });
  } catch (error) {
    console.error('Error saving checkpoint:', error);
  }
}

async function handleSyncCheckpoints(data: any) {
  try {
    const settings = await chrome.storage.local.get(['syncEnabled', 'apiUrl', 'token']);
    
    if (!settings.syncEnabled || !settings.apiUrl) {
      return;
    }

    // Sync with backend API
    const response = await fetch(`${settings.apiUrl}/api/checkpoints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error('Sync failed');
    }
  } catch (error) {
    console.error('Error syncing checkpoints:', error);
  }
}