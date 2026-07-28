import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import GoldButton from '@/components/ui/GoldButton';

const getPasswordStrength = (pw: string): { label: string; color: string; width: string } => {
  if (pw.length === 0) return { label: '', color: '', width: '0%' };
  if (pw.length < 6) return { label: 'Too short', color: 'bg-red-500', width: '20%' };
  if (pw.length < 8) return { label: 'Weak', color: 'bg-orange-400', width: '40%' };
  const hasUpper = /[A-Z]/.test(pw);
  const hasNum = /[0-9]/.test(pw);
  const hasSpecial = /[^A-Za-z0-9]/.test(pw);
  const score = [hasUpper, hasNum, hasSpecial].filter(Boolean).length;
  if (score === 3) return { label: 'Strong', color: 'bg-green-500', width: '100%' };
  if (score === 2) return { label: 'Good', color: 'bg-yellow-400', width: '70%' };
  return { label: 'Fair', color: 'bg-amber-400', width: '50%' };
};

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    try {
      await register(name, email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-card rounded-xl p-8 border border-outline-variant/30 shadow-2xl space-y-6">
      <div className="text-center space-y-2">
        <span className="font-display text-display-sm text-primary uppercase tracking-widest block">CINEPLEX</span>
        <h2 className="text-on-surface text-lg font-semibold uppercase tracking-wider">Create Account</h2>
        <p className="text-xs text-on-surface-variant">Sign up to get instant access to catalogs</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center font-medium animate-[fadeIn_0.2s_ease-out]">
            {error}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">Full Name</label>
          <input
            type="text"
            value={name}
            disabled={isSubmitting}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 transition"
            placeholder="Jane Doe"
            autoComplete="name"
            required
          />
        </div>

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
          <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              disabled={isSubmitting}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 pr-12 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 transition"
              placeholder="••••••••"
              autoComplete="new-password"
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

          {/* Strength indicator */}
          {password.length > 0 && (
            <div className="space-y-1 mt-1.5">
              <div className="w-full bg-surface-container-high rounded-full h-1 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${strength.color}`}
                  style={{ width: strength.width }}
                />
              </div>
              <p className="text-[9px] font-semibold text-on-surface-variant">
                Password strength: <span className="text-on-surface">{strength.label}</span>
              </p>
            </div>
          )}
        </div>

        <GoldButton type="submit" className="w-full py-3.5 mt-2 justify-center" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-black" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Creating Account...
            </span>
          ) : 'Create Account'}
        </GoldButton>
      </form>

      <div className="text-center text-xs text-on-surface-variant border-t border-outline-variant/20 pt-4">
        Already have an account?{' '}
        <Link to="/login" className="text-primary hover:underline font-semibold uppercase tracking-wider">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Signup;
