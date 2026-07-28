import React from 'react';

interface GoldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: string;
}

export const GoldButton: React.FC<GoldButtonProps> = ({ children, icon, className = '', ...props }) => {
  return (
    <button
      className={`bg-gradient-to-b from-primary to-primary-container text-background font-title-md text-[11px] sm:text-sm px-4 py-2 sm:px-8 sm:py-3.5 rounded-lg sm:rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 hover:brightness-110 active:scale-95 transition-all duration-300 shadow-[0_4px_15px_rgba(212,175,55,0.2)] ${className}`}
      {...props}
    >
      {icon && <span className="material-symbols-outlined text-background text-base sm:text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
export default GoldButton;
