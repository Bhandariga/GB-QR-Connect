import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast, ToastItem } from '../../lib/toast';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, Loader2, X } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const MotionToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    return toast.subscribe((updatedToasts) => {
      setToasts(updatedToasts);
    });
  }, []);

  const getIcon = (type: ToastItem['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'loading':
        return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-cyan-400 shrink-0" />;
    }
  };

  const getBorderColor = (type: ToastItem['type']) => {
    switch (type) {
      case 'success':
        return 'border-emerald-500/40 bg-emerald-950/80 text-emerald-200';
      case 'error':
        return 'border-red-500/40 bg-red-950/80 text-red-200';
      case 'warning':
        return 'border-amber-500/40 bg-amber-950/80 text-amber-200';
      case 'loading':
        return 'border-cyan-500/40 bg-slate-900/90 text-cyan-200';
      default:
        return 'border-purple-500/40 bg-slate-900/90 text-slate-200';
    }
  };

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-[90vw] pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout={!prefersReduced}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.92 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.92 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-start justify-between gap-3 ${getBorderColor(
              t.type
            )}`}
          >
            <div className="flex items-start gap-2.5 pt-0.5">
              {getIcon(t.type)}
              <div>
                {t.title && <h5 className="text-xs font-bold leading-none mb-1">{t.title}</h5>}
                <p className="text-xs leading-tight font-medium">{t.message}</p>
              </div>
            </div>

            <button
              onClick={() => toast.dismiss(t.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
