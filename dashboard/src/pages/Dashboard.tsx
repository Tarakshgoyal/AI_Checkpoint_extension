import React, { useState, useEffect } from 'react';
import { Plus, Clock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import TimelineCard from '../components/TimelineCard';
import CheckpointList from '../components/CheckpointList';

interface Timeline {
  id: string;
  title: string;
  description: string;
  checkpoint_count: number;
  created_at: string;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [timelines, setTimelines] = useState<Timeline[]>([]);
  const [selectedTimeline, setSelectedTimeline] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimelines();
  }, []);

  const fetchTimelines = async () => {
    try {
      const response = await fetch('/api/timelines', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setTimelines(data.timelines);
    } catch (error) {
      console.error('Error fetching timelines:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTimeline = async () => {
    const title = prompt('Timeline title:');
    if (!title) return;

    try {
      const response = await fetch('/api/timelines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ title })
      });

      if (response.ok) {
        fetchTimelines();
      }
    } catch (error) {
      console.error('Error creating timeline:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                AI Chat Checkpoints
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {user?.email}
              </span>
              <button
                onClick={logout}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timelines Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900">
                    Timelines
                  </h2>
                  <button
                    onClick={createTimeline}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    New
                  </button>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200">
                {loading ? (
                  <div className="p-6 text-center text-gray-500">
                    Loading...
                  </div>
                ) : timelines.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No timelines yet
                  </div>
                ) : (
                  timelines.map((timeline) => (
                    <TimelineCard
                      key={timeline.id}
                      timeline={timeline}
                      isSelected={selectedTimeline === timeline.id}
                      onClick={() => setSelectedTimeline(timeline.id)}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {selectedTimeline ? (
              <CheckpointList timelineId={selectedTimeline} />
            ) : (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Select a Timeline
                </h3>
                <p className="text-gray-600">
                  Choose a timeline from the sidebar to view its checkpoints
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;