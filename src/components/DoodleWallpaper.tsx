import { useEffect, useMemo, useState, type CSSProperties } from 'react';

export type DoodleName =
  | 'reader'
  | 'bed'
  | 'couch'
  | 'legs'
  | 'house'
  | 'cap'
  | 'heart'
  | 'spark'
  | 'key';

const FIGURES: DoodleName[] = ['reader', 'bed', 'couch', 'legs', 'house', 'legs', 'reader', 'bed', 'couch'];
const STICKERS: DoodleName[] = ['heart', 'spark', 'cap', 'key'];
const DOODLE_VARS = ['var(--d0)', 'var(--d1)', 'var(--d2)', 'var(--d3)', 'var(--d4)'];
const ANIMS = ['animate-cn-bob', 'animate-cn-sway', 'animate-cn-pulse'] as const;

export function DoodleGlyph({
  name,
  color = 'currentColor',
  className = '',
}: {
  name: DoodleName;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 70"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {name === 'reader' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="34" cy="14" r="8" fill={color} fillOpacity="0.25" />
          <path d="M34 22v22h16v18M34 44H22v18M34 28l14 6" />
          <path d="M48 28l16-3v18l-16 3z" fill={color} fillOpacity="0.25" />
          <path d="M56 26v18" />
        </g>
      )}
      {name === 'bed' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 26v34M94 46v14M6 46h88" />
          <rect x="12" y="36" width="18" height="8" rx="4" fill={color} fillOpacity="0.25" />
          <circle cx="21" cy="30" r="6" fill={color} fillOpacity="0.25" />
          <path d="M32 38h56a4 4 0 0 1 4 4v4H32z" fill={color} fillOpacity="0.25" />
          <path d="M60 12h10l-10 10h10M76 4h8l-8 8h8" />
        </g>
      )}
      {name === 'couch' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 30v28M90 30v28M10 58h80M16 30q0-8 8-8h52q8 0 8 8" />
          <rect x="10" y="40" width="80" height="14" rx="6" fill={color} fillOpacity="0.25" />
          <circle cx="24" cy="32" r="6" fill={color} fillOpacity="0.25" />
          <path d="M30 38h34l8-14 8 14" />
        </g>
      )}
      {name === 'legs' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 4v60M4 64h88" />
          <circle cx="18" cy="56" r="6" fill={color} fillOpacity="0.25" />
          <path d="M25 59h54q8 0 8-8V20M30 57l-6-12" />
          <path d="M8 36l16-4v14l-16 4z" fill={color} fillOpacity="0.25" />
        </g>
      )}
      {name === 'house' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 34L40 10l30 24" />
          <rect x="16" y="34" width="48" height="28" fill={color} fillOpacity="0.25" />
          <path d="M34 62V48h12v14M22 40h8v6h-8zM70 22h22v14H70zM80 14v8" />
        </g>
      )}
      {name === 'cap' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 26l30-14 30 14-30 14z" fill={color} fillOpacity="0.25" />
          <path d="M16 33v12q18 10 36 0V33M64 26v16" />
        </g>
      )}
      {name === 'heart' && (
        <path
          d="M50 58C20 38 14 22 28 14c8-4 18 0 22 8 4-8 14-12 22-8 14 8 8 24-22 44z"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
          fill={color}
          fillOpacity="0.3"
        />
      )}
      {name === 'spark' && (
        <path
          d="M50 6c2 20 8 26 28 28-20 2-26 8-28 28-2-20-8-26-28-28 20-2 26-8 28-28z"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
          fill={color}
          fillOpacity="0.3"
        />
      )}
      {name === 'key' && (
        <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="30" cy="35" r="12" fill={color} fillOpacity="0.25" />
          <path d="M42 35h46M76 35v10M64 35v8" />
        </g>
      )}
    </svg>
  );
}

export function HeroSticker({
  doodle,
  tag,
  title,
}: {
  doodle: DoodleName;
  tag?: string;
  title?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-[104px] sm:w-[132px] shrink-0 animate-cn-bob"
        style={{ '--dur': '5s' } as CSSProperties}
        aria-hidden="true"
      >
        <DoodleGlyph name={doodle} color="var(--d0)" className="w-full h-auto" />
      </div>
      <div>
        {tag && <span className="cn-speech-tag mb-1.5">{tag}</span>}
        {title && <h1 className="text-[22px] font-semibold leading-tight text-[var(--tx)]">{title}</h1>}
      </div>
    </div>
  );
}

export function DoodleWallpaper() {
  const [cols, setCols] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 700 ? 7 : 3,
  );

  useEffect(() => {
    const onResize = () => {
      setCols(window.innerWidth >= 700 ? 7 : 3);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cells = useMemo(() => {
    const rows = cols === 7 ? 5 : 7;
    const total = cols * rows;
    return Array.from({ length: total }, (_, idx) => {
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const isFigure = (row + col) % 2 === 0;
      const seed = (idx * 37 + 13) % 100;
      const name = isFigure
        ? FIGURES[idx % FIGURES.length]
        : STICKERS[idx % STICKERS.length];
      const color = DOODLE_VARS[idx % DOODLE_VARS.length];
      const jitterX = (seed % 11) - 5;
      const jitterY = ((seed * 3) % 11) - 5;
      const rot = (seed % 21) - 10;
      const dur = 5 + (seed % 5);
      const delay = -(seed % 8);
      const anim = ANIMS[idx % ANIMS.length];
      return {
        idx,
        isFigure,
        name,
        color,
        jitterX,
        jitterY,
        rot,
        dur,
        delay,
        anim,
      };
    });
  }, [cols]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-[0.30] dark:opacity-[0.38]"
    >
      <div
        className="w-full h-full grid items-center justify-items-center"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((cell) => (
          <div
            key={cell.idx}
            className="w-full h-full flex items-center justify-center p-2"
            style={{
              transform: `translate(${cell.jitterX}%, ${cell.jitterY}%) rotate(${cell.rot}deg)`,
            }}
          >
            <div
              className={cell.anim}
              style={
                {
                  width: cell.isFigure ? '78%' : '32%',
                  '--dur': `${cell.dur}s`,
                  '--delay': `${cell.delay}s`,
                } as CSSProperties
              }
            >
              <DoodleGlyph name={cell.name} color={cell.color} className="w-full h-auto" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
