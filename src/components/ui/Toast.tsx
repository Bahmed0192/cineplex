import React from 'react';
import { useUIStore } from '@/store/uiStore';

const iconMap = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
} as const;

const styleMap = {
  info: 'border-outline-variant/40 bg-surface-container-high/95',
  success: 'border-primary/30 bg-surface-container-high/95',
  warning: 'border-amber-500/30 bg-surface-container-high/95',
  error: 'border-red-500/30 bg-surface-container-high/95',
} as const;

const iconColorMap = {
  info: 'text-on-surface-variant',
  success: 'text-primary',
  warning: 'text-amber-500',
  error: 'text-red-400',
} as const;

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-24 md:bottom-8 right-4 md:right-8 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl animate-slide-up ${styleMap[toast.type]}`}
        >
          <span
            className={`material-symbols-outlined text-lg shrink-0 ${iconColorMap[toast.type]}`}
          >
            {iconMap[toast.type]}
          </span>
          <p className="text-sm text-on-surface leading-snug flex-1">{toast.message}</p>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-on-surface-variant hover:text-on-surface transition-colors shrink-0"
            aria-label="Dismiss"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
