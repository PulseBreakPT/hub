// Adapted from React Bits BlurText (DavidHDev/react-bits), source revision
// 5427a690fb5f489113f83cbfbde0f29e7f345e0c. See third-party licenses.
// Focus effect, word segmentation and stagger adapted to existing Framer Motion.
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../../lib/store';

const ease = [0.33, 1, 0.68, 1];

export default function BlurText({ text }) {
  const { motion: preference } = useStore();
  const reduced = useReducedMotion();
  if (preference === 'off' || reduced) return text;
  const words = String(text).split(/(\s+)/);
  return <span aria-label={text} className="premium-blur-text">{words.map((word, i) =>
    /^\s+$/.test(word) ? word : <motion.span key={i} aria-hidden="true"
      className="premium-blur-word"
      initial={{ filter: 'blur(3px)', opacity: .78, y: 5 }}
      animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
      transition={{ duration: .32, delay: Math.min(i * .025, .14), ease }}>{word}</motion.span>
  )}</span>;
}
