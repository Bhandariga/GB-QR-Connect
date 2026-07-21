import React from 'react';
import { AlertCircle, RefreshCw, HelpCircle } from 'lucide-react';

interface AiErrorStateProps {
  errorMsg: string;
  onRetry: () => void;
}

export const AiErrorState: React.FC<AiErrorStateProps> = ({ errorMsg, onRetry }) => {
  return (
    <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-3.5 my-3 text-xs space-y-2">
      <div className="flex items-center gap-2 text-red-300 font-semibold">
        <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
        <span>Assistant Response Error</span>
      </div>
      <p className="text-slate-300 leading-relaxed text-[11px]">{errorMsg}</p>
      <div className="flex items-center justify-between pt-1 border-t border-red-900/40">
        <button
          onClick={onRetry}
          className="text-cyan-300 hover:text-cyan-200 font-semibold flex items-center gap-1 cursor-pointer text-[11px]"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Retry Last Request</span>
        </button>
        <a
          href="/dashboard"
          className="text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer text-[11px]"
        >
          <HelpCircle className="w-3 h-3" />
          <span>Dashboard FAQs</span>
        </a>
      </div>
    </div>
  );
};
