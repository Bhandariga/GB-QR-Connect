import React, { useState } from 'react';
import { Download, Share2, Copy, Check, RotateCcw, LayoutDashboard, Sparkles } from 'lucide-react';
import { downloadQrPng } from '../../lib/qr';
import { toast } from '../../lib/toast';
import { getCurrentSession } from '../../lib/auth';
import { navigate } from '../../router';

interface QrChatPreviewProps {
  dataUrl: string;
  vcardText?: string;
  title: string;
  subtitle?: string;
  qrType: string;
  contactData?: any;
  onCreateAnother?: () => void;
  onEditDetails?: () => void;
}

export const QrChatPreview: React.FC<QrChatPreviewProps> = ({
  dataUrl,
  vcardText,
  title,
  subtitle,
  qrType,
  onCreateAnother,
  onEditDetails,
}) => {
  const [copied, setCopied] = useState(false);
  const session = getCurrentSession();

  const handleDownload = () => {
    const filename = `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_qr.png`;
    downloadQrPng(dataUrl, filename);
    toast.success('Downloaded PNG QR Code!');
  };

  const handleCopyVCard = () => {
    if (vcardText) {
      navigator.clipboard.writeText(vcardText);
      setCopied(true);
      toast.success('vCard details copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} - QR Code`,
          text: `Scan to connect with ${title}`,
          url: window.location.href,
        });
      } catch {
        // Fallback
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.info('Link copied for sharing!');
    }
  };

  return (
    <div className="mt-3 bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3.5 shadow-xl">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase font-bold">
            {qrType} QR CODE
          </span>
          <h4 className="text-sm font-bold text-white mt-1">{title}</h4>
          {subtitle && <p className="text-[11px] text-slate-400 font-mono">{subtitle}</p>}
        </div>
        <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
      </div>

      {/* QR Code Image Canvas */}
      <div className="bg-white p-3 rounded-xl flex items-center justify-center border border-slate-700 shadow-inner max-w-[220px] mx-auto">
        <img
          src={dataUrl}
          alt={`QR Code for ${title}`}
          className="w-full h-auto aspect-square object-contain"
        />
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={handleDownload}
          className="px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PNG</span>
        </button>

        <button
          onClick={handleShare}
          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Share</span>
        </button>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
        {vcardText && (
          <button
            onClick={handleCopyVCard}
            className="text-slate-400 hover:text-white flex items-center gap-1 font-mono cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-purple-400" />
            )}
            <span>{copied ? 'Copied' : 'Copy vCard'}</span>
          </button>
        )}

        {session.isAuthenticated ? (
          <button
            onClick={() => navigate('/dashboard')}
            className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono cursor-pointer"
          >
            <LayoutDashboard className="w-3 h-3" />
            <span>View in Dashboard</span>
          </button>
        ) : (
          onCreateAnother && (
            <button
              onClick={onCreateAnother}
              className="text-purple-400 hover:text-purple-300 flex items-center gap-1 font-mono cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Create Another</span>
            </button>
          )
        )}
      </div>
    </div>
  );
};
