import { useReducedMotion as useMotionReducedMotion } from 'motion/react';

export function useReducedMotion(): boolean {
  const prefersReduced = useMotionReducedMotion();
  return Boolean(prefersReduced);
}
