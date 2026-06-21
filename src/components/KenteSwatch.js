'use client';

import { useId } from 'react';
import { DEFAULT_PALETTE } from '@/lib/theme';

const weaveDensity = 4;

export default function KenteSwatch({ palette = DEFAULT_PALETTE, className = '' }) {
  const id = useId();

  return (
    <svg
      className={`w-full h-full ${className}`}
      viewBox="0 0 400 600"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {palette.map((color, i) => (
          <pattern
            key={i}
            id={`${id}-weft-${i}`}
            width="400"
            height={12 / weaveDensity}
            patternUnits="userSpaceOnUse"
          >
            <rect width="400" height={12 / weaveDensity} fill={color} />
            {Array.from({ length: 8 }).map((_, j) => (
              <line
                key={j}
                x1={j * 50}
                y1="0"
                x2={j * 50 + 30}
                y2={12 / weaveDensity}
                stroke={i > 0 ? palette[0] : palette[1]}
                strokeWidth="0.3"
                opacity="0.15"
              />
            ))}
          </pattern>
        ))}

        {/* Gold thread accent lines */}
        <pattern id={`${id}-thread`} width="8" height="8" patternUnits="userSpaceOnUse">
          <line x1="0" y1="4" x2="8" y2="4" stroke="#FFE55C" strokeWidth="0.5" opacity="0.3" />
        </pattern>

        {/* Diamond motif */}
        <g id={`${id}-diamond`}>
          <polygon
            points="0,-18 18,0 0,18 -18,0"
            fill={palette[2]}
            opacity="0.6"
            stroke={palette[1]}
            strokeWidth="0.8"
          />
          <polygon
            points="0,-10 10,0 0,10 -10,0"
            fill={palette[1]}
            opacity="0.4"
          />
          <circle cx="0" cy="0" r="3" fill={palette[0]} opacity="0.7" />
        </g>

        {/* Zigzag border motif */}
        <pattern id={`${id}-zigzag`} width="30" height="12" patternUnits="userSpaceOnUse">
          <polyline
            points="0,12 7.5,0 15,12 22.5,0 30,12"
            fill="none"
            stroke={palette[1]}
            strokeWidth="0.8"
            opacity="0.5"
          />
        </pattern>

        <clipPath id={`${id}-clip`}>
          <rect width="400" height="600" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${id}-clip)`}>
        {/* Background base */}
        <rect width="400" height="600" fill={palette[0]} />

        {/* Horizontal bands — main Kente stripes */}
        {Array.from({ length: 40 }).map((_, i) => {
          const bandHeight = 12 + ((i * 7) % 9);
          const y = i * 15;
          const colorIndex = i % palette.length;
          return (
            <g key={i}>
              <rect
                x="0"
                y={y}
                width="400"
                height={bandHeight / weaveDensity}
                fill={`url(#${id}-weft-${colorIndex})`}
                opacity={0.9}
              />
              {/* Separator thread */}
              <line
                x1="0"
                y1={y + bandHeight / weaveDensity}
                x2="400"
                y2={y + bandHeight / weaveDensity}
                stroke={palette[1]}
                strokeWidth="1"
                opacity="0.2"
              />
            </g>
          );
        })}

        {/* Gold thread overlay */}
        <rect width="400" height="600" fill={`url(#${id}-thread)`} />

        {/* Diamond motifs placed in a grid */}
        {Array.from({ length: 4 }).map((_, row) =>
          Array.from({ length: 6 }).map((_, col) => (
            <use
              key={`d-${row}-${col}`}
              href={`#${id}-diamond`}
              x={60 + col * 55 + (row % 2) * 27}
              y={80 + row * 130}
              opacity={0.6}
            />
          ))
        )}

        {/* Zigzag border bands */}
        {Array.from({ length: 8 }).map((_, i) => (
          <rect
            key={`z-${i}`}
            x="0"
            y={40 + i * 75}
            width="400"
            height="12"
            fill={`url(#${id}-zigzag)`}
            opacity="0.4"
          />
        ))}

        {/* Vertical warp thread suggestions */}
        {Array.from({ length: 20 }).map((_, i) => (
          <line
            key={`w-${i}`}
            x1={i * 21 + (i % 3) * 2}
            y1="0"
            x2={i * 21 + (i % 3) * 2}
            y2="600"
            stroke={palette[i % palette.length]}
            strokeWidth="0.6"
            opacity="0.08"
          />
        ))}

        {/* Subtle gradient overlay at bottom */}
        <rect
          x="0"
          y="400"
          width="400"
          height="200"
          fill={`url(#${id}-fade)`}
          opacity="0.4"
        />
        <defs>
          <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>
        </defs>
      </g>
    </svg>
  );
}
