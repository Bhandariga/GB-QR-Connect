import React from 'react';
import { motion } from 'motion/react';
import { fadeInVariants, slideUpVariants } from '../../lib/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AnimationProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

export const FadeIn: React.FC<AnimationProps> = ({ children, delay = 0, duration, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={fadeInVariants}
      transition={{ delay, duration }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const SlideUp: React.FC<AnimationProps> = ({ children, delay = 0, duration, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={slideUpVariants}
      transition={{ delay, duration }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const ScrollReveal: React.FC<AnimationProps> = ({ children, delay = 0, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
