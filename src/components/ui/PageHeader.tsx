import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle }) => (
  <div>
    <h1 className="font-display text-display-sm md:text-display-md text-on-surface uppercase">
      {title}
    </h1>
    {subtitle && (
      <p className="text-on-surface-variant text-body-md mt-1">{subtitle}</p>
    )}
  </div>
);

export default PageHeader;
