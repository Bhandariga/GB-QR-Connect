import React from 'react';
import { AlertCircle, Check } from 'lucide-react';

interface ChatCorrectionNoticeProps {
  original: string;
  suggested: string;
  onAccept: (suggested: string) => void;
}

export const ChatCorrectionNotice: React.FC<ChatCorrectionNoticeProps> = ({
  original,
  suggested,
  onAccept,
}) => {
  return (
    <div className="my-2 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-200 text-xs flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          Did you mean <strong className="text-white underline">{suggested}</strong> instead of{' '}
          <span className="line-through opacity-70">{original}</span>?
        </span>
      </div>

      <button
        onClick={() => onAccept(suggested)}
        className="px-2 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] rounded-lg flex items-center gap-1 cursor-pointer transition-colors shrink-0 ml-2"
      >
        <Check className="w-3 h-3" />
        <span>Use {suggested}</span>
      </button>
    </div>
  );
};
