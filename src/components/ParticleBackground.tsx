import React from 'react';

export const ParticleBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#070709]"
    >
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gradient-to-b from-amber-500/[0.06] via-pink-600/[0.04] to-transparent blur-[120px]" />
    </div>
  );
};
