import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './popup.css';

interface Checkpoint {
  id: string;
  title: string;
  timestamp: string;
}

const Popup: React.FC = () => {
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [syncEnabled, setSyncEnabled] = useState(false);

  useEffect(() => {
    loadCheckpoints();
    loadSettings();
  }, []);

  const loadCheckpoints = async () => {
    const result = await chrome.storage.local.get(['checkpoints']);
    setCheckpoints(result.checkpoints || []);
  };

  const loadSettings = async () => {
    const result = await chrome.storage.local.get(['syncEnabled']);
    setSyncEnabled(result.syncEnabled || false);
  };

  const toggleSync = async () => {
    const newValue = !syncEnabled;
    setSyncEnabled(newValue);
    await chrome.storage.local.set({ syncEnabled: newValue });
  };

  const clearCheckpoints = async () => {
    if (confirm('Clear all checkpoints?')) {
      await chrome.storage.local.set({ checkpoints: [] });
      setCheckpoints([]);
    }
  };

  return (
    <div style={{
      width: '320px',
      height: '400px',
      padding: '16px',
      fontFamily: 'system-ui, sans-serif',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#1f2937' }}>AI Chat Checkpoints</h2>
      </div>
      
      <div style={{
        background: '#f3f4f6',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
        textAlign: 'center'
      }}>
        <span style={{ display: 'block', fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>
          {checkpoints.length}
        </span>
        <span style={{ fontSize: '12px', color: '#6b7280' }}>Checkpoints</span>
      </div>

      <div style={{
        background: '#e0f2fe',
        borderRadius: '6px',
        padding: '12px',
        marginBottom: '16px',
        fontSize: '12px',
        color: '#0277bd'
      }}>
        <strong>How to use:</strong><br/>
        1. Visit ChatGPT, Claude, or Gemini<br/>
        2. Hover over messages to see 📌 button<br/>
        3. Click to create checkpoints<br/>
        4. Use sidebar to navigate
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#374151' }}>
          <input
            type="checkbox"
            checked={syncEnabled}
            onChange={toggleSync}
          />
          <span>Cloud Sync</span>
        </label>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
        <button 
          onClick={clearCheckpoints}
          style={{
            flex: 1,
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '14px',
            cursor: 'pointer',
            border: 'none',
            background: '#f3f4f6',
            color: '#374151'
          }}
        >
          Clear All
        </button>
        <button 
          onClick={() => window.close()}
          style={{
            flex: 1,
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '14px',
            cursor: 'pointer',
            border: 'none',
            background: '#3b82f6',
            color: 'white'
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('popup-root')!);
root.render(<Popup />);