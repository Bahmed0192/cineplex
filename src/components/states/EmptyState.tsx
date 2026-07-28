import React from 'react';
import GoldButton from '@/components/ui/GoldButton';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-8 py-20 space-y-6 max-w-md mx-auto">
      {/* Icon Container with glow */}
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl scale-150" />
        <div className="relative w-20 h-20 rounded-full bg-surface-container-high border border-primary/20 flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.08)]">
          <span className="material-symbols-outlined text-4xl text-primary">{icon}</span>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="font-display text-display-sm text-on-surface tracking-wider uppercase">
          {title}
        </h3>
        <p className="text-on-surface-variant text-sm leading-relaxed max-w-xs mx-auto">
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <GoldButton onClick={onAction} className="px-8 py-3 text-sm tracking-widest">
          {actionLabel}
        </GoldButton>
      )}
    </div>
  );
};

export default EmptyState;
