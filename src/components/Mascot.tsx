import React, { useEffect, useState } from 'react';
import { AIDifficulty } from '../types';

interface MascotProps {
  state: 'idle' | 'thinking' | 'happy' | 'sad';
  difficulty?: AIDifficulty;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({ state, difficulty = 'easy', className = '' }) => {
  const [blink, setBlink] = useState(false);

  // Periodic blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 200);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  // Determine eyes and accent colors based on difficulty and current emotional state
  let visorColor = '#10b981'; // green emerald for friendly
  let secondaryColor = '#34d399';
  let faceColor = '#1e293b';

  if (difficulty === 'easy') {
    visorColor = '#10b981'; // emerald
    secondaryColor = '#6ee7b7';
  } else if (difficulty === 'medium') {
    visorColor = '#3b82f6'; // azure blue
    secondaryColor = '#93c5fd';
  } else if (difficulty === 'hard') {
    visorColor = '#f59e0b'; // amber orange
    secondaryColor = '#fcd34d';
  } else if (difficulty === 'impossible') {
    visorColor = '#ef4444'; // boss red
    secondaryColor = '#fca5a5';
  }

  // Override visor colors for victory / loss states
  if (state === 'happy') {
    visorColor = '#10b981'; // green happy
  } else if (state === 'sad') {
    visorColor = '#ef4444'; // red sad/disappointed
  }

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Robot Mascot SVG */}
      <svg
        width="160"
        height="160"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-float"
        style={{ filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.35))' }}
      >
        {/* Antennas / Horns for Boss */}
        {difficulty === 'impossible' && (
          <path
            d="M20 15 L28 32 M80 15 L72 32"
            stroke="#ef4444"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="animate-pulse"
          />
        )}
        {difficulty === 'hard' && (
          <path
            d="M32 12 L38 25 M68 12 L62 25"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
        {difficulty !== 'impossible' && difficulty !== 'hard' && (
          <g>
            {/* Standard Antenna with glowing orb */}
            <line x1="50" y1="25" x2="50" y2="10" stroke="#94a3b8" strokeWidth="2.5" />
            <circle
              cx="50"
              cy="8"
              r="4"
              fill={state === 'thinking' ? secondaryColor : visorColor}
              className={state === 'thinking' ? 'animate-ping' : ''}
              style={{ filter: `drop-shadow(0 0 4px ${visorColor})` }}
            />
          </g>
        )}

        {/* Robot Head Body */}
        <rect
          x="18"
          y="24"
          width="64"
          height="54"
          rx="20"
          fill={faceColor}
          stroke="#475569"
          strokeWidth="3"
        />

        {/* Decorative side ears/plugs */}
        <rect x="12" y="42" width="6" height="18" rx="3" fill="#64748b" />
        <rect x="82" y="42" width="6" height="18" rx="3" fill="#64748b" />

        {/* Visor Area */}
        <rect
          x="24"
          y="32"
          width="52"
          height="32"
          rx="12"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Grid Overlay inside visor */}
        <pattern id="grid" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M 4 0 L 0 0 0 4" fill="none" stroke="#1e293b" strokeWidth="0.5" />
        </pattern>
        <rect x="25" y="33" width="50" height="30" rx="11" fill="url(#grid)" opacity="0.4" />

        {/* Eyes State Engine */}
        <g>
          {blink ? (
            // Blinking eyes: flat lines
            <g>
              <line x1="32" y1="48" x2="44" y2="48" stroke={visorColor} strokeWidth="4.5" strokeLinecap="round" />
              <line x1="56" y1="48" x2="68" y2="48" stroke={visorColor} strokeWidth="4.5" strokeLinecap="round" />
            </g>
          ) : state === 'thinking' ? (
            // Thinking: Spinning glowing circles/arcs
            <g className="animate-spin origin-[50px_48px]">
              <circle
                cx="38"
                cy="48"
                r="6"
                stroke={visorColor}
                strokeWidth="3.5"
                strokeDasharray="18 10"
                fill="none"
              />
              <circle
                cx="62"
                cy="48"
                r="6"
                stroke={visorColor}
                strokeWidth="3.5"
                strokeDasharray="18 10"
                fill="none"
              />
            </g>
          ) : state === 'happy' ? (
            // Happy: Upward smiley arcs ^_^
            <g>
              <path
                d="M32 51 Q38 43 44 51"
                stroke={visorColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M56 51 Q62 43 68 51"
                stroke={visorColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ) : state === 'sad' ? (
            // Sad: Downward worried arcs
            <g>
              <path
                d="M32 45 Q38 52 44 45"
                stroke={visorColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M56 45 Q62 52 68 45"
                stroke={visorColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ) : (
            // Idle Normal: Solid round eyes with small shine
            <g>
              {difficulty === 'impossible' ? (
                // Impossible: Crosshair target eyes
                <g>
                  <circle cx="38" cy="48" r="5" fill="none" stroke="#ef4444" strokeWidth="2" />
                  <path d="M38 41 V55 M31 48 H45" stroke="#ef4444" strokeWidth="1.5" />
                  <circle cx="62" cy="48" r="5" fill="none" stroke="#ef4444" strokeWidth="2" />
                  <path d="M62 41 V55 M55 48 H69" stroke="#ef4444" strokeWidth="1.5" />
                </g>
              ) : (
                <g>
                  <circle cx="38" cy="48" r="6" fill={visorColor} style={{ filter: `drop-shadow(0 0 3px ${visorColor})` }} />
                  <circle cx="36" cy="46" r="1.8" fill="#ffffff" />
                  <circle cx="62" cy="48" r="6" fill={visorColor} style={{ filter: `drop-shadow(0 0 3px ${visorColor})` }} />
                  <circle cx="60" cy="46" r="1.8" fill="#ffffff" />
                </g>
              )}
            </g>
          )}
        </g>

        {/* Mouth/LED panel */}
        <g>
          {state === 'thinking' ? (
            // Waves/Dots
            <line
              x1="40"
              y1="68"
              x2="60"
              y2="68"
              stroke={visorColor}
              strokeWidth="2.5"
              strokeDasharray="3 3"
              className="animate-pulse"
            />
          ) : state === 'happy' ? (
            // Smiley open mouth
            <path d="M43 65 Q50 72 57 65" stroke={visorColor} strokeWidth="3" strokeLinecap="round" fill="none" />
          ) : state === 'sad' ? (
            // Straight line
            <line x1="44" y1="68" x2="56" y2="68" stroke={visorColor} strokeWidth="3" strokeLinecap="round" />
          ) : (
            // Small cute smile
            <path d="M46 66 Q50 69 54 66" stroke={visorColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          )}
        </g>

        {/* Chest Plate / Core light (Boss level indicator) */}
        <rect x="42" y="81" width="16" height="8" rx="2" fill="#334155" />
        <circle
          cx="50"
          cy="85"
          r="2.5"
          fill={state === 'thinking' ? secondaryColor : visorColor}
          className={state === 'thinking' ? 'animate-ping' : ''}
        />
      </svg>

      {/* Subtitles / Challenge text */}
      {state === 'thinking' && (
        <span className="text-xs font-mono font-medium mt-1 animate-pulse tracking-widest text-emerald-400">
          🤖 Thinking...
        </span>
      )}
    </div>
  );
};
