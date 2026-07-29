import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { navigate } from '../router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageHeader } from '../components/PageHeader';
import { FormInput } from '../components/FormInput';
import { AlertMessage } from '../components/AlertMessage';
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
  Sparkles,
  User as UserIcon,
  LogOut,
  AlertCircle,
  KeyRound,
  FileText,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Phone,
  Mail,
  Calendar,
  ArrowUpDown,
  FileSpreadsheet,
  FileJson,
  X,
  Clock,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import { requireAdmin, getAuditLogs, recordAuditLog } from '../lib/admin-auth';
import {
  getCurrentSession,
  getAllRegisteredUsers,
  toggleUserActiveStatus as toggleUserActiveInStorage,
  authenticateAdmin,
  setCurrentUser,
} from '../lib/auth';
import {
  getAllFormSubmissions,
  getAllQrRecords,
  getUserProfileDetails,
  getAdminOverviewStats,
  exportMasterDataCSV,
  exportMasterDataJSON,
} from '../lib/tracking';
import { User, QrCodeRecord, AuditLog, FormSubmissionRecord } from '../types';
import { Button } from '../components/Button';
import { AnimatedCounter } from '../components/motion/AnimatedCounter';
import { AnimatedCard } from '../components/motion/AnimatedCard';
import { toast } from '../lib/toast';
import { useReducedMotion } from '../hooks/useReducedMotion';

type TabType = 'master_table' | 'users' | 'submissions' | 'qrs' | 'audit' | 'ai_copilot';

