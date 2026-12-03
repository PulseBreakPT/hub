// Adapted from Spectrum UI AutosizeTextarea, Apache-2.0, revision
// acdc998c64829f8ae037be48e3c273ccc8d71f60. Modified to compose Hub's shadcn Textarea.
import { useLayoutEffect, useRef } from 'react';
import { Textarea } from '../ui/textarea';

export function AutosizeTextarea({ value, minHeight = 120, maxHeight = 360, style, ...props }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const field = ref.current;
    if (!field) return;
    const resize = () => {
      field.style.height = minHeight + 'px';
      const border = field.offsetHeight - field.clientHeight;
      const desired = field.scrollHeight + border;
      field.style.height = Math.min(maxHeight, Math.max(minHeight, desired)) + 'px';
      field.style.overflowY = desired > maxHeight ? 'auto' : 'hidden';
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [value, minHeight, maxHeight]);
  return <Textarea {...props} ref={ref} value={value}
    style={{ ...style, minHeight, maxHeight, resize: 'none' }} />;
}
