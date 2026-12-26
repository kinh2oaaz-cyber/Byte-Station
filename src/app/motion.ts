import type { Transition, Variants } from 'motion/react';

export const easeOut = [0.22, 1, 0.36, 1] as const;
export const easeSoft = [0.25, 0.1, 0.25, 1] as const;

export const durations = {
  fast: 0.16,
  base: 0.24,
  slow: 0.36,
};

export const springs = {
  soft: { type: 'spring', stiffness: 260, damping: 28, mass: 0.8 } as Transition,
  gentle: { type: 'spring', stiffness: 200, damping: 24, mass: 0.9 } as Transition,
  snappy: { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 } as Transition,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: durations.base, ease: easeOut } },
  exit: { opacity: 0, y: 6, transition: { duration: durations.fast, ease: easeSoft } },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: durations.base, ease: easeOut } },
  exit: { opacity: 0, transition: { duration: durations.fast, ease: easeSoft } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.98, y: 8 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: durations.base, ease: easeOut } },
  exit: { opacity: 0, scale: 0.98, y: 6, transition: { duration: durations.fast, ease: easeSoft } },
};

export const stagger = (delay = 0.04): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren: 0.02 } },
});

export const hoverLift = {
  whileHover: { y: -2, transition: { duration: durations.fast, ease: easeOut } },
  whileTap: { scale: 0.985, transition: { duration: 0.1 } },
};

export const pressable = {
  whileTap: { scale: 0.985 },
  transition: { duration: 0.1 },
};
