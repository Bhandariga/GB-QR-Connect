import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import { recordMessageFeedback } from '../../lib/ai';

interface AiFeedbackButtonsProps {
  messageId: string;
  initialFeedback?: 'HELPFUL' | 'NOT_HELPFUL';
}

export const AiFeedbackButtons: React.FC<AiFeedbackButtonsProps> = ({
  messageId,
  initialFeedback,
}) => {
  const [feedback, setFeedback] = useState<'HELPFUL' | 'NOT_HELPFUL' | null>(
    initialFeedback || null
  );

  const handleFeedback = (type: 'HELPFUL' | 'NOT_HELPFUL') => {
    setFeedback(type);
    recordMessageFeedback(messageId, type);
  };

  return (
    <div className="flex items-center gap-2 mt-2 pt-1 text-[11px] text-slate-400">
      <span className="text-[10px] text-slate-500 font-mono">Was this answer helpful?</span>
      <button
        onClick={() => handleFeedback('HELPFUL')}
        className={`p-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
          feedback === 'HELPFUL'
            ? 'text-emerald-400 bg-emerald-500/10'
            : 'hover:text-slate-200 hover:bg-slate-800'
        }`}
        title="Helpful response"
      >
        {feedback === 'HELPFUL' ? <Check className="w-3 h-3" /> : <ThumbsUp className="w-3 h-3" />}
      </button>

      <button
        onClick={() => handleFeedback('NOT_HELPFUL')}
        className={`p-1 rounded transition-colors cursor-pointer flex items-center gap-1 ${
          feedback === 'NOT_HELPFUL'
            ? 'text-red-400 bg-red-500/10'
            : 'hover:text-slate-200 hover:bg-slate-800'
        }`}
        title="Not helpful"
      >
        {feedback === 'NOT_HELPFUL' ? <Check className="w-3 h-3" /> : <ThumbsDown className="w-3 h-3" />}
      </button>
    </div>
  );
};
