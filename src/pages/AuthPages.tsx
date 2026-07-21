import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/Button';
import { AlertMessage } from '../components/AlertMessage';
import { navigate, useCurrentRoute } from '../router';
import {
  Lock,
  Mail,
  User,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  CheckCircle,
  Key
} from 'lucide-react';
import {
  authenticateAdmin,
  changeAdminPassword,
  getCurrentSession,
  initializeAdminSeed,
  setCurrentUser,
} from '../lib/auth';
import { recordAuditLog } from '../lib/admin-auth';
import { toast } from '../lib/toast';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const AuthPage: React.FC = () => {
  const currentPath = useCurrentRoute();
  const isRegister = currentPath === '/register';
  const prefersReduced = useReducedMotion();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{
    type: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    message: string;
  } | null>(null);

  // First Login Password Change state for initial Admin
  const [mustChangePassState, setMustChangePassState] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    initializeAdminSeed();
    const session = getCurrentSession();
    if (session.isAuthenticated && session.user?.mustChangePassword && session.isAdmin) {
      setMustChangePassState(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    setLoading(true);

    try {
      if (isRegister) {
        // Registration Flow
        const newUser = {
          id: `usr_${Date.now()}`,
          name: name.trim() || 'New User',
          email: email.trim().toLowerCase(),
          role: 'USER' as const,
          isActive: true,
          createdAt: new Date().toISOString(),
        };

        setCurrentUser(newUser);
        toast.success('Account registered successfully!', 'Welcome');
        setAlert({
          type: 'success',
          title: 'Account Created',
          message: 'Welcome to GB QR Connect! Redirecting to your User Dashboard...',
        });

        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        // Login Flow
        const isPotentialAdmin =
          email.trim().toLowerCase() === 'admin@12' ||
          email.trim().toLowerCase().includes('admin');

        if (isPotentialAdmin) {
          const result = await authenticateAdmin(email, password);

          if (!result.success) {
            toast.error(result.error || 'Invalid administrator credentials.');
            setAlert({
              type: 'error',
              title: 'Authentication Failed',
              message: result.error || 'Invalid credentials provided.',
            });
            recordAuditLog('ADMIN_LOGIN_FAILED', 'AUTH_PORTAL', 'BLOCKED');
            setLoading(false);
            return;
          }

          recordAuditLog('ADMIN_LOGIN_SUCCESS', 'AUTH_PORTAL', 'SUCCESS');

          if (result.user?.mustChangePassword) {
            setMustChangePassState(true);
            toast.warning('Please set a new password before proceeding.');
            setAlert({
              type: 'warning',
              title: 'Mandatory First-Login Password Change',
              message:
                'You have logged in with temporary initial setup credentials. Please set a new strong password immediately.',
            });
            setLoading(false);
            return;
          }

          toast.success('Administrator session authorized.', 'Admin Portal');
          setAlert({
            type: 'success',
            title: 'Admin Session Authenticated',
            message: 'Redirecting to GB QR Connect System Administration Portal...',
          });

          setTimeout(() => {
            navigate('/admin');
          }, 800);
        } else {
          // Normal User Login
          const normalUser = {
            id: `usr_${Date.now()}`,
            name: email.split('@')[0] || 'User',
            email: email.trim(),
            role: 'USER' as const,
            isActive: true,
            createdAt: new Date().toISOString(),
          };

          setCurrentUser(normalUser);
          toast.success('Logged in successfully!', 'User Session');
          setAlert({
            type: 'success',
            title: 'Login Successful',
            message: 'Welcome back! Redirecting to your dashboard...',
          });

          setTimeout(() => {
            navigate('/dashboard');
          }, 800);
        }
      }
    } catch {
      toast.error('Authentication process failed. Please retry.');
      setAlert({
        type: 'error',
        message: 'An unexpected authentication error occurred. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long.');
      setAlert({
        type: 'error',
        title: 'Weak Password',
        message: 'New password must be at least 8 characters long.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      setAlert({
        type: 'error',
        title: 'Password Mismatch',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    if (newPassword === 'Ganesh#21') {
      toast.error('Cannot reuse initial temporary password.');
      setAlert({
        type: 'error',
        title: 'Invalid Password Choice',
        message: 'You cannot reuse the initial temporary setup password.',
      });
      return;
    }

    setLoading(true);
    const success = await changeAdminPassword(newPassword);

    if (success) {
      recordAuditLog('ADMIN_PASSWORD_CHANGED_FIRST_LOGIN', 'AUTH_PORTAL', 'SUCCESS');
      setMustChangePassState(false);
      toast.success('Administrator password updated successfully!');
      setAlert({
        type: 'success',
        title: 'Password Updated Successfully',
        message:
          'Your initial administrator password has been updated. Redirecting to Admin Portal...',
      });

      setTimeout(() => {
        navigate('/admin');
      }, 1000);
    } else {
      toast.error('Failed to update administrator password.');
      setAlert({
        type: 'error',
        message: 'Failed to update administrator password. Please try again.',
      });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-4">
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl shadow-2xl space-y-6"
        >
          {mustChangePassState ? (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                  <KeyRound className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Change Temporary Password
                </h1>
                <p className="text-xs text-amber-300/90 bg-amber-950/50 border border-amber-800/40 p-2.5 rounded-xl">
                  First Login Security Requirement: You must replace the temporary administrator password before accessing the system.
                </p>
              </div>

              {alert && (
                <AlertMessage
                  type={alert.type}
                  title={alert.title}
                  message={alert.message}
                  onClose={() => setAlert(null)}
                />
              )}

              <form onSubmit={handlePasswordChangeSubmit} className="space-y-4">
                <FormInput
                  id="newPassword"
                  type="password"
                  label="New Administrator Password"
                  placeholder="Min 8 characters (letters, numbers, symbols)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  icon={<Key className="w-4 h-4 text-cyan-400" />}
                  required
                />

                <FormInput
                  id="confirmPassword"
                  type="password"
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<CheckCircle className="w-4 h-4 text-emerald-400" />}
                  required
                />

                <Button
                  variant="purple"
                  size="md"
                  className="w-full"
                  disabled={loading}
                  icon={<ShieldCheck className="w-4 h-4" />}
                >
                  {loading ? 'Updating Password...' : 'Update Password & Continue'}
                </Button>
              </form>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={isRegister ? 'register' : 'login'}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: isRegister ? 15 : -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: isRegister ? -15 : 15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto shadow-inner">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-bold text-white tracking-tight">
                    {isRegister ? 'Create your Account' : 'Welcome back to GB QR Connect'}
                  </h1>
                  <p className="text-xs text-slate-400">
                    {isRegister
                      ? 'Sign up to store, edit, and track scan analytics for your QR codes.'
                      : 'Log in to manage your saved Personal and Business QR profiles.'}
                  </p>
                </div>

                {alert && (
                  <AlertMessage
                    type={alert.type}
                    title={alert.title}
                    message={alert.message}
                    onClose={() => setAlert(null)}
                  />
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {isRegister && (
                    <FormInput
                      id="name"
                      label="Full Name"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      icon={<User className="w-4 h-4 text-slate-400" />}
                      required
                    />
                  )}

                  <FormInput
                    id="email"
                    type="text"
                    label={isRegister ? 'Email Address' : 'Email or Admin Handle'}
                    placeholder={isRegister ? 'user@example.com' : 'admin@12 or user@example.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    icon={<Mail className="w-4 h-4 text-slate-400" />}
                    required
                  />

                  <FormInput
                    id="password"
                    type="password"
                    label="Password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={<Lock className="w-4 h-4 text-slate-400" />}
                    required
                  />

                  <Button
                    variant="blue"
                    size="md"
                    className="w-full"
                    disabled={loading}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    {loading ? 'Authenticating...' : isRegister ? 'Sign Up' : 'Sign In'}
                  </Button>
                </form>

                <div className="pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400">
                  {isRegister ? (
                    <p>
                      Already have an account?{' '}
                      <button
                        onClick={() => {
                          setAlert(null);
                          navigate('/login');
                        }}
                        className="text-cyan-400 hover:underline font-semibold cursor-pointer"
                      >
                        Log in
                      </button>
                    </p>
                  ) : (
                    <p>
                      Don't have an account yet?{' '}
                      <button
                        onClick={() => {
                          setAlert(null);
                          navigate('/register');
                        }}
                        className="text-cyan-400 hover:underline font-semibold cursor-pointer"
                      >
                        Create one now
                      </button>
                    </p>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};
