import React, { useState, useEffect } from 'react';
import {
  Download,
  QrCode,
  Check,
  Smartphone,
  Copy,
  Sparkles,
  ShieldCheck,
  Palette,
  Eye,
  FileCode,
  Printer,
  Phone,
  Mail,
  Globe,
  Share2,
  AlertTriangle,
  SlidersHorizontal,
  Building2,
  UserCheck
} from 'lucide-react';
import { Button } from './Button';
import {
  downloadQrPng,
  downloadQrSvg,
  generateQrSvg,
  checkQrContrastRatio,
} from '../lib/qr';
import { QrType, QrOptions } from '../types';
import { QrReveal } from './motion/QrReveal';
import { toast } from '../lib/toast';

interface QrPreviewProps {
  dataUrl: string | null;
  vcardText: string | null;
  qrType: QrType;
  title: string;
  subtitle?: string;
  contactData?: {
    phone?: string;
    email?: string;
    website?: string;
    address?: string;
    description?: string;
    ownerName?: string;
    category?: string;
  };
  isGenerating?: boolean;
  accentColor?: 'blue' | 'purple';
  onDownloadCount?: () => void;
  onOptionsChange?: (options: QrOptions) => void;
}

export const QrPreview: React.FC<QrPreviewProps> = ({
  dataUrl,
  vcardText,
  qrType,
  title,
  subtitle,
  contactData,
  isGenerating = false,
  accentColor = 'blue',
  onDownloadCount,
  onOptionsChange,
}) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'mobile'>('qr');
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  // Custom QR Options
  const [darkColor, setDarkColor] = useState('#000000');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');

  const contrastRatio = checkQrContrastRatio(darkColor, lightColor);
  const isContrastOptimal = contrastRatio >= 4.5;

  const glowColor =
    accentColor === 'purple'
      ? 'from-purple-500/10 via-indigo-500/5 to-transparent border-purple-500/30'
      : 'from-blue-500/10 via-cyan-500/5 to-transparent border-blue-500/30';

  const badgeBg =
    accentColor === 'purple'
      ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
      : 'bg-blue-500/10 text-blue-300 border-blue-500/30';

  useEffect(() => {
    if (onOptionsChange) {
      onOptionsChange({
        darkColor,
        lightColor,
        errorCorrectionLevel,
        width: 1024,
        margin: 4,
      });
    }
  }, [darkColor, lightColor, errorCorrectionLevel]);

  const getBaseFilename = () => {
    const cleanTitle = (title || 'qr-code')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    return `gb-qr-${qrType.toLowerCase()}-${cleanTitle || 'profile'}`;
  };

  const handleDownloadPng = () => {
    if (!dataUrl) return;
    downloadQrPng(dataUrl, `${getBaseFilename()}.png`);
    toast.success('QR Code downloaded as PNG image!', 'PNG Download');
    if (onDownloadCount) onDownloadCount();
  };

  const handleDownloadSvg = async () => {
    if (!vcardText) return;
    try {
      const svgContent = await generateQrSvg(vcardText, {
        darkColor,
        lightColor,
        errorCorrectionLevel,
      });
      downloadQrSvg(svgContent, `${getBaseFilename()}.svg`);
      toast.success('Vector QR Code downloaded as SVG!', 'SVG Download');
      if (onDownloadCount) onDownloadCount();
    } catch (err) {
      console.error('Failed to download SVG:', err);
      toast.error('Failed to download SVG file.');
    }
  };

  const handlePrintPdf = () => {
    if (!dataUrl) return;
    toast.info('Preparing print document...');
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>GB QR Connect — ${title || 'QR Code'}</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 40px;
              box-sizing: border-box;
              text-align: center;
              background-color: #ffffff;
              color: #0f172a;
            }
            .card {
              border: 2px solid #e2e8f0;
              border-radius: 24px;
              padding: 40px;
              max-width: 480px;
              width: 100%;
              box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
            }
            .qr-img {
              width: 280px;
              height: 280px;
              margin: 20px 0;
            }
            h1 { font-size: 24px; margin: 0 0 8px 0; }
            p { font-size: 14px; color: #64748b; margin: 4px 0; }
            .badge {
              display: inline-block;
              background-color: #f1f5f9;
              color: #0f172a;
              font-weight: 600;
              padding: 6px 16px;
              border-radius: 9999px;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              margin-bottom: 16px;
            }
            .footer {
              margin-top: 32px;
              font-size: 11px;
              color: #94a3b8;
              border-top: 1px solid #e2e8f0;
              padding-top: 16px;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge">${qrType} PROFILE — GB QR CONNECT</div>
            <h1>${title || 'GB QR Profile'}</h1>
            ${subtitle ? `<p>${subtitle}</p>` : ''}
            <img class="qr-img" src="${dataUrl}" alt="QR Code" />
            <p>Scan with your smartphone camera to import profile.</p>
            <div class="footer">
              Generated by GB QR Connect • Designed & Developed by Ganesh Bhandari
            </div>
          </div>
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 1000);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCopyVCard = async () => {
    if (!vcardText) return;
    try {
      await navigator.clipboard.writeText(vcardText);
      setCopied(true);
      toast.success('vCard profile copied to clipboard!', 'Copied');
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy vCard:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `GB QR Connect — ${title}`,
          text: `Scan or import profile for ${title}`,
          url: window.location.href,
        });
        setShareSuccess(true);
        toast.success('Profile shared successfully!');
        setTimeout(() => setShareSuccess(false), 2500);
      } catch {
        handleCopyVCard();
      }
    } else {
      handleCopyVCard();
    }
  };

  return (
    <div
      className={`w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-6 lg:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden backdrop-blur-xl group`}
    >
      {/* Background Glow */}
      <div
        className={`absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br ${glowColor} rounded-full blur-3xl pointer-events-none opacity-60`}
      />

      <div>
        {/* Header Badge & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${badgeBg}`}>
              {qrType === 'PERSONAL' ? 'Personal Profile' : 'Business Profile'}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full font-medium">
              <ShieldCheck className="w-3 h-3" />
              Scannable
            </span>
          </div>

          {/* Tab Switcher: QR Code vs Mobile Profile Preview */}
          <div className="flex items-center bg-slate-950/90 p-1 rounded-xl border border-slate-800 shadow-inner">
            <button
              onClick={() => setActiveTab('qr')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'qr'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700/80'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>QR Code</span>
            </button>
            <button
              onClick={() => setActiveTab('mobile')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'mobile'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700/80'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-purple-400" />
              <span>Mobile Profile</span>
            </button>
          </div>
        </div>

        {/* Title & Customization Toggle */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>{activeTab === 'qr' ? 'Live QR Preview' : 'Mobile Profile Preview'}</span>
              {dataUrl && <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {title ? `Profile for "${title}"` : 'Fill out form details to view live rendering.'}
            </p>
          </div>

          {activeTab === 'qr' && (
            <button
              type="button"
              onClick={() => setShowStylePanel(!showStylePanel)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                showStylePanel
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Custom Style</span>
            </button>
          )}
        </div>

        {/* Custom Styling Controls (Expandable) */}
        {showStylePanel && activeTab === 'qr' && (
          <div className="mb-6 bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                <Palette className="w-3.5 h-3.5 text-cyan-400" />
                Custom Styling & Error Correction
              </span>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                  isContrastOptimal
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}
              >
                Contrast Ratio: {contrastRatio}:1 {isContrastOptimal ? '✓ High' : '⚠️ Low'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Dark Color Picker */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Foreground Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={darkColor}
                    onChange={(e) => setDarkColor(e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer p-0"
                  />
                  <input
                    type="text"
                    value={darkColor}
                    onChange={(e) => setDarkColor(e.target.value)}
                    className="w-full text-xs font-mono bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                  />
                </div>
              </div>

              {/* Light Color Picker */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={lightColor}
                    onChange={(e) => setLightColor(e.target.value)}
                    className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer p-0"
                  />
                  <input
                    type="text"
                    value={lightColor}
                    onChange={(e) => setLightColor(e.target.value)}
                    className="w-full text-xs font-mono bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                  />
                </div>
              </div>

              {/* Error Correction Level */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Error Correction Level
                </label>
                <select
                  value={errorCorrectionLevel}
                  onChange={(e) => setErrorCorrectionLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')}
                  className="w-full text-xs font-mono bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="L">L - Low (~7% recovery)</option>
                  <option value="M">M - Medium (~15% recovery)</option>
                  <option value="Q">Q - Quartile (~25% recovery)</option>
                  <option value="H">H - High (~30% recovery)</option>
                </select>
              </div>
            </div>

            {!isContrastOptimal && (
              <div className="flex items-center gap-2 text-[11px] text-amber-400 bg-amber-950/40 border border-amber-800/50 px-3 py-1.5 rounded-lg">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Low contrast detected. Black foreground on white background guarantees 100% camera scan rate.
                </span>
              </div>
            )}
          </div>
        )}

        {/* MAIN DISPLAY AREA */}
        <div className="relative min-h-[320px] sm:min-h-[360px] flex flex-col items-center justify-center rounded-2xl bg-slate-950/80 border border-slate-800/80 p-6 overflow-hidden">
          {activeTab === 'qr' ? (
            isGenerating ? (
              <QrReveal isGenerating={true}>
                <div className="flex flex-col items-center justify-center space-y-4 py-12">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
                    <div
                      className={`absolute inset-0 rounded-full border-4 border-transparent border-t-${
                        accentColor === 'purple' ? 'purple-500' : 'blue-500'
                      } animate-spin`}
                    />
                  </div>
                  <p className="text-sm font-medium text-slate-300 animate-pulse">
                    Encoding vCard & rendering QR...
                  </p>
                </div>
              </QrReveal>
            ) : dataUrl ? (
              <QrReveal>
                <div className="flex flex-col items-center space-y-4 w-full">
                  {/* White QR Card container */}
                  <div
                    className="p-5 rounded-2xl shadow-2xl border-4 border-slate-800/80 transform transition-transform duration-300 hover:scale-[1.02] max-w-[260px] sm:max-w-[280px]"
                    style={{ backgroundColor: lightColor }}
                  >
                    <img
                      src={dataUrl}
                      alt={`QR Code for ${title || 'contact'}`}
                      className="w-full h-auto aspect-square object-contain block rounded-lg select-none"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {subtitle && (
                    <p className="text-xs text-slate-400 text-center max-w-xs truncate px-2">
                      {subtitle}
                    </p>
                  )}
                </div>
              </QrReveal>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 shadow-inner">
                  <QrCode className="w-8 h-8 opacity-60" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">No QR Code Generated Yet</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Complete required fields on the left and click "Generate QR" to preview your code.
                  </p>
                </div>
              </div>
            )
          ) : (
            /* MOBILE PROFILE CARD MOCKUP VIEW */
            <div className="w-full max-w-[320px] bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 animate-fadeIn">
              {/* Smartphone Header Bar */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-800 pb-2">
                <span className="font-mono">GB QR Mobile</span>
                <span className="text-emerald-400 font-medium">● Camera Ready</span>
              </div>

              {/* Avatar / Icon Header */}
              <div className="flex flex-col items-center text-center space-y-2 pt-2">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 shadow-lg">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-400">
                    {qrType === 'BUSINESS' ? (
                      <Building2 className="w-8 h-8" />
                    ) : (
                      <UserCheck className="w-8 h-8" />
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">{title || 'Contact Name'}</h4>
                  {subtitle && <p className="text-xs text-cyan-400 font-medium">{subtitle}</p>}
                </div>
              </div>

              {/* Contact Actions Grid */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                {contactData?.phone ? (
                  <a
                    href={`tel:${contactData.phone}`}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-[11px] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-400 mb-1" />
                    <span>Call</span>
                  </a>
                ) : (
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/30 text-slate-600 text-[11px]">
                    <Phone className="w-4 h-4 mb-1" />
                    <span>Call</span>
                  </div>
                )}

                {contactData?.email ? (
                  <a
                    href={`mailto:${contactData.email}`}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-[11px] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-cyan-400 mb-1" />
                    <span>Email</span>
                  </a>
                ) : (
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/30 text-slate-600 text-[11px]">
                    <Mail className="w-4 h-4 mb-1" />
                    <span>Email</span>
                  </div>
                )}

                {contactData?.website ? (
                  <a
                    href={
                      contactData.website.startsWith('http')
                        ? contactData.website
                        : `https://${contactData.website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-[11px] transition-colors"
                  >
                    <Globe className="w-4 h-4 text-purple-400 mb-1" />
                    <span>Website</span>
                  </a>
                ) : (
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800/30 text-slate-600 text-[11px]">
                    <Globe className="w-4 h-4 mb-1" />
                    <span>Website</span>
                  </div>
                )}
              </div>

              {/* Bio / Details */}
              {contactData?.description && (
                <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-3 text-xs text-slate-300 leading-relaxed">
                  {contactData.description}
                </div>
              )}

              {/* Save vCard button inside mockup */}
              <Button
                variant={accentColor === 'purple' ? 'purple' : 'blue'}
                size="sm"
                onClick={handleCopyVCard}
                icon={copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                className="w-full text-xs"
              >
                {copied ? 'vCard Copied to Clipboard!' : 'Save Contact vCard'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-6 border-t border-slate-800/80 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Button
            variant={accentColor === 'purple' ? 'purple' : 'blue'}
            size="sm"
            disabled={!dataUrl || isGenerating}
            onClick={handleDownloadPng}
            icon={<Download className="w-3.5 h-3.5" />}
            className="w-full text-xs"
          >
            PNG
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!vcardText || isGenerating}
            onClick={handleDownloadSvg}
            icon={<FileCode className="w-3.5 h-3.5 text-cyan-400" />}
            className="w-full text-xs"
          >
            SVG
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!dataUrl || isGenerating}
            onClick={handlePrintPdf}
            icon={<Printer className="w-3.5 h-3.5 text-purple-400" />}
            className="w-full text-xs"
          >
            Print PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!vcardText || isGenerating}
            onClick={handleShare}
            icon={<Share2 className="w-3.5 h-3.5 text-amber-400" />}
            className="w-full text-xs"
          >
            {shareSuccess ? 'Shared!' : 'Share'}
          </Button>
        </div>

        {/* Mobile compatibility tip */}
        <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-3 flex items-start gap-3 text-[12px] text-slate-400">
          <Smartphone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-normal">
            <strong className="text-slate-200">Native Camera Scanning:</strong> Point native iOS or Android camera at the QR code to instantly import the vCard contact card into your phonebook.
          </p>
        </div>
      </div>
    </div>
  );
};
