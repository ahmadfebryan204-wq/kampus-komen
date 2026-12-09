import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const CONFETTI_COLORS = [
  '#FACC15',
  '#2563EB',
  '#16A34A',
  '#EC4899',
  '#9333EA',
  '#EA580C',
  '#38BDF8',
];

export default function ConfettiBurst({ burstId, mode = 'vote' }) {
  const particles = useMemo(() => {
    if (!burstId) return [];
    const count = mode === 'victory' ? 36 : 20;
    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.18;
      const distance =
        mode === 'victory' ? 90 + (i % 5) * 38 : 55 + (i % 4) * 26;
      return {
        id: `${burstId}-${i}`,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance - 24,
        rot: (i % 2 === 0 ? 1 : -1) * (140 + i * 18),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        isCircle: i % 3 === 0,
      };
    });
  }, [burstId, mode]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-30 flex items-center justify-center"
    >
      <AnimatePresence>
        {burstId > 0 && (
          <motion.div
            key={burstId}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative w-0 h-0"
          >
            {particles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.dx,
                  y: p.dy + 28,
                  scale: [0.5, 1.15, 0.7],
                  opacity: [1, 1, 0],
                  rotate: p.rot,
                }}
                transition={{
                  duration: mode === 'victory' ? 1.25 : 0.85,
                  ease: 'easeOut',
                }}
                style={{ backgroundColor: p.color }}
                className={`absolute -left-1.5 -top-1.5 border border-slate-900 ${
                  p.isCircle ? 'w-3 h-3 rounded-full' : 'w-3.5 h-2 rounded-sm'
                }`}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
