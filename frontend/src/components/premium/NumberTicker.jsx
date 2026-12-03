// Adapted from Magic UI Number Ticker (MIT), revision 2ef6969696aa8ddea19dbaf9a77536285e318694.
// Uses the installed Framer Motion runtime rather than adding a second motion package.
import { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { useStore } from '../../lib/store';
import { cn } from '../../lib/utils';

export function NumberTicker({ value, suffix = '', className, ...props }) {
  const ref = useRef(null);
  const number = Number(value);
  const valid = Number.isFinite(number);
  const target = valid ? number : 0;
  const { motion: preference } = useStore();
  const reduced = useReducedMotion();
  const enabled = preference !== 'off' && !reduced;
  const visible = useInView(ref, { once: true });
  const motionValue = useMotionValue(target);
  const springValue = useSpring(motionValue, { damping: 36, stiffness: 160 });
  const started = useRef(false);
  const format = n => Math.round(n).toLocaleString('en-US') + suffix;
  useEffect(() => {
    if (!enabled || !visible || !valid) {
      springValue.jump(target);
      motionValue.set(target);
      return;
    }
    if (!started.current) {
      started.current = true;
      // A restrained reveal; always start close to the true value.
      const start = Math.max(0, target - Math.min(20, target));
      motionValue.jump(start);
      springValue.jump(start);
    }
    motionValue.set(target);
  }, [enabled, visible, valid, target, springValue, motionValue]);
  useEffect(() => {
    if (ref.current) ref.current.textContent = Math.round(target).toLocaleString('en-US') + suffix;
    return springValue.on('change', latest => {
      if (enabled && valid && ref.current) ref.current.textContent = Math.round(latest).toLocaleString('en-US') + suffix;
    });
  }, [springValue, enabled, valid, suffix, target]);
  return <span className={cn('premium-number tabular-nums', className)} aria-label={valid ? format(target) : String(value)} {...props}>
    <span ref={ref} aria-hidden="true">{valid ? format(target) : String(value)}</span>
  </span>;
}
