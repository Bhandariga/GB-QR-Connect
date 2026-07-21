import { Variants, Transition } from 'motion/react';

// Durations in seconds
export const MOTION_DURATIONS = {
  micro: 0.15,
  fast: 0.2,
  normal: 0.35,
  slow: 0.5,
  page: 0.4,
};

// Easing curves typed as tuple
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const MOTION_EASE = {
  out: EASE_OUT,
  inOut: EASE_IN_OUT,
  spring: { type: 'spring', stiffness: 380, damping: 28 },
  gentleSpring: { type: 'spring', stiffness: 220, damping: 22 },
};

// Page Transition Variants
export const pageTransitionVariants: Variants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.page,
      ease: EASE_OUT,
      when: 'beforeChildren',
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: EASE_IN_OUT,
    },
  },
};

// Fade In
export const fadeInVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: MOTION_DURATIONS.normal, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: MOTION_DURATIONS.fast } },
};

// Slide Up
export const slideUpVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: MOTION_DURATIONS.normal, ease: EASE_OUT } },
  exit: { opacity: 0, y: -10, transition: { duration: MOTION_DURATIONS.fast } },
};

// Slide In (Left or Right)
export const slideInLeftVariants: Variants = {
  initial: { opacity: 0, x: -24 },
  animate: { opacity: 1, x: 0, transition: { duration: MOTION_DURATIONS.normal, ease: EASE_OUT } },
  exit: { opacity: 0, x: -12, transition: { duration: MOTION_DURATIONS.fast } },
};

export const slideInRightVariants: Variants = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0, transition: { duration: MOTION_DURATIONS.normal, ease: EASE_OUT } },
  exit: { opacity: 0, x: 12, transition: { duration: MOTION_DURATIONS.fast } },
};

// Scale In
export const scaleInVariants: Variants = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1, transition: { duration: MOTION_DURATIONS.normal, ease: EASE_OUT } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: MOTION_DURATIONS.fast } },
};

// Stagger Container
export const staggerContainerVariants = (staggerDelay = 0.08, delayChildren = 0.05): Variants => ({
  initial: {},
  animate: {
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: delayChildren,
    },
  },
});

// Stagger Child Item
export const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATIONS.normal, ease: EASE_OUT },
  },
};

// Card Hover Effects
export const cardHoverProps = {
  whileHover: {
    y: -5,
    scale: 1.015,
    transition: { duration: MOTION_DURATIONS.fast, ease: EASE_OUT },
  },
  whileTap: {
    scale: 0.985,
    transition: { duration: MOTION_DURATIONS.micro },
  },
};

// Button Micro-Interactions
export const buttonPressProps = {
  whileHover: {
    scale: 1.02,
    transition: { duration: MOTION_DURATIONS.micro, ease: [0.22, 1, 0.36, 1] },
  },
  whileTap: {
    scale: 0.96,
    transition: { duration: MOTION_DURATIONS.micro },
  },
};

// Modal Scale & Fade
export const modalVariants: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: EASE_OUT } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.18, ease: EASE_IN_OUT } },
};

export const backdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

// QR Reveal Effect
export const qrRevealVariants: Variants = {
  initial: { opacity: 0, scale: 0.88 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 220, damping: 22 } as Transition,
  },
};
