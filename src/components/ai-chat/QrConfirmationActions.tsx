import React from 'react';
import { Sparkles, Edit3, XCircle } from 'lucide-react';

interface QrConfirmationActionsProps {
  onConfirm: () => void;
  onEdit: () => void;
  onCancel: () => void;
  isGenerating?: boolean;
}

export const QrConfirmationActions: React.FC<QrConfirmationActionsProps> = ({
  onConfirm,
  onEdit,
  onCancel,
  isGenerating = false,
}) => {
  return (
    <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onConfirm}
        disabled={isGenerating}
        className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
      >
        <Sparkles className="w-3.5 h-3.5 text-purple-200" />
        <span>{isGenerating ? 'Generating QR...' : 'Generate QR Now'}</span>
      </button>

      <button
        type="button"
        onClick={onEdit}
        disabled={isGenerating}
        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <Edit3 className="w-3.5 h-3.5 text-slate-400" />
        <span>Edit Details</span>
      </button>

      <button
        type="button"
        onClick={onCancel}
        disabled={isGenerating}
        className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-300 font-semibold text-xs rounded-xl border border-red-500/30 flex items-center gap-1 transition-colors cursor-pointer"
      >
        <XCircle className="w-3.5 h-3.5" />
        <span>Cancel</span>
      </button>
    </div>
  );
};
