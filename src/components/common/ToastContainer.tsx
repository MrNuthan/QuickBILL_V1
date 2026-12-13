import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { QB_EASE } from './MotionPrimitives';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: QB_EASE }}
            className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-lg bg-[#151319] dark:bg-[#221F2A] text-white border border-white/[0.11] shadow-2xl text-sm"
          >
            {toast.type === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[#34B57E] shrink-0 mt-0.5" />
            )}
            {toast.type === 'error' && (
              <AlertCircle className="w-4 h-4 text-[#EA6D6D] shrink-0 mt-0.5" />
            )}
            {toast.type === 'info' && (
              <Info className="w-4 h-4 text-[#D5B36A] shrink-0 mt-0.5" />
            )}
            <span className="flex-1 text-xs font-medium tracking-[-0.005em] leading-relaxed text-[#F4F2F0]">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-white/50 hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="qb-surface flex flex-col items-center justify-center text-center py-12 px-6">
    <div className="w-10 h-10 rounded-lg bg-[#F7F5F1] dark:bg-[#222029] border border-[#E7E3DC] dark:border-[#2E2A36] text-[#6E6770] dark:text-[#A49EA7] flex items-center justify-center mb-3">
      <Inbox className="w-4 h-4" />
    </div>
    <h4 className="text-sm font-semibold text-[#19171D] dark:text-[#F4F2F0] font-display">
      {title}
    </h4>
    <p className="text-xs text-[#665F68] dark:text-[#9E97A1] mt-1 max-w-sm leading-relaxed">
      {description}
    </p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="qb-press mt-4 px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
