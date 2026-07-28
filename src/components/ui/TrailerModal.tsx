import React from 'react';

interface TrailerModalProps {
  videoKey: string;
  onClose: () => void;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({ videoKey, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    onClick={onClose}
  >
    <div
      className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-white/10 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="absolute top-3 right-3 z-10 bg-black/60 rounded-full p-1.5 hover:bg-black/90 transition text-white"
        onClick={onClose}
      >
        <span className="material-symbols-outlined text-xl">close</span>
      </button>
      <iframe
        className="w-full h-full"
        src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
        title="Trailer"
        allow="autoplay; encrypted-media"
        allowFullScreen
      />
    </div>
  </div>
);

export default TrailerModal;
