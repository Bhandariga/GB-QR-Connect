import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageHeader } from '../components/PageHeader';
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  QrCode,
  CheckCircle,
  Lock,
  Search,
  RefreshCw,
  History,
  Activity,
  Sparkles
} from 'lucide-react';
import { requireAdmin, getAuditLogs, recordAuditLog } from '../lib/admin-auth';
import { switchDemoRole, getCurrentSession } from '../lib/auth';
import { User, QrCodeRecord, AuditLog } from '../types';
import { Button } from '../components/Button';
import { AnimatedCounter } from '../components/motion/AnimatedCounter';
import { AnimatedCard } from '../components/motion/AnimatedCard';
import { toast } from '../lib/toast';
import { useReducedMotion } from '../hooks/useReducedMotion';

// Mock DB Data for Admin Management
const MOCK_USERS_LIST: User[] = [
  {
    id: 'usr_admin_01',
    name: 'Ganesh Bhandari',
    email: 'admin@gbqrconnect.io',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'usr_normal_02',
    name: 'Sarah Jenkins',
    email: 'sarah.j@techcorp.com',
    role: 'USER',
    isActive: true,
    createdAt: '2026-02-15T10:30:00.000Z',
  },
  {
    id: 'usr_normal_03',
    name: 'Marcus Vance',
    email: 'marcus@vancecreative.design',
    role: 'USER',
    isActive: true,
    createdAt: '2026-03-10T14:20:00.000Z',
  },
  {
    id: 'usr_normal_04',
    name: 'Elena Rostova',
    email: 'elena@apexdynamics.io',
    role: 'USER',
    isActive: false,
    createdAt: '2026-04-02T09:12:00.000Z',
  },
];

const MOCK_QR_LIST: QrCodeRecord[] = [
  {
    id: 'qr_01',
    slug: 'gb-personal-alex-morgan',
    type: 'PERSONAL',
    fullName: 'Alex Morgan',
    phone: '+1 (555) 234-5678',
    contactEmail: 'alex.morgan@techlead.io',
    isActive: true,
    downloadCount: 42,
    createdAt: '2026-05-01T12:00:00.000Z',
  },
  {
    id: 'qr_02',
    slug: 'gb-business-apex-dynamics',
    type: 'BUSINESS',
    businessName: 'Apex Dynamics Global',
    phone: '+1 (800) 555-0199',
    contactEmail: 'contact@apexdynamics.io',
    isActive: true,
    downloadCount: 128,
    createdAt: '2026-05-10T15:30:00.000Z',
  },
  {
    id: 'qr_03',
    slug: 'gb-personal-sarah-jenkins',
    type: 'PERSONAL',
    fullName: 'Sarah Jenkins',
    phone: '+1 (555) 987-6543',
    contactEmail: 'sarah.j@techcorp.com',
    isActive: false,
    downloadCount: 15,
    createdAt: '2026-06-01T08:45:00.000Z',
  },
];

