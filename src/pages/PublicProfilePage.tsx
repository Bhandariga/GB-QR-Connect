import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/Button';
import { User, Building2, Phone, Mail, Globe, MapPin, Download, Share2, ShieldCheck } from 'lucide-react';

export const PublicProfilePage: React.FC<{ slug?: string }> = ({ slug = 'sample-profile' }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 px-4 max-w-2xl mx-auto w-full">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 p-1 mx-auto shadow-xl">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-cyan-400">
              <User className="w-10 h-10" />
            </div>
          </div>

          <div>
            <span className="px-3 py-1 text-xs font-mono rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Public Profile • /q/{slug}
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight mt-3">Public QR Profile Page</h1>
            <p className="text-xs text-slate-400 mt-1">
              Dynamic QR code profile rendering engine (Phase 3 architecture). Allows updating details without reprinting QR.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 space-y-3 text-left text-sm text-slate-300">
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">Verified Contact Profile</p>
                <p className="text-[11px] text-slate-400">Scanned and verified via GB QR Connect Platform.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
