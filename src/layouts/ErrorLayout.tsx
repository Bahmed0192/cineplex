import React from 'react';
import { useRouteError, useNavigate } from 'react-router-dom';

export const ErrorLayout: React.FC = () => {
  const error: any = useRouteError();
  const navigate = useNavigate();

  console.error('Router Error Boundary caught:', error);

  const isRouteError = error && typeof error === 'object';
  const status = isRouteError && 'status' in error ? error.status : 500;
  const message = isRouteError && 'statusText' in error 
    ? error.statusText 
    : error instanceof Error 
      ? error.message 
      : 'An unexpected application error has occurred.';

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col items-center justify-center p-6 select-none">
      <div className="max-w-md w-full glass-card rounded-xl p-8 border border-white/10 text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 bg-error/10 border border-error/20 text-error rounded-full flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-3xl">warning</span>
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-display-sm md:text-display-md text-white uppercase">
            {status === 404 ? 'Page Not Found' : 'Something went wrong'}
          </h1>
          <p className="text-on-surface-variant text-sm max-w-sm mx-auto leading-relaxed">
            {status === 404 
              ? "The resource you requested doesn't exist or may have moved." 
              : message
            }
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => navigate(0)} // Reload
            className="px-5 py-2.5 bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl text-sm font-semibold transition"
          >
            Reload Page
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-5 py-2.5 bg-primary text-on-primary hover:brightness-110 font-semibold rounded-xl text-sm transition shadow-lg"
          >
            Return Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorLayout;
