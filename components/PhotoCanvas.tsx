import React from 'react';

interface PhotoCanvasProps {
  imageBase64: string | null;
  label?: string;
  className?: string;
}

export const PhotoCanvas: React.FC<PhotoCanvasProps> = ({ imageBase64, label, className = '' }) => {
  if (!imageBase64) {
    return (
      <div className={`w-full aspect-[4/3] bg-zinc-900 rounded-xl border-2 border-dashed border-zinc-800 flex items-center justify-center ${className}`}>
        <span className="text-zinc-600 text-sm">No image selected</span>
      </div>
    );
  }

  return (
    <div className={`relative group overflow-hidden rounded-xl bg-zinc-950 border border-zinc-800 shadow-2xl ${className}`}>
      {label && (
        <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md text-white text-xs font-medium rounded-full z-10 pointer-events-none">
          {label}
        </div>
      )}
      <img 
        src={`data:image/jpeg;base64,${imageBase64}`} 
        alt="Preview" 
        className="w-full h-full object-contain max-h-[60vh] transition-transform duration-500 group-hover:scale-[1.01]"
      />
    </div>
  );
};