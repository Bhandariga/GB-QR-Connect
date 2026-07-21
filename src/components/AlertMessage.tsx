import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

interface AlertMessageProps {
  type: 'success' | 'error' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
}

export const AlertMessage: React.FC<AlertMessageProps> = ({
  type,
  title,
  message,
  onClose,
}) => {
  const styles = {
    success: {
      bg: 'bg-emerald-950/60 border-emerald-800/60 text-emerald-200',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />,
    },
    error: {
      bg: 'bg-rose-950/60 border-rose-800/60 text-rose-200',
      icon: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />,
    },
    info: {
      bg: 'bg-blue-950/60 border-blue-800/60 text-blue-200',
      icon: <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />,
    },
  };

  const current = styles[type];

  return (
    <div
      className={`p-4 rounded-xl border backdrop-blur-md flex items-start gap-3 transition-all duration-300 shadow-lg ${current.bg}`}
      role="alert"
    >
      {current.icon}
      <div className="flex-1 text-sm">
        {title && <h4 className="font-semibold mb-0.5 text-white">{title}</h4>}
        <p className="opacity-90 leading-relaxed">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white text-xs font-mono p-1 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Close message"
        >
          ✕
        </button>
      )}
    </div>
  );
};
