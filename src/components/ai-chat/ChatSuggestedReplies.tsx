import React from 'react';

interface ChatSuggestedRepliesProps {
  suggestions: string[];
  onSelect: (reply: string) => void;
}

export const ChatSuggestedReplies: React.FC<ChatSuggestedRepliesProps> = ({
  suggestions,
  onSelect,
}) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-slate-800/60">
      {suggestions.map((suggestion, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(suggestion)}
          className="px-2.5 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[11px] font-medium rounded-xl transition-colors cursor-pointer"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
};
