import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { navigate } from '../router';
import {
  QrCode,
  Download,
  Trash2,
  Plus,
  ShieldCheck,
  UserCheck,
  Building2,
  Lock,
  Calendar,
  Sparkles,
  Share2,
  Copy,
  Check,
} from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../components/motion/StaggerContainer';
import { AnimatedCounter } from '../components/motion/AnimatedCounter';
import { AnimatedCard } from '../components/motion/AnimatedCard';
import { getCurrentSession } from '../lib/auth';
import {
  getUserQrHistory,
  deleteQrFromHistory,
  clearUserHistory,
  trackQrDownload,
  QrHistoryItem,
} from '../lib/qr-history';
import { toast } from '../lib/toast';

export const DashboardPage: React.FC = () => {
  const session = getCurrentSession();
  const [historyItems, setHistoryItems] = useState<QrHistoryItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (session.isAuthenticated && session.user) {
      const items = getUserQrHistory(session.user.id);
      setHistoryItems(items);
    }
  }, [session.isAuthenticated, session.user?.id]);

  const handleDownloadQr = (item: QrHistoryItem) => {
    if (!session.isAuthenticated) {
      toast.error('Please login to download QR codes.');
      navigate('/auth');
      return;
    }

    try {
      trackQrDownload(item.id);
      setHistoryItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, downloadsCount: i.downloadsCount + 1 } : i))
      );

      const link = document.createElement('a');
      link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_qr.png`;
      link.href = item.dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Downloaded ${item.title} QR Code!`);
    } catch (e) {
      toast.error('Failed to download QR image.');
    }
  };

  const handleDownloadVcard = (item: QrHistoryItem) => {
    if (!session.isAuthenticated) {
      toast.error('Please login to download vCard files.');
      navigate('/auth');
      return;
    }

    try {
      const blob = new Blob([item.vcardText], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.vcf`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(`Downloaded vCard file for ${item.title}!`);
    } catch (e) {
      toast.error('Failed to export vCard file.');
    }
  };

  const handleDeleteItem = (id: string, title: string) => {
    if (!session.user) return;
    deleteQrFromHistory(id, session.user.id);
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
    toast.success(`Deleted QR profile: "${title}"`);
  };

  const handleClearAll = () => {
    if (!session.user) return;
    if (window.confirm('Are you sure you want to delete all QR code profiles from your history?')) {
      clearUserHistory(session.user.id);
      setHistoryItems([]);
      toast.success('Cleared all QR generation history.');
    }
  };

  const handleCopyVCard = (item: QrHistoryItem) => {
    navigator.clipboard.writeText(item.vcardText);
    setCopiedId(item.id);
    toast.success('vCard payload copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const personalCount = historyItems.filter((i) => i.qrType === 'PERSONAL').length;
  const businessCount = historyItems.filter((i) => i.qrType === 'BUSINESS').length;
  const totalDownloads = historyItems.reduce((acc, curr) => acc + curr.downloadsCount, 0);
  const totalScans = historyItems.reduce((acc, curr) => acc + curr.scansCount, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          badge="GB QR Connect • Secure User Portal"
          title="User Dashboard & History"
          subtitle="Manage your authenticated QR profiles, download high-res PNGs, and view scan analytics."
          accentColor="blue"
          showBackButton={false}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
          {/* Guest Access Warning Banner */}
          {!session.isAuthenticated && (
            <div className="p-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-amber-200">
                    Authentication Required for Full Portal Access
                  </h3>
                  <p className="text-xs text-amber-300/80">
                    Please login first to generate QR codes, save history, and manage active profiles.
                  </p>
                </div>
              </div>
              <Button variant="blue" size="md" onClick={() => navigate('/auth')}>
                Login to Your Account
              </Button>
            </div>
          )}

          {/* Stat Cards with Counter Animations */}
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono">TOTAL QR PROFILES</span>
                <p className="text-3xl font-extrabold text-white mt-1">
                  <AnimatedCounter value={historyItems.length} />
                </p>
                <span className="text-[11px] text-cyan-400 font-medium">
                  {personalCount} Personal • {businessCount} Business
                </span>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono font-bold">TOTAL DOWNLOADS</span>
                <p className="text-3xl font-extrabold text-emerald-400 mt-1">
                  <AnimatedCounter value={totalDownloads} />
                </p>
                <span className="text-[11px] text-emerald-400/80 font-medium">PNG & vCard Downloads</span>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono font-bold">CAMERA SCANS</span>
                <p className="text-3xl font-extrabold text-purple-400 mt-1">
                  <AnimatedCounter value={totalScans} />
                </p>
                <span className="text-[11px] text-purple-400/80 font-medium">iOS & Android Compatible</span>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono font-bold">ACCOUNT STATUS</span>
                <p className="text-lg font-bold text-cyan-300 mt-1 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>{session.isAuthenticated ? session.user?.name || 'Authenticated' : 'Guest Mode'}</span>
                </p>
                <span className="text-[11px] text-slate-400 font-medium">
                  {session.isAuthenticated ? session.user?.email : 'Unauthenticated'}
                </span>
              </AnimatedCard>
            </StaggerItem>
          </StaggerContainer>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-slate-900/40 border border-slate-800 rounded-2xl shadow-lg">
            <div>
              <h3 className="text-lg font-bold text-white">Create New QR Code</h3>
              <p className="text-xs text-slate-400">Generate a new vCard profile for personal or business use.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button variant="blue" size="sm" onClick={() => navigate('/personal')} icon={<Plus className="w-4 h-4" />}>
                Personal QR
              </Button>
              <Button variant="purple" size="sm" onClick={() => navigate('/business')} icon={<Plus className="w-4 h-4" />}>
                Business QR
              </Button>
            </div>
          </div>

          {/* QR History Collection */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <QrCode className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Your Saved QR History</h3>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {historyItems.length} Records
                </span>
              </div>
              {historyItems.length > 0 && session.isAuthenticated && (
                <Button variant="ghost" size="xs" onClick={handleClearAll} icon={<Trash2 className="w-3.5 h-3.5 text-red-400" />}>
                  Clear History
                </Button>
              )}
            </div>

            {historyItems.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-800/60 flex items-center justify-center mx-auto text-slate-500">
                  <QrCode className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-300">No QR Codes Generated Yet</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                    You haven't generated any QR codes yet. Click below to create your first Personal or Business vCard QR.
                  </p>
                </div>
                <div className="flex justify-center gap-3 pt-2">
                  <Button variant="blue" size="sm" onClick={() => navigate('/personal')}>
                    Create Personal QR
                  </Button>
                  <Button variant="purple" size="sm" onClick={() => navigate('/business')}>
                    Create Business QR
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                {historyItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-colors group"
                  >
                    <div className="flex items-start gap-4">
                      {/* QR Thumbnail */}
                      <div className="w-20 h-20 rounded-xl bg-slate-900 p-1.5 border border-slate-800 flex-shrink-0 flex items-center justify-center group-hover:border-cyan-500/30 transition-colors">
                        {item.dataUrl ? (
                          <img src={item.dataUrl} alt={item.title} className="w-full h-full object-contain rounded-lg" />
                        ) : (
                          <QrCode className="w-10 h-10 text-slate-500" />
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                              item.qrType === 'BUSINESS'
                                ? 'bg-purple-500/10 border border-purple-500/30 text-purple-300'
                                : 'bg-blue-500/10 border border-blue-500/30 text-blue-300'
                            }`}
                          >
                            {item.qrType}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {item.title}
                        </h4>

                        {item.contactData?.email && (
                          <p className="text-xs text-slate-400">{item.contactData.email}</p>
                        )}

                        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-1">
                          <span>Downloads: <strong className="text-emerald-400">{item.downloadsCount}</strong></span>
                          <span>•</span>
                          <span>Scans: <strong className="text-purple-400">{item.scansCount}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex sm:flex-col items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 border-slate-800 pt-3 sm:pt-0">
                      <Button
                        variant="blue"
                        size="xs"
                        className="w-full sm:w-auto"
                        onClick={() => handleDownloadQr(item)}
                        icon={<Download className="w-3.5 h-3.5" />}
                      >
                        PNG
                      </Button>
                      <Button
                        variant="outline"
                        size="xs"
                        className="w-full sm:w-auto"
                        onClick={() => handleDownloadVcard(item)}
                      >
                        .VCF
                      </Button>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopyVCard(item)}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-slate-700 transition-colors"
                          title="Copy vCard String"
                        >
                          {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id, item.title)}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-colors"
                          title="Delete from history"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
