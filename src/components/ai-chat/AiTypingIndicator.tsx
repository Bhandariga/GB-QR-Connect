import React from 'react';
import { Bot } from 'lucide-react';
import { ASSISTANT_NAME } from '../../lib/ai-context';

export const AiTypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start gap-3 my-2 animate-fadeIn">
      <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
        <Bot className="w-4 h-4 animate-pulse" />
      </div>

      <div className="bg-slate-900 border border-slate-800 text-slate-300 px-4 py-3 rounded-2xl rounded-tl-sm text-xs flex items-center gap-2">
        <span className="font-semibold text-purple-400">{ASSISTANT_NAME} is thinking</span>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  );
};
