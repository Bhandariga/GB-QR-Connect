import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/Button';
import { navigate } from '../router';
import { QrCode, Download, Eye, Plus, BarChart2, ShieldCheck, UserCheck, Building2 } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../components/motion/StaggerContainer';
import { AnimatedCounter } from '../components/motion/AnimatedCounter';
import { AnimatedCard } from '../components/motion/AnimatedCard';

export const DashboardPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          badge="GB QR Connect • User Portal"
          title="User Dashboard"
          subtitle="Overview of your saved QR profiles, scan analytics, and download performance."
          accentColor="blue"
          showBackButton={false}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
          {/* Stat Cards with Counter Animations */}
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono">TOTAL QR CODES</span>
                <p className="text-3xl font-extrabold text-white mt-1">
                  <AnimatedCounter value={2} />
                </p>
                <span className="text-[11px] text-cyan-400 font-medium">1 Personal • 1 Business</span>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono">TOTAL DOWNLOADS</span>
                <p className="text-3xl font-extrabold text-emerald-400 mt-1">
                  <AnimatedCounter value={14} />
                </p>
                <span className="text-[11px] text-emerald-400/80 font-medium">+3 this week</span>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono">TOTAL CAMERA SCANS</span>
                <p className="text-3xl font-extrabold text-purple-400 mt-1">
                  <AnimatedCounter value={42} />
                </p>
                <span className="text-[11px] text-purple-400/80 font-medium">iPhone & Android</span>
              </AnimatedCard>
            </StaggerItem>

            <StaggerItem>
              <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                <span className="text-xs text-slate-400 font-mono">ACCOUNT STATUS</span>
                <p className="text-lg font-bold text-cyan-300 mt-1 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Active Pro</span>
                </p>
                <span className="text-[11px] text-slate-400">PostgreSQL Ready</span>
              </AnimatedCard>
            </StaggerItem>
          </StaggerContainer>

          {/* Action Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-slate-900/40 border border-slate-800 rounded-2xl shadow-lg">
            <div>
              <h3 className="text-lg font-bold text-white">Create New QR Profile</h3>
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

          {/* Recent QR Profiles Table / Cards */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <QrCode className="w-5 h-5 text-cyan-400" />
                <span>Your Active QR Profiles</span>
              </h3>
              <span className="text-xs font-mono text-slate-400">2 Profiles</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center justify-between hover:border-blue-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Ganesh Bhandari</h4>
                    <p className="text-xs text-slate-400">Personal vCard Profile</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate('/personal')}>
                  View / Edit
                </Button>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center justify-between hover:border-purple-500/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Bhandari Tech Solutions</h4>
                    <p className="text-xs text-slate-400">Business vCard Profile</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate('/business')}>
                  View / Edit
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
