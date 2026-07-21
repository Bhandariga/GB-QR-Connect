import React from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  options: Option[];
  error?: string;
  required?: boolean;
  helperText?: string;
  icon?: React.ReactNode;
  accentColor?: 'blue' | 'purple';
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  id,
  options,
  error,
  required = false,
  helperText,
  icon,
  accentColor = 'purple',
  className = '',
  ...props
}) => {
  const focusBorder =
    accentColor === 'purple'
      ? 'focus:border-purple-500 focus:ring-purple-500/20'
      : 'focus:border-blue-500 focus:ring-blue-500/20';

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
        {required && (
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
            Required
          </span>
        )}
      </div>

      <div className="relative rounded-xl shadow-sm">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}

        <select
          id={id}
          className={`w-full appearance-none bg-slate-900/90 text-slate-100 text-sm rounded-xl border transition-colors duration-200 py-2.5 ${
            icon ? 'pl-10' : 'pl-3.5'
          } pr-10 focus:outline-none focus:ring-4 cursor-pointer ${
            error
              ? 'border-rose-500/80 ring-2 ring-rose-500/20 text-rose-100'
              : `border-slate-800 ${focusBorder}`
          } ${className}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
          {...props}
        >
          <option value="" disabled className="bg-slate-900 text-slate-500">
            Select a category...
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
              {opt.label}
            </option>
          ))}
        </select>

        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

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
