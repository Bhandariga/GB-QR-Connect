import React from 'react';
import { motion } from 'motion/react';
import { cardHoverProps, buttonPressProps } from '../../lib/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverScale?: number;
  hoverY?: number;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className = '',
  onClick,
  hoverScale = 1.015,
  hoverY = -4,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div onClick={onClick} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      whileHover={{
        y: hoverY,
        scale: hoverScale,
        transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
      }}
      whileTap={{ scale: 0.98 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  isLoading?: boolean;
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  children,
  className = '',
  isLoading = false,
  disabled,
  ...props
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <button disabled={disabled || isLoading} className={className} {...props}>
        {children}
      </button>
    );
  }

  return (
    <motion.button
      whileHover={disabled || isLoading ? {} : { scale: 1.02 }}
      whileTap={disabled || isLoading ? {} : { scale: 0.97 }}
      disabled={disabled || isLoading}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
};
