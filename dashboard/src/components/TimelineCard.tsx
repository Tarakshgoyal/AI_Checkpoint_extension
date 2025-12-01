import React from 'react';
import { Clock, MessageSquare } from 'lucide-react';

interface Timeline {
  id: string;
  title: string;
  description: string;
  checkpoint_count: number;
  created_at: string;
}

interface TimelineCardProps {
  timeline: Timeline;
  isSelected: boolean;
  onClick: () => void;
}

const TimelineCard: React.FC<TimelineCardProps> = ({ timeline, isSelected, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
        isSelected ? 'bg-blue-50 border-r-2 border-blue-500' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {timeline.title}
          </h3>
          {timeline.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {timeline.description}
            </p>
          )}
          <div className="flex items-center mt-2 space-x-4">
            <div className="flex items-center text-xs text-gray-500">
              <MessageSquare className="w-3 h-3 mr-1" />
              {timeline.checkpoint_count}
            </div>
            <div className="flex items-center text-xs text-gray-500">
              <Clock className="w-3 h-3 mr-1" />
              {new Date(timeline.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineCard;