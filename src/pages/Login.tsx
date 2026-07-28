import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import GoldButton from '@/components/ui/GoldButton';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="glass-card rounded-xl p-8 border border-outline-variant/30 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <span className="font-display text-display-sm text-primary uppercase tracking-widest block">CINEPLEX</span>
          <h2 className="text-on-surface text-lg font-semibold uppercase tracking-wider">Sign In</h2>
          <p className="text-xs text-on-surface-variant">Access your premium cinema feed catalog</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center font-medium animate-[fadeIn_0.2s_ease-out]">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">Email Address</label>
            <input
              type="email"
              value={email}
              disabled={isSubmitting}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 transition"
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">Password</label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="text-[10px] text-primary hover:underline uppercase tracking-wider font-semibold"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                disabled={isSubmitting}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 pr-12 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 transition"
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined text-lg">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <GoldButton type="submit" className="w-full py-3.5 mt-2 justify-center" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-black" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                Signing In...
              </span>
            ) : 'Sign In'}
          </GoldButton>
        </form>

        <div className="text-center text-xs text-on-surface-variant border-t border-outline-variant/20 pt-4">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary hover:underline font-semibold uppercase tracking-wider">
            Sign Up
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setForgotModalOpen(false)}
        >
          <div
            className="glass-card rounded-xl p-8 border border-outline-variant/30 w-full max-w-sm space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-2xl">info</span>
              <h3 className="text-on-surface font-bold uppercase tracking-wider text-sm">Password Reset</h3>
            </div>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              Self-service password reset is <strong className="text-on-surface">not currently available</strong>.
              Please contact site support to have your password manually reset.
            </p>
            <p className="text-on-surface-variant text-xs">
              Support:{' '}
              <span className="text-primary font-semibold">support@cineplex.io</span>
            </p>
            <button
              onClick={() => setForgotModalOpen(false)}
              className="w-full py-2.5 rounded-xl border border-outline-variant/30 hover:border-outline-variant/60 text-on-surface text-xs font-semibold uppercase tracking-wider transition"
            >
              Got it, Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
