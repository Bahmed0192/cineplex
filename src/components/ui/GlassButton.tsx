import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: string;
}

export const GlassButton: React.FC<GlassButtonProps> = ({ children, icon, className = '', ...props }) => {
  return (
    <button
      className={`bg-surface-container-high/40 backdrop-blur-xl border border-outline-variant/30 text-on-surface font-title-md text-[11px] sm:text-sm px-4 py-2 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 hover:bg-surface-container-high/70 hover:border-primary/40 active:scale-95 transition-all duration-300 ${className}`}
      {...props}
    >
      {icon && <span className="material-symbols-outlined text-on-surface text-base sm:text-xl">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
export default GlassButton;
