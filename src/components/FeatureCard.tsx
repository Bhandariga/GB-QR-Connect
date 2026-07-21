import React from 'react';
import { AnimatedCard } from './motion/AnimatedCard';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  badge,
}) => {
  return (
    <AnimatedCard className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 transition-colors duration-300 hover:border-slate-700/90 hover:bg-slate-900/90 shadow-lg group flex flex-col justify-between h-full cursor-pointer">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:bg-slate-800 transition-transform duration-200">
            {icon}
          </div>
          {badge && (
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {badge}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-white tracking-tight mb-2 group-hover:text-cyan-300 transition-colors">{title}</h3>
        <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
      </div>
    </AnimatedCard>
  );
};
