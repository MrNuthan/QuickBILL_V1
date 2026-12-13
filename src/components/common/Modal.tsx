import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { QB_EASE } from './MotionPrimitives';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const sizeMap = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.17 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0C0B0E]/65 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.19, ease: QB_EASE }}
            className={`w-full ${sizeMap[size]} max-h-[92dvh] sm:max-h-[88vh] flex flex-col bg-white dark:bg-[#16151B] border border-[#E3DFD8] dark:border-[#2E2A36] rounded-t-xl sm:rounded-lg shadow-2xl overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#EFECE7] dark:border-[#26232D] shrink-0">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-[#19171D] dark:text-[#F4F2F0] font-display truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-[11px] sm:text-xs text-[#665F68] dark:text-[#9E97A1] mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 -mr-1 rounded-md text-[#665F68] dark:text-[#9E97A1] hover:bg-[#F2EFEA] dark:hover:bg-[#25222C] hover:text-[#19171D] dark:hover:text-white transition-colors shrink-0"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">{children}</div>

            {footer && (
              <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-[#EFECE7] dark:border-[#26232D] bg-[#FAF8F5] dark:bg-[#121116] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    size="sm"
    footer={
      <>
        <button
          type="button"
          onClick={onClose}
          className="qb-press px-4 py-2 text-xs font-medium rounded-md border border-[#E0DBD2] dark:border-[#322E39] bg-white dark:bg-[#1C1A22] text-[#353038] dark:text-[#DBD6DE] hover:bg-[#F2EFEA] dark:hover:bg-[#25222C] transition-colors whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`qb-press px-4 py-2 text-xs font-semibold rounded-md text-white transition-colors whitespace-nowrap ${
            destructive
              ? 'bg-[#C94B4B] hover:bg-[#B23B3B]'
              : 'bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500'
          }`}
        >
          {confirmLabel}
        </button>
      </>
    }
  >
    <p className="text-xs sm:text-sm text-[#4F4952] dark:text-[#C5BFC8] leading-relaxed">
      {message}
    </p>
  </Modal>
);
