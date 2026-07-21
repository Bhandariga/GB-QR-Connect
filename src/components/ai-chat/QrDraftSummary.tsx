import React from 'react';
import { QrDraft } from '../../types';
import { CheckCircle2, Clock } from 'lucide-react';

interface QrDraftSummaryProps {
  draft: QrDraft;
}

export const QrDraftSummary: React.FC<QrDraftSummaryProps> = ({ draft }) => {
  const isBusiness = draft.type === 'BUSINESS';

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs space-y-2 my-2">
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
        <span className="font-bold text-purple-300">
          {isBusiness ? 'Business QR Draft' : 'Personal QR Draft'}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-amber-400 font-mono">
          <Clock className="w-3 h-3" />
          <span>{draft.status || 'COLLECTING'}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
        {isBusiness ? (
          <>
            <div>
              <span className="text-slate-500">Business Name:</span>
              <p className="font-semibold text-slate-200">{draft.businessName || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Owner:</span>
              <p className="font-semibold text-slate-200">{draft.ownerName || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Category:</span>
              <p className="font-semibold text-slate-200">{draft.category || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Phone:</span>
              <p className="font-semibold text-slate-200">{draft.phone || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Email:</span>
              <p className="font-semibold text-slate-200">{draft.email || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Website:</span>
              <p className="font-semibold text-slate-200">{draft.website || '—'}</p>
            </div>
          </>
        ) : (
          <>
            <div>
              <span className="text-slate-500">Full Name:</span>
              <p className="font-semibold text-slate-200">{draft.fullName || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Phone:</span>
              <p className="font-semibold text-slate-200">{draft.phone || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Email:</span>
              <p className="font-semibold text-slate-200">{draft.email || '—'}</p>
            </div>
            <div>
              <span className="text-slate-500">Website:</span>
              <p className="font-semibold text-slate-200">{draft.website || 'Optional'}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
