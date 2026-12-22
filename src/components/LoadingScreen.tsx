import { useEffect, useState } from 'react';

export function LoadingScreen() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'gone'>('visible');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('gone');
      return;
    }

    const fadeTimer = setTimeout(() => setPhase('fading'), 820);
    const hideTimer = setTimeout(() => setPhase('gone'), 1220);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#08080A] transition-opacity duration-400 ${
        phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="font-display text-4xl font-extrabold tracking-[0.08em] text-white sm:text-6xl">
          DANI <span className="text-[#E50914] text-glow-red">GAMING</span> CENTER
        </div>
        <div className="mt-5 h-[2px] w-52 overflow-hidden bg-white/10">
          <div className="animate-loader-progress h-full w-full bg-gradient-to-r from-[#99060E] via-[#E50914] to-[#FF3B47]" />
        </div>
      </div>
    </div>
  );
}
