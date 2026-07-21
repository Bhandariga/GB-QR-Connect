import React from 'react';
import { Button } from './Button';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { navigate } from '../router';
import { AnimatedCard } from './motion/AnimatedCard';

interface QrTypeCardProps {
  type: 'PERSONAL' | 'BUSINESS';
  title: string;
  description: string;
  targetAudience: string[];
  features: string[];
  route: string;
}

export const QrTypeCard: React.FC<QrTypeCardProps> = ({
  type,
  title,
  description,
  targetAudience,
  features,
  route,
}) => {
  const isPersonal = type === 'PERSONAL';

  const accentBorder = isPersonal
    ? 'hover:border-blue-500/50 hover:shadow-blue-500/10'
    : 'hover:border-purple-500/50 hover:shadow-purple-500/10';

  const badgeBg = isPersonal
    ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
    : 'bg-purple-500/10 text-purple-400 border-purple-500/30';

  const glowColor = isPersonal
    ? 'from-blue-600/10 to-transparent'
    : 'from-purple-600/10 to-transparent';

  return (
    <AnimatedCard
      className={`relative bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300 shadow-xl ${accentBorder} group overflow-hidden h-full cursor-pointer`}
    >
      {/* Glow Effect */}
      <div
        className={`absolute -top-20 -right-20 w-60 h-60 bg-gradient-to-br ${glowColor} rounded-full blur-3xl group-hover:opacity-100 opacity-50 transition-opacity pointer-events-none`}
      />

      <div className="space-y-6 relative z-10">
        <div className="flex items-center justify-between">
          <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${badgeBg}`}>
            {isPersonal ? 'Personal Profile' : 'Business Profile'}
          </span>
          <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest">
            vCard 3.0
          </span>
        </div>

        <div>
          <h3 className="text-2xl font-bold text-white tracking-tight">{title}</h3>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">{description}</p>
        </div>

        {/* Suitable For Tags */}
        <div className="space-y-2 pt-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
            Best Suitable For:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {targetAudience.map((audience) => (
              <span
                key={audience}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/60 font-medium"
              >
                {audience}
              </span>
            ))}
          </div>
        </div>

        {/* Feature List */}
        <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
          {features.map((feat) => (
            <div key={feat} className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${isPersonal ? 'text-blue-400' : 'text-purple-400'}`}
              />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Button */}
      <div className="pt-8 relative z-10">
        <Button
          variant={isPersonal ? 'blue' : 'purple'}
          size="lg"
          onClick={() => navigate(route)}
          icon={<ArrowRight className="w-4 h-4" />}
          className="w-full"
        >
          Create {isPersonal ? 'Personal' : 'Business'} QR
        </Button>
      </div>
    </AnimatedCard>
  );
};
