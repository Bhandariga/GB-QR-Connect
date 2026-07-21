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
  if (!questions || questions.length === 0) return null;

  return (
    <div className="p-3 border-t border-slate-800/80 bg-slate-950/60">
      <div className="flex items-center gap-1.5 mb-2 text-[10px] text-purple-400 font-mono tracking-wider font-semibold uppercase">
        <Sparkles className="w-3 h-3 text-purple-400" />
        <span>Suggested Questions</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, idx) => (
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
