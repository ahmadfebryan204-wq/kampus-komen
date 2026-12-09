import React from 'react';
import { motion } from 'framer-motion';
import { NAV_ITEMS } from './Header';
import { useCampusStore } from '../../store/useCampusStore';

export default function BottomNav() {
  const activeTab = useCampusStore((s) => s.activeTab);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t-[2.5px] border-slate-900 px-2 pt-2 pb-safe shadow-[0_-4px_14px_rgba(15,23,42,0.08)]"
    >
      <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl min-h-[54px] focus:outline-none"
            >
              {isActive && (
                <motion.span
                  layoutId="mobileActiveTab"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 bg-yellow-300 border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_#0F172A]"
                />
              )}

              <span className="relative z-10 flex flex-col items-center gap-0.5">
                <span className="relative">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-slate-900' : 'text-slate-600'
                    }`}
                    strokeWidth={isActive ? 2.6 : 2.2}
                  />
                  {item.hasAlert && (
                    <span className="absolute -top-0.5 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600 border border-white" />
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] xs:text-[10.5px] leading-tight tracking-tight whitespace-nowrap ${
                    isActive
                      ? 'font-black text-slate-900'
                      : 'font-bold text-slate-600'
                  }`}
                >
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
