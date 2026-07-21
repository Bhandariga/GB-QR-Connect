import React from 'react';
import { Button } from './Button';
import { ArrowLeft } from 'lucide-react';
import { navigate } from '../router';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  badge: string;
  accentColor?: 'blue' | 'purple';
  showBackButton?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badge,
  accentColor = 'blue',
  showBackButton = true,
}) => {
  const badgeClass =
    accentColor === 'purple'
      ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
      : 'bg-blue-500/10 text-blue-300 border-blue-500/30';

  const glowClass =
    accentColor === 'purple'
      ? 'from-purple-600/20 via-indigo-600/10 to-transparent'
      : 'from-blue-600/20 via-cyan-600/10 to-transparent';

  return (
    <div className="relative pt-6 pb-8 border-b border-slate-800/80 mb-8 overflow-hidden">
      {/* Subtle Glow */}
      <div
        className={`absolute -top-12 left-1/2 -translate-x-1/2 w-[600px] h-[150px] bg-gradient-to-r ${glowClass} blur-[80px] pointer-events-none`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {showBackButton && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/')}
                  icon={<ArrowLeft className="w-4 h-4" />}
                  className="text-slate-400 hover:text-white -ml-2"
                >
                  Home
                </Button>
              )}
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${badgeClass}`}>
                {badge}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
