import React from 'react';
import { Sparkles } from 'lucide-react';

interface AiSuggestedQuestionsProps {
  questions: string[];
  onSelectQuestion: (q: string) => void;
}

export const AiSuggestedQuestions: React.FC<AiSuggestedQuestionsProps> = ({
  questions,
  onSelectQuestion,
}) => {
  const devCommands = [
    { label: '/explain', prompt: '/explain system architecture' },
    { label: '/security-check', prompt: '/security-check' },
    { label: '/review', prompt: '/review codebase' },
  ];

  if ((!questions || questions.length === 0) && devCommands.length === 0) return null;

  return (
    <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-purple-400 font-mono tracking-wider font-semibold uppercase">
          <Sparkles className="w-3 h-3 text-purple-400" />
          <span>Suggested Questions & Developer Tools</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {devCommands.map((cmd, idx) => (
          <button
            key={`cmd-${idx}`}
            onClick={() => onSelectQuestion(cmd.prompt)}
            className="text-left text-[11px] font-mono bg-purple-950/40 hover:bg-purple-900/50 text-purple-300 hover:text-purple-200 px-2.5 py-1 rounded-lg border border-purple-800/40 transition-colors cursor-pointer"
          >
            {cmd.label}
          </button>
        ))}

        {questions?.map((q, idx) => (
          <button
            key={idx}
            onClick={() => onSelectQuestion(q)}
            className="text-left text-[11px] bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-800 transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
};