export const AdminPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [authCheck, setAuthCheck] = useState(() => requireAdmin());
  const [users, setUsers] = useState<User[]>(MOCK_USERS_LIST);
  const [qrs, setQrs] = useState<QrCodeRecord[]>(MOCK_QR_LIST);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'qrs' | 'audit' | 'ai_copilot'>('users');

  const refreshData = () => {
    const check = requireAdmin();
    setAuthCheck(check);
    setAuditLogs(getAuditLogs());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleRoleSwitch = (role: 'GUEST' | 'USER' | 'ADMIN') => {
    switchDemoRole(role);
    refreshData();
    toast.info(`Switched persona to ${role}`);
  };

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, isActive: !u.isActive };
          recordAuditLog(
            `USER_${updated.isActive ? 'ACTIVATED' : 'SUSPENDED'}`,
            `USER_ID_${u.id}`,
            'SUCCESS'
          );
          toast.success(`User ${u.name} ${updated.isActive ? 'reactivated' : 'suspended'}`);
          return updated;
        }
        return u;
      })
    );
    setAuditLogs(getAuditLogs());
  };

  const toggleQrStatus = (qrId: string) => {
    setQrs((prev) =>
      prev.map((q) => {
        if (q.id === qrId) {
          const updated = { ...q, isActive: !q.isActive };
          recordAuditLog(
            `QR_${updated.isActive ? 'ENABLED' : 'DISABLED'}`,
            `QR_ID_${q.id}`,
            'SUCCESS'
          );
          toast.success(`QR ${q.slug} ${updated.isActive ? 'enabled' : 'disabled'}`);
          return updated;
        }
        return q;
      })
    );
    setAuditLogs(getAuditLogs());
  };

  const currentSession = getCurrentSession();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      {/* SECURITY TESTING BANNER */}
      <div className="bg-slate-900 border-b border-slate-800 py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong className="text-white">Admin Security Test Mode:</strong> Currently viewing as{' '}
              <span className="font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                {currentSession.isAuthenticated
                  ? `${currentSession.user?.name} (Role: ${currentSession.user?.role})`
                  : 'Unauthenticated Guest'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <span className="text-[11px] font-mono text-slate-500 px-2">Switch Persona:</span>
            <button
              onClick={() => handleRoleSwitch('GUEST')}
              className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                !currentSession.isAuthenticated
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Guest
            </button>
            <button
              onClick={() => handleRoleSwitch('USER')}
              className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                currentSession.isAuthenticated && !currentSession.isAdmin
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Normal User
            </button>
            <button
              onClick={() => handleRoleSwitch('ADMIN')}
              className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                currentSession.isAdmin
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              System Admin
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1">
        <PageHeader
          badge="GB QR Connect • Admin Portal"
          title="System Administration & Security"
          subtitle="Strict server-enforced role authorization (Role === ADMIN required). Real-time user controls, QR moderation, and audit logs."
          accentColor="purple"
          showBackButton={false}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          {/* UNAUTHORIZED / 403 ACCESS DENIED STATE */}
          {!authCheck.authorized ? (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto bg-slate-900/90 border border-red-500/30 rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6 my-8"
            >
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto shadow-inner">
                <ShieldAlert className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-mono px-3 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/30 uppercase tracking-wider font-semibold">
                  403 Forbidden — Access Denied
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-3">
                  Administrator Privileges Required
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                  {authCheck.error}
                </p>
              </div>

              {/* Security Audit Explanation */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span className="font-mono text-slate-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-red-400" />
                    Security System Log
                  </span>
                  <span className="text-red-400 font-mono">STATUS: BLOCKED</span>
                </div>
                <p className="text-slate-400">
                  <strong className="text-slate-200">Enforcement Policy:</strong> All requests to{' '}
                  <code className="text-cyan-400 bg-slate-900 px-1 rounded">/admin/*</code> and{' '}
                  <code className="text-cyan-400 bg-slate-900 px-1 rounded">/api/admin/*</code> are
                  verified server-side against database roles.
                </p>
                <p className="text-slate-500 text-[11px]">
                  Attempted session: {currentSession.user ? currentSession.user.email : 'Guest'} • Time:{' '}
                  {new Date().toLocaleTimeString()}
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  variant="purple"
                  onClick={() => handleRoleSwitch('ADMIN')}
                  icon={<ShieldCheck className="w-4 h-4" />}
                >
                  Switch to Admin Account
                </Button>
                <a
                  href="/dashboard"
                  className="text-xs text-slate-400 hover:text-white underline font-medium"
                >
                  Return to User Dashboard
                </a>
              </div>
            </motion.div>
          ) : (
            /* AUTHORIZED ADMIN PORTAL VIEW */
            <div className="space-y-8">
              {/* Top Stats Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <AnimatedCard className="bg-slate-900/80 border border-purple-500/20 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs text-purple-400 font-mono flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    REGISTERED USERS
                  </span>
                  <p className="text-3xl font-extrabold text-white mt-2">
                    <AnimatedCounter value={users.length} />
                  </p>
                  <span className="text-[11px] text-slate-400">
                    {users.filter((u) => u.isActive).length} Active • {users.filter((u) => !u.isActive).length} Suspended
                  </span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs text-cyan-400 font-mono flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5" />
                    TOTAL QR CODES
                  </span>
                  <p className="text-3xl font-extrabold text-cyan-400 mt-2">
                    <AnimatedCounter value={qrs.length} />
                  </p>
                  <span className="text-[11px] text-slate-400">
                    {qrs.filter((q) => q.isActive).length} Active • {qrs.filter((q) => !q.isActive).length} Disabled
                  </span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    SECURITY AUDIT LOGS
                  </span>
                  <p className="text-3xl font-extrabold text-emerald-400 mt-2">
                    <AnimatedCounter value={auditLogs.length} />
                  </p>
                  <span className="text-[11px] text-slate-400">Real-time security records</span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <span className="text-xs text-amber-400 font-mono flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    SYSTEM HEALTH
                  </span>
                  <p className="text-lg font-bold text-emerald-400 mt-2 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    <span>100% Operational</span>
                  </p>
                  <span className="text-[11px] text-slate-400">GB QR Connect Engine Ready</span>
                </AnimatedCard>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-slate-800">
                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-5 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'users'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>User Management ({users.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('qrs')}
                  className={`px-5 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'qrs'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>QR Directory ({qrs.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('audit')}
                  className={`px-5 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'audit'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <History className="w-4 h-4" />
                  <span>Security Audit Log ({auditLogs.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('ai_copilot')}
                  className={`px-5 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'ai_copilot'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Admin AI Copilot</span>
                </button>
              </div>

              {/* TAB CONTENT WITH ANIMATE PRESENCE */}
              <AnimatePresence mode="wait">
                {activeTab === 'users' && (
                  <motion.div
                    key="users"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-purple-400" />
                        <span>User Account Records</span>
                      </h3>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Search by name or email..."
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 font-mono">
                            <th className="py-3 px-4">User</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Registered</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                          {users
                            .filter(
                              (u) =>
                                u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                                u.email.toLowerCase().includes(userSearch.toLowerCase())
                            )
                            .map((u) => (
                              <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                                <td className="py-3 px-4">
                                  <div className="font-semibold text-white">{u.name}</div>
                                  <div className="text-[11px] text-slate-500">{u.email}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold ${
                                      u.role === 'ADMIN'
                                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                                        : 'bg-slate-800 text-slate-400'
                                    }`}
                                  >
                                    {u.role}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                                      u.isActive
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    }`}
                                  >
                                    {u.isActive ? 'Active' : 'Suspended'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-slate-500 font-mono">
                                  {new Date(u.createdAt).toLocaleDateString()}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  {u.role !== 'ADMIN' && (
                                    <button
                                      onClick={() => toggleUserStatus(u.id)}
                                      className={`px-3 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                                        u.isActive
                                          ? 'bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/30'
                                          : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                                      }`}
                                    >
                                      {u.isActive ? 'Suspend' : 'Reactivate'}
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'qrs' && (
                  <motion.div
                    key="qrs"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
                  >
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-cyan-400" />
                      <span>Global QR Directory</span>
                    </h3>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 font-mono">
                            <th className="py-3 px-4">Slug / Title</th>
                            <th className="py-3 px-4">Type</th>
                            <th className="py-3 px-4">Scans/Downloads</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                          {qrs.map((q) => (
                            <tr key={q.id} className="hover:bg-slate-800/30 transition-colors">
                              <td className="py-3 px-4">
                                <div className="font-semibold text-white">
                                  {q.fullName || q.businessName}
                                </div>
                                <div className="text-[11px] font-mono text-cyan-400">{q.slug}</div>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-mono rounded ${
                                    q.type === 'PERSONAL'
                                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                      : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                                  }`}
                                >
                                  {q.type}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono font-bold text-slate-200">
                                {q.downloadCount}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                                    q.isActive
                                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  }`}
                                >
                                  {q.isActive ? 'Active' : 'Disabled'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => toggleQrStatus(q.id)}
                                  className={`px-3 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                                    q.isActive
                                      ? 'bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/30'
                                      : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                                  }`}
                                >
                                  {q.isActive ? 'Disable' : 'Enable'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'audit' && (
                  <motion.div
                    key="audit"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <History className="w-5 h-5 text-emerald-400" />
                        <span>Security Audit Log Records</span>
                      </h3>
                      <button
                        onClick={refreshData}
                        className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Refresh</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-3 px-4">Timestamp</th>
                            <th className="py-3 px-4">Admin/User</th>
                            <th className="py-3 px-4">Action</th>
                            <th className="py-3 px-4">Resource</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                          {auditLogs.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-8 text-center text-slate-500">
                                No security audit events recorded yet.
                              </td>
                            </tr>
                          ) : (
                            auditLogs.map((log) => (
                              <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                                <td className="py-3 px-4 text-slate-500">
                                  {new Date(log.timestamp).toLocaleTimeString()}
                                </td>
                                <td className="py-3 px-4 font-semibold text-white">
                                  {log.adminName}
                                </td>
                                <td className="py-3 px-4 text-cyan-300">{log.action}</td>
                                <td className="py-3 px-4 text-slate-400">{log.targetResource}</td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 text-[10px] rounded font-bold ${
                                      log.status === 'SUCCESS'
                                        ? 'bg-emerald-500/10 text-emerald-400'
                                        : 'bg-red-500/10 text-red-400'
                                    }`}
                                  >
                                    {log.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'ai_copilot' && (
                  <motion.div
                    key="ai_copilot"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-purple-400" />
                          <span>GB AI Assistant — System Admin Copilot</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Use AI to generate executive reports, audit log summaries, and system activity insights.
                        </p>
                      </div>
                      <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono px-3 py-1 rounded-full font-semibold">
                        Protected Endpoint: /api/admin/ai/chat
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                        <h4 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider">
                          Quick System Diagnostics
                        </h4>
                        <p className="text-xs text-slate-400">
                          Ask GB AI Assistant with verified role context:
                        </p>
                        <div className="space-y-2 pt-1">
                          <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200">
                            <strong className="text-purple-400 block mb-1">Executive Summary:</strong>
                            "Summarize total user registrations, active QRs, and security status."
                          </div>
                          <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200">
                            <strong className="text-purple-400 block mb-1">Security Audit Review:</strong>
                            "Are there any unauthorized access attempts recorded in audit logs?"
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-950 border border-purple-500/20 rounded-xl p-4 space-y-3">
                        <h4 className="text-xs font-bold text-purple-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          Security & Data Boundaries
                        </h4>
                        <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4">
                          <li>
                            <strong className="text-white">Strict Authorization:</strong> Endpoint verifies <code className="text-purple-300">session.user.role === 'ADMIN'</code> on the server.
                          </li>
                          <li>
                            <strong className="text-white">Sensitive Data Masking:</strong> Passwords, session hashes, and secret tokens are stripped before AI context generation.
                          </li>
                          <li>
                            <strong className="text-white">Floating Assistant Access:</strong> You can also use the floating bottom-right assistant button anywhere on the page!
                          </li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
