import type { CSSProperties } from 'react';

const CONFETTI_EMOJIS = ['🎉', '✨', '💜', '🏠', '🎓', '⭐'];

export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 bottom-[96px] z-50 px-[18px] py-[10px] rounded-full bg-[var(--ln)] text-[var(--bg)] text-[14px] font-medium whitespace-nowrap max-w-[90vw] text-center animate-cn-toast"
    >
      {message}
    </div>
  );
}

export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey <= 0) return null;

  const items = Array.from({ length: 22 }, (_, i) => {
    const emoji = CONFETTI_EMOJIS[i % CONFETTI_EMOJIS.length];
    const angle = ((i - 10.5) / 11) * 140;
    const height = 160 + ((i * 29) % 140);
    const rot = (i % 2 === 0 ? 1 : -1) * (120 + ((i * 41) % 180));
    const left = 12 + ((i * 3.7) % 76);
    return { i, emoji, angle, height, rot, left };
  });

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      {items.map((item) => (
        <span
          key={item.i}
          className="absolute bottom-24 text-[22px] animate-cn-confetti"
          style={
            {
              left: `${item.left}%`,
              '--tx-x': `${item.angle}px`,
              '--tx-y': `-${item.height}px`,
              '--tx-rot': `${item.rot}deg`,
            } as CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
