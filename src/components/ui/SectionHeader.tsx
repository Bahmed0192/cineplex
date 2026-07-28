import React from 'react';
import { useNavigate } from 'react-router-dom';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  children?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = 'VIEW ALL',
  children,
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex justify-between items-end mb-6 gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="block h-[2px] w-6 rounded-full bg-primary" />
        </div>
        <h2 className="font-display text-display-sm md:text-display-md text-on-surface uppercase tracking-wide leading-none">
          {title}
        </h2>
        {subtitle && (
          <p className="text-on-surface-variant/80 text-body-md">{subtitle}</p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {children}
        {viewAllHref && (
          <button
            onClick={() => navigate(viewAllHref)}
            className="flex items-center gap-1 text-primary text-[11px] uppercase tracking-widest font-semibold hover:text-on-surface transition-colors duration-200 group"
          >
            {viewAllLabel}
            <span className="material-symbols-outlined text-[14px] transition-transform duration-200 group-hover:translate-x-0.5">
              arrow_forward
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

export default SectionHeader;
