import { motion } from 'framer-motion';
import { CircleAlert, CircleCheck, Sparkles } from 'lucide-react';
import { EASE } from '../lib/motion';

const STYLES = {
  error: {
    wrapper: 'border-red-200 bg-red-50 text-red-700',
    Icon: CircleAlert,
  },
  success: {
    wrapper: 'border-sage/25 bg-sage-soft text-sage',
    Icon: CircleCheck,
  },
  info: {
    wrapper: 'border-amber-200 bg-crust-soft text-crust-dark',
    Icon: Sparkles,
  },
};

export default function Alert({ type = 'error', children, className = '' }) {
  const { wrapper, Icon } = STYLES[type] || STYLES.error;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: EASE }}
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed ${wrapper} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </motion.div>
  );
}
