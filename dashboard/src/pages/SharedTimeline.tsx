import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, ExternalLink } from 'lucide-react';

interface Checkpoint {
  id: string;
  title: string;
  content: string;
  platform: string;
  created_at: string;
}

interface Timeline {
  id: string;
  title: string;
  description: string;
  checkpoints: Checkpoint[];
  created_at: string;
}

const SharedTimeline: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSharedTimeline();
  }, [token]);

  const fetchSharedTimeline = async () => {
    try {
      const response = await fetch(`/api/timelines/${token}/share`);
      if (response.ok) {
        const data = await response.json();
        setTimeline(data.timeline);
      } else if (response.status === 404) {
        setError('Timeline not found or not public');
      } else if (response.status === 410) {
        setError('Timeline has expired');
      } else {
        setError('Failed to load timeline');
      }
    } catch (error) {
      setError('Failed to load timeline');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{timeline?.title}</h1>
              {timeline?.description && (
                <p className="text-gray-600 mt-1">{timeline.description}</p>
              )}
            </div>
            <a
              href="/"
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Get Extension
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-lg font-medium text-gray-900">
              Checkpoints ({timeline?.checkpoints.length || 0})
            </h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {timeline?.checkpoints.map((checkpoint, index) => (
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
                      <div className="flex items-center text-xs text-gray-500">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(checkpoint.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {checkpoint.platform}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">
                      {checkpoint.content}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedTimeline;