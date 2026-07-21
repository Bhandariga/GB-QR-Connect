import React from 'react';
import { Download, Share2, Check } from 'lucide-react';
import { downloadQrPng } from '../../lib/qr';
import { toast } from '../../lib/toast';

interface QrDownloadCardProps {
  dataUrl: string;
  title: string;
  vcardText?: string;
}

export const QrDownloadCard: React.FC<QrDownloadCardProps> = ({ dataUrl, title, vcardText }) => {
  const handleDownload = () => {
    downloadQrPng(dataUrl, `${title}_qr.png`);
    toast.success('Downloaded PNG!');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between my-2">
      <div className="flex items-center gap-3">
        <img src={dataUrl} alt={title} className="w-12 h-12 bg-white rounded-lg p-1" />
        <div>
          <h5 className="font-bold text-white text-xs">{title}</h5>
          <span className="text-[10px] text-emerald-400 font-mono">Ready to download</span>
        </div>
      </div>

      <button
        onClick={handleDownload}
        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-md"
      >
        <Download className="w-3.5 h-3.5" />
        <span>PNG</span>
      </button>
    </div>
  );
};
