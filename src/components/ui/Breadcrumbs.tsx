import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface BreadcrumbsProps {
  customTitle?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ customTitle }) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) return null;

  return (
    <nav className="max-w-container mx-auto px-5 md:px-16 py-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-on-surface-variant/70 font-label-caps">
      <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1">
        <span className="material-symbols-outlined text-sm">home</span>
        <span>Home</span>
      </Link>
      {pathnames.map((value, index) => {
        const last = index === pathnames.length - 1;
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;

        // Humanize segment titles (e.g. "movies" -> "Movies")
        let displayName = value.charAt(0).toUpperCase() + value.slice(1);
        if (last && customTitle) {
          displayName = customTitle;
        }

        // If it's an ID (numeric or long string), and we don't have customTitle yet, shorten it
        if (/^\d+$/.test(value) && !customTitle) {
          return null; // Don't show numeric IDs unless we have customTitle
        }

        return (
          <React.Fragment key={to}>
            <span className="material-symbols-outlined text-[10px] text-on-surface-variant/40">chevron_right</span>
            {last ? (
              <span className="text-primary truncate max-w-[200px]">{displayName}</span>
            ) : (
              <Link to={to} className="hover:text-primary transition-colors">
                {displayName}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
