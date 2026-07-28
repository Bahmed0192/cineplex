import React from 'react';
import GlassButton from '@/components/ui/GlassButton';

interface DeleteAccountModalProps {
  isOpen: boolean;
  deletingAccount: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  deletingAccount,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-red-500/30 shadow-2xl relative w-full max-w-md z-10 space-y-6 text-center">
        <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-red-400 text-2xl animate-pulse">warning</span>
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-heading-md text-on-surface uppercase tracking-wider">Deactivate Account</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs mx-auto">
            Are you sure you want to deactivate your profile? This disables access until restored by admin.
          </p>
        </div>
        <div className="flex gap-3 justify-center pt-2">
          <GlassButton onClick={onClose} disabled={deletingAccount}>
            Cancel
          </GlassButton>
          <button
            onClick={onConfirm}
            disabled={deletingAccount}
            className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-colors disabled:opacity-50"
          >
            {deletingAccount ? 'Deactivating...' : 'Confirm Deactivation'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModal;
