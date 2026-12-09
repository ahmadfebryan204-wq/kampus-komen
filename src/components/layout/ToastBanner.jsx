import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';

const TONE_STYLES = {
  success: {
    bg: 'bg-emerald-300',
    icon: CheckCircle2,
  },
  info: {
    bg: 'bg-sky-200',
    icon: Info,
  },
  warning: {
    bg: 'bg-amber-300',
    icon: AlertTriangle,
  },
};

export default function ToastBanner() {
  const toast = useCampusStore((s) => s.toast);
  const clearToast = useCampusStore((s) => s.clearToast);

  return (
    <div className="fixed bottom-24 md:bottom-6 inset-x-0 z-50 pointer-events-none flex justify-center px-4">
      <AnimatePresence>
        {toast && (() => {
          const cfg = TONE_STYLES[toast.tone] || TONE_STYLES.success;
          const Icon = cfg.icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`pointer-events-auto flex items-center gap-2.5 ${cfg.bg} text-slate-900 border-2 border-slate-900 rounded-2xl px-4 py-2.5 shadow-comic max-w-md`}
            >
              <Icon className="w-5 h-5 shrink-0" strokeWidth={2.5} />
              <p className="text-xs sm:text-sm font-extrabold leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={clearToast}
                aria-label="Tutup notifikasi"
                className="p-0.5 rounded-lg hover:bg-black/10 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
