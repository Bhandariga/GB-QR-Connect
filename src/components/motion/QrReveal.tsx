import React from 'react';
import { motion } from 'motion/react';
import { qrRevealVariants } from '../../lib/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface QrRevealProps {
  children: React.ReactNode;
  className?: string;
  isGenerating?: boolean;
}

export const QrReveal: React.FC<QrRevealProps> = ({
  children,
  className = '',
  isGenerating = false,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Scanning Line Animation Effect during or after generation */}
      {isGenerating && (
        <motion.div
          initial={{ top: '0%' }}
          animate={{ top: ['0%', '100%', '0%'] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] z-20 pointer-events-none"
        />
      )}

      <motion.div
        initial="initial"
        animate="animate"
        variants={qrRevealVariants}
      >
        {children}
      </motion.div>
    </div>
  );
};

export const LoadingSkeleton: React.FC<{
  type?: 'card' | 'table' | 'text' | 'qr';
  className?: string;
}> = ({ type = 'text', className = '' }) => {
  if (type === 'qr') {
    return (
      <div className={`w-64 h-64 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center p-6 animate-pulse relative overflow-hidden ${className}`}>
        <div className="w-48 h-48 bg-slate-800 rounded-xl mb-4"></div>
        <div className="w-32 h-3 bg-slate-800 rounded"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/20 to-transparent animate-shimmer" />
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className={`p-6 bg-slate-900/80 border border-slate-800/80 rounded-2xl animate-pulse space-y-4 ${className}`}>
        <div className="w-12 h-12 bg-slate-800 rounded-xl"></div>
        <div className="w-3/4 h-4 bg-slate-800 rounded"></div>
        <div className="w-1/2 h-3 bg-slate-800/80 rounded"></div>
      </div>
    );
  }

  return (
    <div className={`h-4 bg-slate-800/80 rounded animate-pulse ${className}`} />
  );
};
