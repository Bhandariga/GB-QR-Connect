import React from 'react';
import { motion } from 'motion/react';
import { Bot, Sparkles } from 'lucide-react';
import { ASSISTANT_NAME } from '../../lib/ai-context';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AiChatButtonProps {
  isOpen: boolean;
  onClick: () => void;
  unreadCount?: number;
}

export const AiChatButton: React.FC<AiChatButtonProps> = ({
  isOpen,
  onClick,
  unreadCount = 0,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <button
        onClick={onClick}
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl transition-all cursor-pointer border ${
          isOpen
            ? 'bg-slate-900 border-purple-500 text-purple-300'
            : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 border-purple-400 text-white shadow-purple-500/20'
        }`}
        aria-label="Toggle GB AI Assistant Chat"
      >
        <div className="relative">
          <Bot className="w-5 h-5" />
          {unreadCount > 0 && !isOpen && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-slate-900">
              {unreadCount}
            </span>
          )}
        </div>

        <div className="text-left hidden sm:block">
          <span className="text-xs font-extrabold tracking-tight block leading-none">
            {isOpen ? 'Close Chat' : ASSISTANT_NAME}
          </span>
          {!isOpen && (
            <span className="text-[10px] text-cyan-200/90 font-medium flex items-center gap-1 mt-0.5">
              <Sparkles className="w-2.5 h-2.5 text-cyan-300" />
              <span>Ask QR Copilot</span>
            </span>
          )}
        </div>
      </button>
    );
  }

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl transition-all cursor-pointer border ${
        isOpen
          ? 'bg-slate-900 border-purple-500 text-purple-300'
          : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 border-purple-400 text-white shadow-purple-500/20 hover:shadow-purple-500/40'
      }`}
      aria-label="Toggle GB AI Assistant Chat"
    >
      <div className="relative">
        <Bot className="w-5 h-5 text-cyan-200" />
        {unreadCount > 0 && !isOpen && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-slate-900">
            {unreadCount}
          </span>
        )}
      </div>

      <div className="text-left hidden sm:block">
        <span className="text-xs font-extrabold tracking-tight block leading-none">
          {isOpen ? 'Close Chat' : ASSISTANT_NAME}
        </span>
        {!isOpen && (
          <span className="text-[10px] text-cyan-200/90 font-medium flex items-center gap-1 mt-0.5">
            <Sparkles className="w-2.5 h-2.5 text-cyan-300" />
            <span>Ask QR Copilot</span>
          </span>
        )}
      </div>
    </motion.button>
  );
};
