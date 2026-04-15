import { useEffect, useState } from 'react';

export default function CinemaLoader({ text = 'Loading...', exiting = false }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setFrame(f => (f + 1) % 8), 120);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-netflix-dark overflow-hidden"
      style={{
        transition: 'opacity 0.5s ease, transform 0.5s ease',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.04)' : 'scale(1)',
        pointerEvents: exiting ? 'none' : 'all',
      }}
    >

      {/* Film grain overlay */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundSize: '128px',
        }}
      />

      {/* Spotlight sweep */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: 'conic-gradient(from 0deg at 50% 0%, transparent 0deg, rgba(229,9,20,0.06) 20deg, transparent 40deg)',
          animation: 'spotlightSweep 3s ease-in-out infinite',
        }}
      />

      {/* Film strip */}
      <div className="relative flex flex-col items-center gap-6">

        {/* Top sprocket holes + strip */}
        <FilmStrip frame={frame} />

        {/* Center logo */}
        <div className="relative flex flex-col items-center gap-2 py-2">
          <div className="flex items-center gap-1">
            <span className="text-netflix-red font-heading text-5xl tracking-tighter drop-shadow-[0_0_20px_#e50914]">CINE</span>
            <span className="text-white font-heading text-5xl tracking-tighter">AI</span>
          </div>

          {/* Scanning line */}
          <div className="relative w-48 h-px bg-white/10 overflow-hidden rounded-full">
            <div className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-netflix-red to-transparent rounded-full"
              style={{ animation: 'scanLine 1.4s ease-in-out infinite' }}
            />
          </div>

          <p className="text-gray-500 text-xs tracking-[0.3em] uppercase mt-1">{text}</p>
        </div>

        {/* Bottom strip */}
        <FilmStrip frame={frame} flip />
      </div>
    </div>
  );
}

function FilmStrip({ frame, flip = false }) {
  const cells = Array.from({ length: 7 });
  return (
    <div className={`flex items-center gap-0 ${flip ? 'scale-y-[-1]' : ''}`}>
      {/* Left edge */}
      <div className="flex flex-col gap-1.5 px-1.5 py-2 bg-[#1a1a1a] border border-white/10 rounded-l-sm">
        {[0,1,2,3].map(i => <div key={i} className="w-2 h-3 rounded-sm bg-netflix-dark border border-white/20" />)}
      </div>

      {/* Frames */}
      {cells.map((_, i) => {
        const isActive = i === frame % cells.length;
        const isPrev   = i === (frame - 1 + cells.length) % cells.length;
        return (
          <div key={i}
            className="w-10 h-14 border-x border-white/10 bg-[#111] relative overflow-hidden transition-all duration-100"
            style={{
              background: isActive
                ? 'linear-gradient(135deg, #e50914 0%, #7a0008 100%)'
                : isPrev
                ? 'rgba(229,9,20,0.15)'
                : '#0f0f0f',
              boxShadow: isActive ? '0 0 12px #e5091480' : 'none',
            }}
          >
            {/* Frame lines */}
            <div className="absolute inset-x-0 top-1/3 h-px bg-white/5" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-white/5" />
          </div>
        );
      })}

      {/* Right edge */}
      <div className="flex flex-col gap-1.5 px-1.5 py-2 bg-[#1a1a1a] border border-white/10 rounded-r-sm">
        {[0,1,2,3].map(i => <div key={i} className="w-2 h-3 rounded-sm bg-netflix-dark border border-white/20" />)}
      </div>
    </div>
  );
}
