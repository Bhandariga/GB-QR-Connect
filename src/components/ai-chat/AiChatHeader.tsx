import React from 'react';
import { Bot, Trash2, Minus, X, ShieldCheck, Sparkles } from 'lucide-react';
import { ASSISTANT_NAME } from '../../lib/ai-context';

interface AiChatHeaderProps {
  isAdminMode?: boolean;
  onClearHistory: () => void;
  onMinimize?: () => void;
  onClose?: () => void;
}

export const AiChatHeader: React.FC<AiChatHeaderProps> = ({
  isAdminMode = false,
  onClearHistory,
  onMinimize,
  onClose,
}) => {
  return (
    <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between rounded-t-2xl">
      <div className="flex items-center gap-2.5">
        <div className="relative">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-md ${
              isAdminMode
                ? 'bg-purple-600 text-white border border-purple-400'
                : 'bg-gradient-to-tr from-purple-600 to-cyan-500 text-white'
            }`}
          >
            <Bot className="w-4 h-4" />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-900 rounded-full"></span>
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-xs font-extrabold text-white tracking-tight">{ASSISTANT_NAME}</h3>
            {isAdminMode && (
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[9px] font-mono px-1.5 py-0.2 rounded font-bold">
                ADMIN
              </span>
            )}
          </div>
          <p className="text-[10px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-cyan-400" />
            <span>Online • QR Platform Support</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onClearHistory}
          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Clear Conversation History"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {onMinimize && (
          <button
            onClick={onMinimize}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Minimize Chat"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        )}

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Close Chat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
