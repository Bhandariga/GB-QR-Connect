import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AiMessage } from '../../types';
import { AiChatHeader } from './AiChatHeader';
import { AiMessageList } from './AiMessageList';
import { AiChatInput } from './AiChatInput';
import { AiSuggestedQuestions } from './AiSuggestedQuestions';
import {
  sendAiChatMessage,
  sendAdminAiChatMessage,
  getLocalChatHistory,
  saveLocalChatHistory,
  clearLocalChatHistory,
  generateSupportSummary,
} from '../../lib/ai';
import { STARTER_QUESTIONS, ADMIN_STARTER_QUESTIONS } from '../../lib/ai-context';
import { getCurrentSession } from '../../lib/auth';
import { useCurrentRoute } from '../../router';
import { LifeBuoy, Check } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AiChatWindowProps {
  isOpen: boolean;
  onClose: () => void;
  isAdminContext?: boolean;
}

export const AiChatWindow: React.FC<AiChatWindowProps> = ({
  isOpen,
  onClose,
  isAdminContext = false,
}) => {
  const currentPath = useCurrentRoute();
  const session = getCurrentSession();
  const prefersReduced = useReducedMotion();

  const [messages, setMessages] = useState<AiMessage[]>(() => getLocalChatHistory());
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState<string>('');
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveLocalChatHistory(messages);
  }, [messages]);

  const handleSendMessage = async (userPrompt: string) => {
    setErrorMsg(null);
    setLastPrompt(userPrompt);

    const userMsg: AiMessage = {
      id: `msg_usr_${Date.now()}`,
      role: 'USER',
      content: userPrompt,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    try {
      let res;
      if (isAdminContext && session.isAdmin) {
        res = await sendAdminAiChatMessage(userPrompt, newMessages);
      } else {
        res = await sendAiChatMessage(userPrompt, newMessages, currentPath);
      }

      if (!res.success) {
        setErrorMsg(res.error || 'Failed to receive AI assistant response.');
      } else {
        const assistantMsg: AiMessage = {
          id: `msg_ai_${Date.now()}`,
          role: 'ASSISTANT',
          content: res.reply,
          timestamp: new Date().toISOString(),
          intent: res.intent,
          detectedLanguage: res.detectedLanguage,
          qrAction: res.qrAction,
          draft: res.draft,
          qrResult: res.qrResult,
          suggestedReplies: res.suggestedReplies,
          suggestedAction: res.suggestedAction,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastPrompt) {
      handleSendMessage(lastPrompt);
    }
  };

  const handleClearHistory = () => {
    clearLocalChatHistory();
    setMessages([]);
    setErrorMsg(null);
  };

  const handleCopySupportSummary = () => {
    const summary = generateSupportSummary(messages);
    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const activeStarterQuestions = isAdminContext && session.isAdmin
    ? ADMIN_STARTER_QUESTIONS
    : STARTER_QUESTIONS;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-20 right-4 sm:right-6 z-50 w-[92vw] sm:w-[420px] h-[600px] max-h-[82vh] bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl"
        >
          {/* Header */}
          <AiChatHeader
            isAdminMode={isAdminContext && session.isAdmin}
            onClearHistory={handleClearHistory}
            onMinimize={onClose}
            onClose={onClose}
          />

          {/* Notice Banner */}
          <div className="bg-slate-900/90 border-b border-slate-800/80 px-3.5 py-1.5 text-[10px] text-slate-400 flex items-center justify-between">
            <span>AI responses may contain mistakes. Verify important info.</span>
            <button
              onClick={handleCopySupportSummary}
              className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono cursor-pointer"
              title="Copy conversation for human support"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <LifeBuoy className="w-3 h-3" />
                  <span>Support Export</span>
                </>
              )}
            </button>
          </div>

          {/* Message List */}
          <AiMessageList
            messages={messages}
            loading={loading}
            errorMsg={errorMsg}
            onRetry={handleRetry}
            onSelectSuggested={handleSendMessage}
          />

          {/* Suggested Questions */}
          {messages.length < 3 && !loading && (
            <AiSuggestedQuestions
              questions={activeStarterQuestions}
              onSelectQuestion={handleSendMessage}
            />
          )}

          {/* Chat Input Bar */}
          <AiChatInput onSendMessage={handleSendMessage} disabled={loading} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
