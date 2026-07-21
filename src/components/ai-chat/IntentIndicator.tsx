import React from 'react';
import { Sparkles, Globe } from 'lucide-react';

interface IntentIndicatorProps {
  intent?: string;
  language?: string;
}

export const IntentIndicator: React.FC<IntentIndicatorProps> = ({ intent, language }) => {
  if (!intent && !language) return null;

  const langLabel =
    language === 'ne'
      ? 'Nepali'
      : language === 'romanized-ne'
      ? 'Romanized Nepali'
      : language === 'mixed'
      ? 'Mixed Language'
      : 'English';

  return (
    <div className="flex items-center gap-2 mb-1.5 text-[10px] text-slate-400 font-mono">
      <span className="flex items-center gap-1 text-purple-400">
        <Sparkles className="w-3 h-3" />
        <span>NLU AI Engine</span>
      </span>
      <span>•</span>
      <span className="flex items-center gap-1 text-slate-400">
        <Globe className="w-3 h-3 text-cyan-400" />
        <span>{langLabel}</span>
      </span>
    </div>
  );
};
