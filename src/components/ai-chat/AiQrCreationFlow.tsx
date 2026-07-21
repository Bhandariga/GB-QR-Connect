import React from 'react';
import { QrDraft } from '../../types';
import { QrDraftSummary } from './QrDraftSummary';
import { QrConfirmationActions } from './QrConfirmationActions';
import { QrChatPreview } from './QrChatPreview';

interface AiQrCreationFlowProps {
  draft: QrDraft | null;
  onConfirm: () => void;
  onEdit: () => void;
  onCancel: () => void;
}

export const AiQrCreationFlow: React.FC<AiQrCreationFlowProps> = ({
  draft,
  onConfirm,
  onEdit,
  onCancel,
}) => {
  if (!draft) return null;

  if (draft.status === 'GENERATED' && draft.generatedResult) {
    return (
      <QrChatPreview
        dataUrl={draft.generatedResult.dataUrl}
        vcardText={draft.generatedResult.vcardText}
        title={draft.generatedResult.title}
        subtitle={draft.generatedResult.subtitle}
        qrType={draft.generatedResult.qrType}
      />
    );
  }

  return (
    <div className="space-y-2 my-2">
      <QrDraftSummary draft={draft} />

      {draft.status === 'CONFIRMING' && (
        <QrConfirmationActions
          onConfirm={onConfirm}
          onEdit={onEdit}
          onCancel={onCancel}
        />
      )}
    </div>
  );
};
