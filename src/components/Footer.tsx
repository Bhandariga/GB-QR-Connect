import React from 'react';
import { motion } from 'motion/react';
import { navigate } from '../router';
import { QrCode, ShieldCheck, Smartphone, Lock, Globe } from 'lucide-react';
import { ScrollReveal } from './motion/FadeIn';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 py-12 lg:py-16 mt-20 relative overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[200px] bg-blue-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 pb-12 border-b border-slate-800/80">
            {/* Col 1: Brand */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-purple-600 p-0.5">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                    <QrCode className="w-4 h-4 text-cyan-400" />
                  </div>
                </div>
                <span className="text-lg font-bold text-white tracking-tight">GB QR Connect</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generate scannable, high-resolution Personal and Business QR profiles compatible with all iPhone and Android camera applications.
              </p>
              <div className="flex items-center gap-2 pt-2 text-[11px] text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Client-Side Private Processing</span>
              </div>
            </div>

            {/* Col 2: Quick Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono">
                Generators
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => navigate('/personal')}
                    className="hover:text-cyan-400 transition-colors cursor-pointer"
                  >
                    Personal QR Code
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/business')}
                    className="hover:text-purple-400 transition-colors cursor-pointer"
                  >
                    Business QR Code
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/#features')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Feature Overview
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/#how-it-works')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    How It Works
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Platform Architecture */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono">
                Platform & Security
              </h4>
              <ul className="space-y-2 text-xs">
                <li className="flex items-center gap-1.5 text-slate-400">
                  <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                  <span>iPhone & Android Native vCard</span>
                </li>
                <li className="flex items-center gap-1.5 text-slate-400">
                  <Lock className="w-3.5 h-3.5 text-purple-400" />
                  <span>Argon2 Password Hashing Ready</span>
                </li>
                <li className="flex items-center gap-1.5 text-slate-400">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Prisma ORM & PostgreSQL Ready</span>
                </li>
              </ul>
            </div>

            {/* Col 4: Account & Admin */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono">
                Portal Access
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => navigate('/login')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    User Portal Login
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/register')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Create Account
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    User Dashboard
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/admin')}
                    className="hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span>Admin Portal</span>
                    <span className="text-[10px] px-1 py-0.2 rounded bg-amber-500/10 text-amber-400 font-mono">
                      SECURE
                    </span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </ScrollReveal>

        {/* Bottom copyright & attribution */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© {new Date().getFullYear()} GB QR Connect Platform. All rights reserved.</p>
            <span className="hidden sm:inline text-slate-700">•</span>
            <motion.p
              whileHover={{ scale: 1.03 }}
              className="text-slate-300 font-medium flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 px-3 py-1 rounded-full shadow-inner hover:border-cyan-500/40 transition-colors"
            >
              <span>Designed and Developed by</span>
              <span className="text-cyan-400 font-semibold hover:underline">Ganesh Bhandari</span>
            </motion.p>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                alert('Privacy Policy: All QR generation processes occur securely in your browser session.');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                alert('Terms of Service: QR Connect provides scannable vCard 3.0 QR code profiles.');
              }}
              className="hover:text-slate-300 transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
