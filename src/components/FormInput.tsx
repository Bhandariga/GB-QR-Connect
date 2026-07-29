import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  required?: boolean;
  helperText?: string;
  icon?: React.ReactNode;
  accentColor?: 'blue' | 'purple';
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(({
  label,
  id,
  error,
  required = false,
  helperText,
  icon,
  accentColor = 'blue',
  className = '',
  type,
  ...props
}, ref) => {
  const prefersReduced = useReducedMotion();
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (props.value === '') {
      setShowPassword(false);
    }
  }, [props.value]);

  const isPasswordField = type === 'password';
  const inputType = isPasswordField ? (showPassword ? 'text' : 'password') : type;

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
          {required && <span className="text-rose-400 ml-1" title="Required">*</span>}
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
        <input
          ref={ref}
          id={id}
          type={inputType}
          className={`w-full bg-slate-900/90 text-slate-100 placeholder-slate-500 text-sm rounded-xl border transition-all duration-200 py-2.5 ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${isPasswordField ? 'pr-10' : 'pr-3.5'} focus:outline-none focus:ring-4 ${
            error
              ? 'border-rose-500/80 ring-2 ring-rose-500/20 text-rose-100'
              : `border-slate-800 ${focusBorder}`
          } ${className}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
          {...props}
        />
        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 focus:outline-none cursor-pointer transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <Eye className="w-4 h-4 text-cyan-400" />
            ) : (
              <EyeOff className="w-4 h-4 text-slate-400" />
            )}
          </button>
        )}
      </div>

      <AnimatePresence>
        {error ? (
          <motion.p
            key="error"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            id={`${id}-error`}
            className="flex items-center gap-1.5 text-xs text-rose-400 mt-1 font-medium"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </motion.p>
        ) : helperText ? (
          <p id={`${id}-helper`} className="text-xs text-slate-400 mt-1">
            {helperText}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

FormInput.displayName = 'FormInput';
