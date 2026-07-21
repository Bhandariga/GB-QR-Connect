import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bot, User, Copy, Check, ArrowRight } from 'lucide-react';
import { AiMessage } from '../../types';
import { AiFeedbackButtons } from './AiFeedbackButtons';
import { IntentIndicator } from './IntentIndicator';
import { QrConfirmationActions } from './QrConfirmationActions';
import { QrChatPreview } from './QrChatPreview';
import { ChatSuggestedReplies } from './ChatSuggestedReplies';
import { navigate } from '../../router';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AiMessageBubbleProps {
  message: AiMessage;
  onSelectAction?: (prompt: string) => void;
}

export const AiMessageBubble: React.FC<AiMessageBubbleProps> = ({
  message,
  onSelectAction,
}) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'USER';
  const prefersReduced = useReducedMotion();

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const renderedLine = parts.map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={j} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      });

      if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
        return (
          <div key={i} className="flex items-start gap-1.5 my-1 pl-1">
            <span className="text-purple-400 font-bold">•</span>
            <span>{renderedLine}</span>
          </div>
        );
      }

      return (
        <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
          {renderedLine}
        </p>
      );
    });
  };

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: isUser ? 20 : -20, y: 10 }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={`flex items-start gap-2.5 my-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 shadow-sm mt-0.5 ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble Content */}
      <div
        className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-lg ${
          isUser
            ? 'bg-blue-600 text-white rounded-tr-sm'
            : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-sm'
        }`}
      >
        {!isUser && (
          <IntentIndicator intent={message.intent} language={message.detectedLanguage} />
        )}

        <div>{renderFormattedText(message.content)}</div>

        {/* Interactive QR Confirmation Actions */}
        {!isUser && message.qrAction === 'CONFIRM' && onSelectAction && (
          <QrConfirmationActions
            onConfirm={() => onSelectAction('Yes, details are correct generate QR')}
            onEdit={() => onSelectAction('I want to edit details')}
            onCancel={() => onSelectAction('Cancel QR creation')}
          />
        )}

        {/* Generated Interactive QR Preview Card */}
        {!isUser && message.qrResult && (
          <QrChatPreview
            dataUrl={message.qrResult.dataUrl}
            vcardText={message.qrResult.vcardText}
            title={message.qrResult.title}
            subtitle={message.qrResult.subtitle}
            qrType={message.qrResult.qrType}
            onCreateAnother={() => onSelectAction?.('Create another QR code')}
            onEditDetails={() => onSelectAction?.('Edit QR details')}
          />
        )}

        {/* Suggested Quick Reply Pills */}
        {!isUser && message.suggestedReplies && onSelectAction && (
          <ChatSuggestedReplies
            suggestions={message.suggestedReplies}
            onSelect={onSelectAction}
          />
        )}

        {/* Navigation Action Suggestion */}
        {message.suggestedAction && !isUser && (
          <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => navigate(message.suggestedAction!.path)}
              className="px-3 py-1.5 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 rounded-xl font-semibold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{message.suggestedAction.label}</span>
              <ArrowRight className="w-3.5 h-3.5 text-purple-300" />
            </button>
          </div>
        )}

        {/* Footer controls for assistant messages */}
        {!isUser && (
          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800/60">
            <AiFeedbackButtons messageId={message.id} initialFeedback={message.feedback} />

            <button
              onClick={handleCopy}
              className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1 cursor-pointer"
              title="Copy answer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400 font-mono">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
