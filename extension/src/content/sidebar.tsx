import React, { useState } from 'react';
import { Checkpoint } from '../types';

interface SidebarProps {
  checkpoints: Checkpoint[];
  onJumpToCheckpoint: (id: string) => void;
  onExportPDF: () => void;
  onExportMarkdown: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  checkpoints,
  onJumpToCheckpoint,
  onExportPDF,
  onExportMarkdown
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`checkpoint-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h3>Checkpoints</h3>
        <button onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '→' : '×'}
        </button>
      </div>
      
      <div className="checkpoint-list">
        {checkpoints.map((checkpoint, index) => (
          <div key={checkpoint.id} className="checkpoint-item">
            <div className="checkpoint-title">{checkpoint.title}</div>
            <div className="checkpoint-time">
              {new Date(checkpoint.timestamp).toLocaleTimeString()}
            </div>
            <button
              className="jump-btn"
              onClick={() => onJumpToCheckpoint(checkpoint.id)}
            >
              Jump
            </button>
          </div>
        ))}
      </div>
      
      <div className="sidebar-actions">
        <button onClick={onExportPDF}>Export PDF</button>
        <button onClick={onExportMarkdown}>Export MD</button>
      </div>
    </div>
  );
};

export default Sidebar;