import React, { useState, useEffect } from 'react';
import { Download, Share2, Trash2, Clock } from 'lucide-react';

interface Checkpoint {
  id: string;
  title: string;
  content: string;
  platform: string;
  created_at: string;
}

interface CheckpointListProps {
  timelineId: string;
}

const CheckpointList: React.FC<CheckpointListProps> = ({ timelineId }) => {
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCheckpoints();
  }, [timelineId]);

  const fetchCheckpoints = async () => {
    try {
      const response = await fetch(`/api/timelines/${timelineId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setCheckpoints(data.timeline.checkpoints || []);
    } catch (error) {
      console.error('Error fetching checkpoints:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCheckpoint = async (checkpointId: string) => {
    if (!confirm('Delete this checkpoint?')) return;

    try {
      const response = await fetch(`/api/checkpoints/${checkpointId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        setCheckpoints(prev => prev.filter(cp => cp.id !== checkpointId));
      }
    } catch (error) {
      console.error('Error deleting checkpoint:', error);
    }
  };

  const exportToMarkdown = () => {
    const markdown = checkpoints.map((cp, index) => 
      `## ${index + 1}. ${cp.title}\n\n**Platform:** ${cp.platform}\n**Time:** ${new Date(cp.created_at).toLocaleString()}\n\n${cp.content}\n\n---\n`
    ).join('\n');

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'checkpoints.md';
    a.click();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">
            Checkpoints ({checkpoints.length})
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={exportToMarkdown}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </button>
            <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              <Share2 className="w-4 h-4 mr-1" />
              Share
            </button>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {checkpoints.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No checkpoints in this timeline yet
          </div>
        ) : (
          checkpoints.map((checkpoint, index) => (
            <div key={checkpoint.id} className="p-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">
                      {index + 1}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900">
                      {checkpoint.title}
                    </h3>
                    <button
                      onClick={() => deleteCheckpoint(checkpoint.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center mt-1 space-x-4">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {checkpoint.platform}
                    </span>
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="w-3 h-3 mr-1" />
                      {new Date(checkpoint.created_at).toLocaleString()}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">
                    {checkpoint.content}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CheckpointList;