'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import type { WheelSector } from '@/lib/api';

const COLORS = ['#00d4aa', '#7c5cff', '#ff6b6b', '#ffd93d', '#4ecdc4', '#a29bfe', '#fd79a8'];

interface Props {
  sectors: WheelSector[];
  spinning?: boolean;
  winnerIndex?: number;
}

export function PvPWheel({ sectors, spinning, winnerIndex }: Props) {
  const controls = useAnimation();
  const prevSpin = useRef(false);
  const [rotation, setRotation] = useState(0);

  const slices = useMemo(() => {
    const total = sectors.reduce((s, x) => s + x.amount, 0) || 1;
    let angle = 0;
    return sectors.map((s, i) => {
      const sweep = (s.amount / total) * 360;
      const start = angle;
      angle += sweep;
      return { ...s, start, sweep, color: COLORS[i % COLORS.length] };
    });
  }, [sectors]);

  useEffect(() => {
    if (spinning && !prevSpin.current && winnerIndex !== undefined && slices.length) {
      const target = slices[winnerIndex];
      const mid = target.start + target.sweep / 2;
      const extra = 360 * 5 + (360 - mid);
      setRotation((r) => r + extra);
      controls.start({
        rotate: rotation + extra,
        transition: { duration: 5, ease: [0.2, 0.8, 0.2, 1] },
      });
    }
    prevSpin.current = !!spinning;
  }, [spinning, winnerIndex, slices, controls, rotation]);

  if (!sectors.length) {
    return (
      <div className="wheel-empty">
        <img src="/icons/wheel-logo.svg" alt="TON PvP Wheel" width={120} height={120} />
        <p>Ожидание игроков…</p>
      </div>
    );
  }

  return (
    <div className="wheel-wrap">
      <div className="wheel-pointer" />
      <motion.svg
        className="wheel-svg"
        viewBox="0 0 200 200"
        animate={controls}
        initial={{ rotate: rotation }}
      >
        {slices.map((sl, i) => {
          const r = 90;
          const cx = 100;
          const cy = 100;
          const startRad = ((sl.start - 90) * Math.PI) / 180;
          const endRad = ((sl.start + sl.sweep - 90) * Math.PI) / 180;
          const x1 = cx + r * Math.cos(startRad);
          const y1 = cy + r * Math.sin(startRad);
          const x2 = cx + r * Math.cos(endRad);
          const y2 = cy + r * Math.sin(endRad);
          const large = sl.sweep > 180 ? 1 : 0;
          const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
          const labelAngle = sl.start + sl.sweep / 2;
          const lx = cx + 55 * Math.cos(((labelAngle - 90) * Math.PI) / 180);
          const ly = cy + 55 * Math.sin(((labelAngle - 90) * Math.PI) / 180);
          return (
            <g key={i}>
              <path d={d} fill={sl.color} stroke="#0d1117" strokeWidth="1" />
              <text
                x={lx}
                y={ly}
                fill="#fff"
                fontSize="7"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${labelAngle}, ${lx}, ${ly})`}
              >
                {sl.chancePercent.toFixed(0)}%
              </text>
            </g>
          );
        })}
        <circle cx="100" cy="100" r="18" fill="#0d1117" stroke="#00d4aa" strokeWidth="2" />
      </motion.svg>
      <ul className="sector-list">
        {sectors.map((s) => (
          <li key={s.userId}>
            {s.avatarUrl ? (
              <img src={s.avatarUrl} alt="" className="avatar" />
            ) : (
              <span className="avatar placeholder">{s.username[0]}</span>
            )}
            <span>{s.username}</span>
            <strong>{s.chancePercent.toFixed(1)}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
