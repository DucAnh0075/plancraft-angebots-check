"use client";

import { useMounted } from "./hooks";

interface Props {
  /** 0 to 100 */
  value: number;
  /** CSS colour of the arc */
  color: string;
  size: number;
  stroke: number;
  label: string;
  /** Delay before the arc animates in (ms). */
  delay?: number;
  children?: React.ReactNode;
}

/**
 * Thin ring meter: round caps, dark track, arc animates in once.
 * The value is always also available as text (aria-label and the caller's
 * number), so colour is never the only carrier of meaning.
 */
export function ScoreRing({ value, color, size, stroke, label, delay = 0, children }: Props) {
  const on = useMounted(delay);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const shown = on ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div
      role="img"
      aria-label={label}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-white/12 print:text-black/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          className="ring-arc"
        />
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
      )}
    </div>
  );
}
