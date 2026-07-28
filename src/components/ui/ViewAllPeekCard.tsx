import React from 'react';
import { Link } from 'react-router-dom';

interface ViewAllPeekCardProps {
  href: string;
  label?: string;
  className?: string;
}

export const ViewAllPeekCard: React.FC<ViewAllPeekCardProps> = ({
  href,
  label = 'View All',
  className = 'flex-shrink-0 w-[70px] sm:w-[120px]',
}) => (
  <Link
    to={href}
    className={`${className} group/peek opacity-60 hover:opacity-100 transition-opacity duration-300`}
  >
    <div className="relative aspect-[2/3] rounded-lg overflow-hidden glass-card border border-white/10 hover:border-primary/30 flex flex-col items-center justify-center gap-2 transition-all duration-300 hover:scale-105">
      <span className="material-symbols-outlined text-primary text-2xl group-hover/peek:scale-110 transition-transform">
        arrow_forward
      </span>
      <span className="text-[9px] font-bold tracking-widest uppercase text-white/70 group-hover/peek:text-primary transition-colors">
        {label}
      </span>
    </div>
  </Link>
);

export default ViewAllPeekCard;