export const AdminPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const currentSession = getCurrentSession();

  const [authCheck, setAuthCheck] = useState<{ authorized: boolean; error?: string }>({
    authorized: false,
  });

  const [users, setUsers] = useState<User[]>([]);
  const [qrs, setQrs] = useState<QrCodeRecord[]>([]);
  const [submissions, setSubmissions] = useState<FormSubmissionRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Navigation state
  const [activeTab, setActiveTab] = useState<TabType>('master_table');

  // Master Data Table controls state
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED'>('ALL');
  const [formTypeFilter, setFormTypeFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'name' | 'date' | 'forms' | 'qrs' | 'status'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // User Profile Detail Modal state
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [profileModalTab, setProfileModalTab] = useState<'details' | 'submissions' | 'qrs'>('details');

  // Form Submission Payload Inspector Modal
  const [inspectSubmission, setInspectSubmission] = useState<FormSubmissionRecord | null>(null);

  // Admin Login state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const refreshData = () => {
    const check = requireAdmin();
    setAuthCheck(check);

    if (check.authorized) {
      setUsers(getAllRegisteredUsers());
      setQrs(getAllQrRecords());
      setSubmissions(getAllFormSubmissions());
      setAuditLogs(getAuditLogs());
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    if (!adminUsername.trim() || !adminPassword) {
      setLoginError('Invalid admin username or password.');
      toast.error('Please enter both admin username and password.');
      setLoginLoading(false);
      return;
    }

    const res = await authenticateAdmin(adminUsername, adminPassword);

    if (!res.success) {
      setLoginError('Invalid admin username or password.');
      toast.error('Invalid admin username or password.');
      recordAuditLog('ADMIN_LOGIN_FAILED', 'ADMIN_PORTAL_AUTH', 'BLOCKED');
      setLoginLoading(false);
      return;
    }

    recordAuditLog('ADMIN_LOGIN_SUCCESS', 'ADMIN_PORTAL_AUTH', 'SUCCESS');
    toast.success('Welcome back, Admin Ganesh Bhandari!', 'Admin Session Authorized');
    setAdminUsername('');
    setAdminPassword('');
    refreshData();
    setLoginLoading(false);
  };

  const handleAdminLogout = () => {
    setCurrentUser(null);
    recordAuditLog('ADMIN_LOGOUT', 'ADMIN_PORTAL_AUTH', 'SUCCESS');
    toast.info('Signed out of Administrator Session');
    refreshData();
  };

  const handleToggleUserActive = (userId: string) => {
    const updatedUsers = toggleUserActiveInStorage(userId);
    const target = updatedUsers.find((u) => u.id === userId);
    recordAuditLog('USER_STATUS_TOGGLED', `USER_${userId}`, 'SUCCESS');
    toast.success(
      `User ${target?.name || 'Account'} status is now ${target?.isActive ? 'Active' : 'Suspended'}`
    );
    refreshData();
  };

  const handleToggleQrActive = (qrId: string) => {
    const updated = qrs.map((q) => (q.id === qrId ? { ...q, isActive: !q.isActive } : q));
    setQrs(updated);
    localStorage.setItem('gb_qr_connect_qr_records', JSON.stringify(updated));
    recordAuditLog('QR_STATUS_TOGGLED', `QR_${qrId}`, 'SUCCESS');
    toast.info('QR record status updated');
  };

  // Build Unified Master Tracking Rows
  const masterRows = users.map((u) => {
    const userSubmissions = submissions.filter(
      (s) => s.userId === u.id || s.userEmail.toLowerCase() === u.email.toLowerCase()
    );
    const userQrs = qrs.filter(
      (q) => q.userId === u.id || q.userEmail?.toLowerCase() === u.email.toLowerCase()
    );

    const latestSubmission = userSubmissions[0];
    const latestQr = userQrs[0];

    const phone = u.phone || latestSubmission?.userPhone || latestQr?.phone || 'N/A';
    const location =
      u.location || u.city || latestSubmission?.location || latestQr?.address || 'Global';
    const formTypes = Array.from(new Set(userSubmissions.map((s) => s.formType))).join(', ') || 'None';
    const registrationDate = u.createdAt;
    const status = u.isActive ? 'Active' : 'Suspended';

    return {
      userId: u.id,
      user: u,
      name: u.name,
      username: u.username || u.email.split('@')[0],
      email: u.email,
      phone,
      location,
      country: u.country || 'Global',
      formSubmissionsCount: userSubmissions.length,
      formDataSummary: formTypes,
      qrGeneratedCount: userQrs.length,
      latestQrTitle: latestQr ? (latestQr.fullName || latestQr.businessName || latestQr.slug) : 'None',
      registrationDate,
      lastLoginAt: u.lastLoginAt || u.createdAt,
      status,
      isActive: u.isActive,
      submissions: userSubmissions,
      qrs: userQrs,
    };
  });

  // Filter Master Table Rows
  const filteredRows = masterRows.filter((row) => {
    const matchesSearch =
      tableSearch === '' ||
      row.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
      row.email.toLowerCase().includes(tableSearch.toLowerCase()) ||
      row.phone.toLowerCase().includes(tableSearch.toLowerCase()) ||
      row.location.toLowerCase().includes(tableSearch.toLowerCase()) ||
      row.formDataSummary.toLowerCase().includes(tableSearch.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && row.isActive) ||
      (statusFilter === 'SUSPENDED' && !row.isActive);

    const matchesFormType =
      formTypeFilter === 'ALL' || row.formDataSummary.includes(formTypeFilter);

    return matchesSearch && matchesStatus && matchesFormType;
  });

  // Sort Master Table Rows
  const sortedRows = [...filteredRows].sort((a, b) => {
    let compA: any;
    let compB: any;

    if (sortField === 'name') {
      compA = a.name.toLowerCase();
      compB = b.name.toLowerCase();
    } else if (sortField === 'date') {
      compA = new Date(a.registrationDate).getTime();
      compB = new Date(b.registrationDate).getTime();
    } else if (sortField === 'forms') {
      compA = a.formSubmissionsCount;
      compB = b.formSubmissionsCount;
    } else if (sortField === 'qrs') {
      compA = a.qrGeneratedCount;
      compB = b.qrGeneratedCount;
    } else if (sortField === 'status') {
      compA = a.status;
      compB = b.status;
    }

    if (compA < compB) return sortDirection === 'asc' ? -1 : 1;
    if (compA > compB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination Math
  const totalPages = Math.ceil(sortedRows.length / pageSize) || 1;
  const paginatedRows = sortedRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleSort = (field: 'name' | 'date' | 'forms' | 'qrs' | 'status') => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Export handlers
  const handleExportCSV = () => {
    const exportData = sortedRows.map((r) => ({
      Name: r.name,
      Email: r.email,
      Phone: r.phone,
      Location: r.location,
      FormTypesSubmitted: r.formDataSummary,
      FormSubmissionsCount: r.formSubmissionsCount,
      QrGeneratedCount: r.qrGeneratedCount,
      RegistrationDate: new Date(r.registrationDate).toLocaleString(),
      LastLogin: new Date(r.lastLoginAt).toLocaleString(),
      Status: r.status,
    }));
    exportMasterDataCSV(exportData, `gb_qr_connect_admin_tracking_${Date.now()}.csv`);
    toast.success('Master Data exported as CSV');
  };

  const handleExportJSON = () => {
    const exportData = sortedRows.map((r) => ({
      userId: r.userId,
      name: r.name,
      email: r.email,
      phone: r.phone,
      location: r.location,
      formSubmissionsCount: r.formSubmissionsCount,
      qrGeneratedCount: r.qrGeneratedCount,
      registrationDate: r.registrationDate,
      lastLoginAt: r.lastLoginAt,
      status: r.status,
      submissions: r.submissions,
      qrs: r.qrs,
    }));
    exportMasterDataJSON(exportData, `gb_qr_connect_admin_tracking_${Date.now()}.json`);
    toast.success('Master Data exported as JSON');
  };

  // Selected User Modal Data
  const selectedUserDetail = selectedUserId ? getUserProfileDetails(selectedUserId) : null;
  const overviewStats = getAdminOverviewStats();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          badge="GB QR Connect • Secure Admin Portal"
          title={authCheck.authorized ? 'Admin Tracking & Data Management System' : 'Admin Ganesh Bhandari Login'}
          subtitle={
            authCheck.authorized
              ? 'Complete user data tracking, form submission records, QR history telemetry, and role authorization.'
              : 'Enter administrator credentials to authenticate system access and unlock platform telemetry.'
          }
          accentColor="purple"
          showBackButton={false}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          {/* UNAUTHORIZED / ADMIN LOGIN PAGE VIEW */}
          {!authCheck.authorized ? (
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-md mx-auto bg-slate-900/95 border border-purple-500/30 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden space-y-6 my-6"
            >
              <div className="absolute -top-20 -right-20 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

              <div className="text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-0.5 mx-auto shadow-lg shadow-purple-500/20">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                    <ShieldCheck className="w-7 h-7 text-cyan-400" />
                  </div>
                </div>

                <span className="inline-block text-[11px] font-mono font-semibold px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/30 uppercase tracking-wider">
                  GB QR Connect • Secure Portal
                </span>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Admin Ganesh Bhandari Login
                </h1>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Admin login is required to access user telemetry, form submission records, and QR generation data. Normal users cannot view administrative settings.
                </p>
              </div>

              {loginError && (
                <AlertMessage type="error" title="Authentication Failed" message={loginError} />
              )}

              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                <FormInput
                  id="adminUsername"
                  type="text"
                  label="Admin Username"
                  placeholder="Enter admin username (e.g. Ganesh12)"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  icon={<UserIcon className="w-4 h-4 text-purple-400" />}
                  required
                />

                <FormInput
                  id="adminPassword"
                  type="password"
                  label="Admin Password"
                  placeholder="Enter admin password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4 text-purple-400" />}
                  required
                />

                <Button
                  type="submit"
                  variant="purple"
                  size="lg"
                  isLoading={loginLoading}
                  icon={<ShieldCheck className="w-5 h-5" />}
                  className="w-full text-sm font-bold shadow-lg shadow-purple-900/40"
                >
                  Login to Admin Dashboard
                </Button>
              </form>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs space-y-1.5 text-center">
                <p className="text-slate-400 text-[11px] font-mono">
                  Default Admin Handle: <strong className="text-purple-300">Ganesh12</strong>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAdminUsername('Ganesh12');
                    setAdminPassword('Ganesh#21');
                    toast.info('Filled Admin credentials (Ganesh12 / Ganesh#21)');
                  }}
                  className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                >
                  Click to Auto-fill Credentials (Ganesh12)
                </button>
              </div>

              <div className="pt-2 border-t border-slate-800/80 text-center">
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
                  Return to User Dashboard
                </Button>
              </div>
            </motion.div>
          ) : (
            /* AUTHORIZED ADMIN PORTAL VIEW */
            <div className="space-y-8">
              {/* Admin Session Status Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-purple-950/20 border border-purple-500/30 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      Admin Tracking & Data Management System
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold">
                        AUTHENTICATED • ADMIN ROLE
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      Logged in as <strong>Ganesh Bhandari (Admin)</strong> • Handle:{' '}
                      <code className="text-purple-300 font-mono">Ganesh12</code>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={refreshData} icon={<RefreshCw className="w-3.5 h-3.5" />}>
                    Sync Data
                  </Button>
                  <Button variant="danger" size="sm" onClick={handleAdminLogout} icon={<LogOut className="w-4 h-4" />}>
                    Admin Logout
                  </Button>
                </div>
              </div>

              {/* OVERVIEW CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <AnimatedCard className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-4 shadow-lg">
                  <span className="text-[11px] text-purple-400 font-mono flex items-center gap-1.5 font-bold">
                    <Users className="w-3.5 h-3.5" />
                    REGISTERED USERS
                  </span>
                  <p className="text-2xl font-black text-white mt-1">
                    <AnimatedCounter value={overviewStats.totalUsers} />
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {overviewStats.activeUsers} Active • {overviewStats.totalUsers - overviewStats.activeUsers} Suspended
                  </span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/90 border border-blue-500/30 rounded-2xl p-4 shadow-lg">
                  <span className="text-[11px] text-blue-400 font-mono flex items-center gap-1.5 font-bold">
                    <FileText className="w-3.5 h-3.5" />
                    FORM SUBMISSIONS
                  </span>
                  <p className="text-2xl font-black text-blue-400 mt-1">
                    <AnimatedCounter value={overviewStats.totalSubmissions} />
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">Recorded user submissions</span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4 shadow-lg">
                  <span className="text-[11px] text-cyan-400 font-mono flex items-center gap-1.5 font-bold">
                    <QrCode className="w-3.5 h-3.5" />
                    QR GENERATED
                  </span>
                  <p className="text-2xl font-black text-cyan-400 mt-1">
                    <AnimatedCounter value={overviewStats.totalQrs} />
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">Active generated codes</span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 shadow-lg">
                  <span className="text-[11px] text-amber-400 font-mono flex items-center gap-1.5 font-bold">
                    <Activity className="w-3.5 h-3.5" />
                    TODAY'S ACTIVITY
                  </span>
                  <p className="text-2xl font-black text-amber-400 mt-1">
                    <AnimatedCounter value={overviewStats.todayActivity} />
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">Submissions & QRs today</span>
                </AnimatedCard>

                <AnimatedCard className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-4 shadow-lg">
                  <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1.5 font-bold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    ACTIVE USERS
                  </span>
                  <p className="text-2xl font-black text-emerald-400 mt-1">
                    <AnimatedCounter value={overviewStats.activeUsers} />
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">Verified active status</span>
                </AnimatedCard>
              </div>

              {/* NAVIGATION TABS */}
              <div className="flex flex-wrap border-b border-slate-800 gap-1">
                <button
                  onClick={() => setActiveTab('master_table')}
                  className={`px-4 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'master_table'
                      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span>Master Tracking Table ({masterRows.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-4 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'users'
                      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>User Management ({users.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('submissions')}
                  className={`px-4 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'submissions'
                      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-4 h-4 text-blue-400" />
                  <span>Form Submissions ({submissions.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('qrs')}
                  className={`px-4 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'qrs'
                      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-cyan-400" />
                  <span>QR Directory ({qrs.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('audit')}
                  className={`px-4 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'audit'
                      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <History className="w-4 h-4 text-emerald-400" />
                  <span>Security Audit Log ({auditLogs.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('ai_copilot')}
                  className={`px-4 py-3 text-xs font-bold transition-colors flex items-center gap-2 border-b-2 cursor-pointer ${
                    activeTab === 'ai_copilot'
                      ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Admin AI Copilot</span>
                </button>
              </div>

              {/* TAB CONTENT */}
              <AnimatePresence mode="wait">
                {/* 1. MASTER TRACKING DATA TABLE */}
                {activeTab === 'master_table' && (
                  <motion.div
                    key="master_table"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <FileText className="w-5 h-5 text-purple-400" />
                          <span>Master Data Tracking Grid</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Consolidated view of user accounts, contact details, form submissions, and QR code generations.
                        </p>
                      </div>

                      {/* Export Options */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleExportCSV}
                          icon={<FileSpreadsheet className="w-4 h-4 text-emerald-400" />}
                        >
                          Export CSV
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleExportJSON}
                          icon={<FileJson className="w-4 h-4 text-cyan-400" />}
                        >
                          Export JSON
                        </Button>
                      </div>
                    </div>

                    {/* Filter & Search Toolbar */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                      {/* Search Bar */}
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Search name, email, phone, location..."
                          value={tableSearch}
                          onChange={(e) => {
                            setTableSearch(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      {/* Status Filter */}
                      <div className="flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
                        <select
                          value={statusFilter}
                          onChange={(e: any) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        >
                          <option value="ALL">Status: All Statuses</option>
                          <option value="ACTIVE">Status: Active Only</option>
                          <option value="SUSPENDED">Status: Suspended Only</option>
                        </select>
                      </div>

                      {/* Form Type Filter */}
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-slate-500 shrink-0" />
                        <select
                          value={formTypeFilter}
                          onChange={(e) => {
                            setFormTypeFilter(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        >
                          <option value="ALL">Form: All Types</option>
                          <option value="Personal Contact Card">Form: Personal Card</option>
                          <option value="Business Connect Card">Form: Business Card</option>
                        </select>
                      </div>

                      {/* Rows Per Page */}
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-slate-400 font-mono text-[11px] whitespace-nowrap">Show:</span>
                        <select
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                          className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                        >
                          <option value={5}>5 per page</option>
                          <option value={10}>10 per page</option>
                          <option value={25}>25 per page</option>
                        </select>
                      </div>
                    </div>

                    {/* REQUIRED MASTER DATA TABLE */}
                    <div className="overflow-x-auto border border-slate-800 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono select-none">
                            <th
                              onClick={() => toggleSort('name')}
                              className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Name</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </div>
                            </th>
                            <th className="py-3 px-4">Email</th>
                            <th className="py-3 px-4">Phone</th>
                            <th className="py-3 px-4">Location</th>
                            <th
                              onClick={() => toggleSort('forms')}
                              className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Form Data</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </div>
                            </th>
                            <th
                              onClick={() => toggleSort('qrs')}
                              className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>QR Generated</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </div>
                            </th>
                            <th
                              onClick={() => toggleSort('date')}
                              className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Date</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </div>
                            </th>
                            <th
                              onClick={() => toggleSort('status')}
                              className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Status</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </div>
                            </th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                          {paginatedRows.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="py-10 text-center text-slate-500 font-mono">
                                No user records match the applied search and filters.
                              </td>
                            </tr>
                          ) : (
                            paginatedRows.map((row) => (
                              <tr key={row.userId} className="hover:bg-slate-800/40 transition-colors">
                                {/* Name */}
                                <td className="py-3.5 px-4 font-semibold text-white">
                                  <div>{row.name}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">@{row.username}</div>
                                </td>

                                {/* Email */}
                                <td className="py-3.5 px-4 text-slate-300 font-mono">{row.email}</td>

                                {/* Phone */}
                                <td className="py-3.5 px-4 text-slate-300 font-mono">{row.phone}</td>

                                {/* Location */}
                                <td className="py-3.5 px-4 text-slate-400">
                                  <span className="flex items-center gap-1 text-[11px]">
                                    <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                                    {row.location}
                                  </span>
                                </td>

                                {/* Form Data */}
                                <td className="py-3.5 px-4">
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-500/10 text-blue-300 border border-blue-500/30 text-[11px] font-medium">
                                    <FileText className="w-3 h-3" />
                                    {row.formSubmissionsCount} Submissions
                                  </span>
                                </td>

                                {/* QR Generated */}
                                <td className="py-3.5 px-4">
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30 text-[11px] font-medium">
                                    <QrCode className="w-3 h-3" />
                                    {row.qrGeneratedCount} Codes
                                  </span>
                                </td>

                                {/* Date */}
                                <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                                  {new Date(row.registrationDate).toLocaleDateString()}
                                </td>

                                {/* Status */}
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                                      row.isActive
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                        : 'bg-red-500/10 text-red-400 border-red-500/30'
                                    }`}
                                  >
                                    {row.status}
                                  </span>
                                </td>

                                {/* Action */}
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    onClick={() => {
                                      setSelectedUserId(row.userId);
                                      setProfileModalTab('details');
                                    }}
                                    className="px-3 py-1 bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 border border-purple-500/40 rounded-lg text-xs font-semibold flex items-center gap-1.5 ml-auto cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View Profile</span>
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800 font-mono">
                      <div>
                        Showing{' '}
                        <strong className="text-white">
                          {sortedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
                        </strong>{' '}
                        to{' '}
                        <strong className="text-white">
                          {Math.min(currentPage * pageSize, sortedRows.length)}
                        </strong>{' '}
                        of <strong className="text-white">{sortedRows.length}</strong> user records
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-purple-500 flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Previous</span>
                        </button>

                        <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-white font-bold">
                          Page {currentPage} of {totalPages}
                        </span>

                        <button
                          disabled={currentPage >= totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-purple-500 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Next</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. USER MANAGEMENT TAB */}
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
                      <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Users className="w-5 h-5 text-purple-400" />
                          <span>Registered Accounts & Role Management</span>
                        </h3>
                        <p className="text-xs text-slate-400">View registered users, toggle active status, and inspect complete profile details.</p>
                      </div>

                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                        <input
                          type="text"
                          placeholder="Search users..."
                          value={tableSearch}
                          onChange={(e) => setTableSearch(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {masterRows
                        .filter(
                          (u) =>
                            u.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
                            u.email.toLowerCase().includes(tableSearch.toLowerCase())
                        )
                        .map((row) => (
                          <div
                            key={row.userId}
                            className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 hover:border-purple-500/40 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center font-bold text-purple-300">
                                  {row.name.charAt(0)}
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                    {row.name}
                                    <span
                                      className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold ${
                                        row.user.role === 'ADMIN'
                                          ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                                          : 'bg-slate-800 text-slate-400'
                                      }`}
                                    >
                                      {row.user.role}
                                    </span>
                                  </h4>
                                  <p className="text-xs text-slate-400">{row.email}</p>
                                </div>
                              </div>

                              <span
                                className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                                  row.isActive
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}
                              >
                                {row.isActive ? 'Active' : 'Suspended'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/60 text-slate-300">
                              <div>
                                <span className="text-slate-500 block">Phone:</span>
                                {row.phone}
                              </div>
                              <div>
                                <span className="text-slate-500 block">Location:</span>
                                {row.location}
                              </div>
                              <div>
                                <span className="text-slate-500 block">Form Submissions:</span>
                                <span className="text-blue-400 font-bold">{row.formSubmissionsCount}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">QR Codes:</span>
                                <span className="text-purple-400 font-bold">{row.qrGeneratedCount}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <button
                                onClick={() => {
                                  setSelectedUserId(row.userId);
                                  setProfileModalTab('details');
                                }}
                                className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Full Profile Telemetry</span>
                              </button>

                              {row.user.role !== 'ADMIN' && (
                                <button
                                  onClick={() => handleToggleUserActive(row.userId)}
                                  className={`px-3 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                                    row.isActive
                                      ? 'bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/30'
                                      : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                                  }`}
                                >
                                  {row.isActive ? 'Suspend Account' : 'Reactivate'}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </motion.div>
                )}

                {/* 3. FORM SUBMISSIONS LOG TAB */}
                {activeTab === 'submissions' && (
                  <motion.div
                    key="submissions"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                      <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-400" />
                          <span>Form Submissions Audit Trail</span>
                        </h3>
                        <p className="text-xs text-slate-400">Complete log of form entries submitted across Personal and Business generators.</p>
                      </div>

                      <span className="text-xs font-mono text-blue-400 bg-blue-500/10 border border-blue-500/30 px-3 py-1 rounded-full font-bold">
                        {submissions.length} Total Submissions
                      </span>
                    </div>

                    <div className="overflow-x-auto border border-slate-800 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono">
                            <th className="py-3 px-4">Submitted By</th>
                            <th className="py-3 px-4">Form Type</th>
                            <th className="py-3 px-4">Phone / Contact</th>
                            <th className="py-3 px-4">Location</th>
                            <th className="py-3 px-4">Submitted At</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Payload</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                          {submissions.map((sub) => (
                            <tr key={sub.id} className="hover:bg-slate-800/30 transition-colors">
                              <td className="py-3 px-4 font-semibold text-white">
                                {sub.userName}
                                <div className="text-[10px] text-slate-500 font-mono">{sub.userEmail}</div>
                              </td>

                              <td className="py-3 px-4">
                                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-blue-500/10 text-blue-300 border border-blue-500/30 font-bold">
                                  {sub.formType}
                                </span>
                              </td>

                              <td className="py-3 px-4 font-mono text-slate-300">{sub.userPhone || 'N/A'}</td>

                              <td className="py-3 px-4 text-slate-400">{sub.location || 'Client'}</td>

                              <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                                {new Date(sub.submittedAt).toLocaleString()}
                              </td>

                              <td className="py-3 px-4">
                                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  {sub.status}
                                </span>
                              </td>

                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => setInspectSubmission(sub)}
                                  className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:border-blue-500 text-blue-400 rounded-md text-[11px] font-mono cursor-pointer"
                                >
                                  Inspect JSON
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {/* 4. QR DIRECTORY TAB */}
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
                      <span>Global Generated QR Directory</span>
                    </h3>

                    <div className="overflow-x-auto border border-slate-800 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono">
                            <th className="py-3 px-4">Title / Owner</th>
                            <th className="py-3 px-4">Type</th>
                            <th className="py-3 px-4">Contact Phone</th>
                            <th className="py-3 px-4">Downloads</th>
                            <th className="py-3 px-4">Created Date</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                          {qrs.map((q) => (
                            <tr key={q.id} className="hover:bg-slate-800/30 transition-colors">
                              <td className="py-3 px-4">
                                <div className="font-semibold text-white">{q.fullName || q.businessName || q.userName}</div>
                                <div className="text-[10px] font-mono text-cyan-400">{q.slug}</div>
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
                              <td className="py-3 px-4 font-mono text-slate-300">{q.phone}</td>
                              <td className="py-3 px-4 font-mono font-bold text-slate-200">{q.downloadCount}</td>
                              <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                                {new Date(q.createdAt).toLocaleDateString()}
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
                                  onClick={() => handleToggleQrActive(q.id)}
                                  className={`px-3 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                                    q.isActive
                                      ? 'bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/30'
                                      : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                                  }`}
                                >
                                  {q.isActive ? 'Disable QR' : 'Enable QR'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}

                {/* 5. AUDIT LOG TAB */}
                {activeTab === 'audit' && (
                  <motion.div
                    key="audit"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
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

                    <div className="overflow-x-auto border border-slate-800 rounded-xl">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                            <th className="py-3 px-4">Timestamp</th>
                            <th className="py-3 px-4">Admin / User</th>
                            <th className="py-3 px-4">Action</th>
                            <th className="py-3 px-4">Target Resource</th>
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
                                <td className="py-3 px-4 font-semibold text-white">{log.adminName}</td>
                                <td className="py-3 px-4 text-cyan-300">{log.action}</td>
                                <td className="py-3 px-4 text-slate-400">{log.targetResource}</td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 text-[10px] rounded font-bold ${
                                      log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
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

                {/* 6. ADMIN AI COPILOT TAB */}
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
                        <p className="text-xs text-slate-400">Ask GB AI Assistant with verified role context:</p>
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
                            <strong className="text-white">Strict Authorization:</strong> Server verifies{' '}
                            <code className="text-purple-300">session.user.role === 'ADMIN'</code>.
                          </li>
                          <li>
                            <strong className="text-white">Sensitive Data Protection:</strong> Passwords and secret credentials are never exposed.
                          </li>
                          <li>
                            <strong className="text-white">Floating AI Copilot:</strong> Access bottom-right assistant anywhere on the screen!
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

      {/* DETAILED USER PROFILE & TELEMETRY MODAL */}
      {selectedUserDetail && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-slate-900 border border-purple-500/30 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative space-y-6 my-8 max-h-[90vh] flex flex-col"
          >
            {/* Modal Close Button */}
            <button
              onClick={() => setSelectedUserId(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white rounded-full bg-slate-950 border border-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start gap-4 border-b border-slate-800 pb-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 font-extrabold text-xl shrink-0">
                {selectedUserDetail.user?.name.charAt(0) || 'U'}
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30">
                  User Telemetry Profile
                </span>
                <h3 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
                  {selectedUserDetail.user?.name}
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold ${
                      selectedUserDetail.user?.isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/10 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {selectedUserDetail.user?.isActive ? 'Active' : 'Suspended'}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 font-mono">{selectedUserDetail.user?.email}</p>
              </div>
            </div>

            {/* Modal Internal Navigation Tabs */}
            <div className="flex border-b border-slate-800 text-xs font-bold gap-4">
              <button
                onClick={() => setProfileModalTab('details')}
                className={`pb-2 border-b-2 cursor-pointer ${
                  profileModalTab === 'details' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400'
                }`}
              >
                Profile Metadata
              </button>
              <button
                onClick={() => setProfileModalTab('submissions')}
                className={`pb-2 border-b-2 cursor-pointer ${
                  profileModalTab === 'submissions' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400'
                }`}
              >
                Submitted Forms ({selectedUserDetail.submissions.length})
              </button>
              <button
                onClick={() => setProfileModalTab('qrs')}
                className={`pb-2 border-b-2 cursor-pointer ${
                  profileModalTab === 'qrs' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400'
                }`}
              >
                Generated QRs ({selectedUserDetail.qrs.length})
              </button>
            </div>

            {/* Modal Tab Views */}
            <div className="overflow-y-auto flex-1 pr-1 space-y-4">
              {profileModalTab === 'details' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">User ID:</span>
                    <strong className="text-white">{selectedUserDetail.user?.id}</strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">Full Name:</span>
                    <strong className="text-white">{selectedUserDetail.user?.name}</strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">Email Address:</span>
                    <strong className="text-cyan-400">{selectedUserDetail.user?.email}</strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">Contact Phone:</span>
                    <strong className="text-white">{selectedUserDetail.user?.phone || 'N/A'}</strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">Country / Location:</span>
                    <strong className="text-white">{selectedUserDetail.user?.country || selectedUserDetail.user?.location || 'Global'}</strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">System Role:</span>
                    <strong className="text-purple-300">{selectedUserDetail.user?.role}</strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">Registration Date:</span>
                    <strong className="text-slate-300">
                      {new Date(selectedUserDetail.user?.createdAt || '').toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-slate-500 block text-[10px]">Last Login Time:</span>
                    <strong className="text-slate-300">
                      {new Date(selectedUserDetail.user?.lastLoginAt || selectedUserDetail.user?.createdAt || '').toLocaleString()}
                    </strong>
                  </div>
                </div>
              )}

              {profileModalTab === 'submissions' && (
                <div className="space-y-3">
                  {selectedUserDetail.submissions.length === 0 ? (
                    <div className="p-6 bg-slate-950 rounded-xl text-center text-slate-500 text-xs">
                      No form submissions recorded for this user yet.
                    </div>
                  ) : (
                    selectedUserDetail.submissions.map((sub) => (
                      <div key={sub.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-blue-400" />
                            {sub.formType}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {new Date(sub.submittedAt).toLocaleString()}
                          </span>
                        </div>
                        <pre className="p-2.5 bg-slate-900 rounded-lg text-[11px] font-mono text-cyan-300 overflow-x-auto">
                          {JSON.stringify(sub.formData, null, 2)}
                        </pre>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileModalTab === 'qrs' && (
                <div className="space-y-3">
                  {selectedUserDetail.qrs.length === 0 ? (
                    <div className="p-6 bg-slate-950 rounded-xl text-center text-slate-500 text-xs">
                      No QR codes generated by this user yet.
                    </div>
                  ) : (
                    selectedUserDetail.qrs.map((q) => (
                      <div key={q.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <QrCode className="w-3.5 h-3.5 text-purple-400" />
                            {q.fullName || q.businessName || q.slug}
                          </span>
                          <span className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded">
                            {q.downloadCount} Downloads
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono">Slug: {q.slug}</p>
                        {q.qrContent && (
                          <pre className="p-2.5 bg-slate-900 rounded-lg text-[10px] font-mono text-slate-300 overflow-x-auto">
                            {q.qrContent}
                          </pre>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              {selectedUserDetail.user && selectedUserDetail.user.role !== 'ADMIN' && (
                <Button
                  variant={selectedUserDetail.user.isActive ? 'danger' : 'purple'}
                  size="sm"
                  onClick={() => {
                    handleToggleUserActive(selectedUserDetail.user!.id);
                    setSelectedUserId(null);
                  }}
                >
                  {selectedUserDetail.user.isActive ? 'Suspend User Account' : 'Reactivate User Account'}
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => setSelectedUserId(null)}>
                Close Telemetry View
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* FORM SUBMISSION JSON INSPECTOR MODAL */}
      {inspectSubmission && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>Form Submission Payload Inspector</span>
              </h4>
              <button
                onClick={() => setInspectSubmission(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Submitter:</span>
                <strong className="text-white">{inspectSubmission.userName} ({inspectSubmission.userEmail})</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Form Type:</span>
                <strong className="text-blue-300">{inspectSubmission.formType}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Timestamp:</span>
                <strong className="text-slate-300">{new Date(inspectSubmission.submittedAt).toLocaleString()}</strong>
              </div>
            </div>

            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-cyan-300 max-h-60 overflow-y-auto">
              {JSON.stringify(inspectSubmission.formData, null, 2)}
            </pre>

            <div className="text-right pt-2">
              <Button variant="secondary" size="sm" onClick={() => setInspectSubmission(null)}>
                Close Inspector
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      <Footer />
    </div>
  );
};
