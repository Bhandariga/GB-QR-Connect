import React, { useRef, useEffect } from 'react';
import { AiMessage } from '../../types';
import { AiMessageBubble } from './AiMessageBubble';
import { AiTypingIndicator } from './AiTypingIndicator';
import { AiErrorState } from './AiErrorState';
import { Bot, Sparkles } from 'lucide-react';
import { ASSISTANT_NAME } from '../../lib/ai-context';

interface AiMessageListProps {
  messages: AiMessage[];
  loading: boolean;
  errorMsg?: string | null;
  onRetry?: () => void;
  onSelectSuggested?: (q: string) => void;
}

export const AiMessageList: React.FC<AiMessageListProps> = ({
  messages,
  loading,
  errorMsg,
  onRetry,
  onSelectSuggested,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, errorMsg]);

  if (messages.length === 0 && !loading && !errorMsg) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-4 my-auto">
        <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center shadow-inner">
          <Bot className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">{ASSISTANT_NAME}</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Ask me anything about creating Personal or Business QR codes, form validation, vCard downloads, or analytics!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.map((msg) => (
        <AiMessageBubble key={msg.id} message={msg} onSelectAction={onSelectSuggested} />
      ))}

      {loading && <AiTypingIndicator />}

      {errorMsg && onRetry && <AiErrorState errorMsg={errorMsg} onRetry={onRetry} />}

      <div ref={bottomRef} />
    </div>
  );
};
