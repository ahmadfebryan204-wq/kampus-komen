import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

const TONE_MAP = {
  success: { bg: 'bg-[#34D399]', icon: CheckCircle2 },
  info: { bg: 'bg-[#38BDF8]', icon: Info },
  warning: { bg: 'bg-[#FB7185] text-white', icon: AlertTriangle },
};

export default function Toast() {
  const { toast, clearToast, isCinematic } = useCampus();

  if (isCinematic) return null;

  return (
    <div className="fixed bottom-24 md:bottom-6 inset-x-0 z-50 pointer-events-none flex justify-center px-4">
      <AnimatePresence>
        {toast && (() => {
          const cfg = TONE_MAP[toast.tone] || TONE_MAP.success;
          const Icon = cfg.icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              className={`pointer-events-auto flex items-center gap-2.5 ${cfg.bg} text-[#1E293B] border-[2.5px] border-[#1E293B] rounded-2xl px-4 py-2.5 shadow-[4px_4px_0px_#1E293B] max-w-md`}
            >
              <Icon className="w-5 h-5 shrink-0" strokeWidth={2.6} />
              <p className="text-xs sm:text-sm font-extrabold leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={clearToast}
                aria-label="Tutup notifikasi"
                className="w-11 h-11 -my-2 -mr-2 rounded-xl hover:bg-black/10 flex items-center justify-center shrink-0"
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
