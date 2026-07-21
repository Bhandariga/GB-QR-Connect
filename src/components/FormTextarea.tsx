import React from 'react';
import { AlertCircle } from 'lucide-react';

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  id: string;
  error?: string;
  required?: boolean;
  helperText?: string;
  accentColor?: 'blue' | 'purple';
  maxLength?: number;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  id,
  error,
  required = false,
  helperText,
  accentColor = 'blue',
  maxLength = 500,
  value,
  className = '',
  ...props
}) => {
  const focusBorder =
    accentColor === 'purple'
      ? 'focus:border-purple-500 focus:ring-purple-500/20'
      : 'focus:border-blue-500 focus:ring-blue-500/20';

  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-200"
        >
          {label}
          {required && <span className="text-rose-400 ml-1">*</span>}
        </label>
        <span className="text-xs font-mono text-slate-400">
          {currentLength}/{maxLength}
        </span>
      </div>

      <textarea
        id={id}
        maxLength={maxLength}
        rows={3}
        value={value}
        className={`w-full bg-slate-900/90 text-slate-100 placeholder-slate-500 text-sm rounded-xl border transition-colors duration-200 p-3 focus:outline-none focus:ring-4 ${
          error
            ? 'border-rose-500/80 ring-2 ring-rose-500/20 text-rose-100'
            : `border-slate-800 ${focusBorder}`
        } ${className}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
        {...props}
      />

      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-center gap-1.5 text-xs text-rose-400 mt-1 font-medium animate-fadeIn"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-xs text-slate-400 mt-1">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
