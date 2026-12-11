"use client";

import React, { useMemo } from 'react';
import type { Card70SyncedConfig } from '../../../config';
import type { Card70Phase } from '../utils/card70Math';

export interface DecorStickersLayerProps {
  config: Card70SyncedConfig;
  phase: Card70Phase;
  isPaused: boolean;
  reducedMotion: boolean;
  headlineKey: number;
}

const SPARKLES = [
  { left: '15.5%', top: '8.5%', size: 13, kind: 'star4', delay: '0s', dur: '3.0s' },
  { left: '28.5%', top: '24.5%', size: 15, kind: 'ast6', delay: '0.7s', dur: '3.6s' },
  { left: '33%', top: '31%', size: 10, kind: 'star4', delay: '1.2s', dur: '2.8s' },
  { left: '26.5%', top: '84.5%', size: 12, kind: 'star4', delay: '0.4s', dur: '3.4s' },
  { left: '2.2%', top: '93%', size: 11, kind: 'star4', delay: '1.6s', dur: '3.2s' },
  { left: '80.8%', top: '4.5%', size: 12, kind: 'star4', delay: '0.9s', dur: '3.1s' },
  { left: '87.2%', top: '16.5%', size: 15, kind: 'ast6', delay: '1.8s', dur: '3.7s' },
];

export const DecorStickersLayer: React.FC<DecorStickersLayerProps> = ({
  config,
  phase,
  isPaused,
  reducedMotion,
  headlineKey,
}) => {
  const showIntro = phase === 'cube' || phase === 'focus';
  const showCakeHeadline =
    phase === 'cake' ||
    phase === 'blowing' ||
    phase === 'cutting' ||
    phase === 'splitting' ||
    phase === 'letter' ||
    phase === 'closing' ||
    phase === 'celebrate';

  const topChars = useMemo(() => Array.from(config.cakeHeadlineTop), [config.cakeHeadlineTop]);
  const bottomChars = useMemo(
    () => Array.from(config.cakeHeadlineBottom),
    [config.cakeHeadlineBottom]
  );

  const hatDelayMs = reducedMotion ? 0 : (topChars.length + bottomChars.length) * 52 + 110;

  return (
    <div
      className={`bc70-backdrop-layer ${isPaused ? 'bc70-is-paused' : ''}`}
      style={
        {
          background: `radial-gradient(circle at 50% 48%, ${config.backdropCenterColor} 0%, ${config.backdropEdgeColor} 100%)`,
          '--bc70-headline': config.headlineColor,
          '--bc70-outline': config.headlineOutlineColor,
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      {config.showDecorStickers && (
        <>
          <svg className="bc70-bunting-left" viewBox="0 0 280 120" fill="none">
            <path d="M -6 88 Q 128 74 266 -4" stroke="#d99a6c" strokeWidth="2.5" fill="none" />
            {[
              { x: 10, y: 84, a: -6 },
              { x: 46, y: 79, a: -10 },
              { x: 82, y: 70, a: -14 },
              { x: 118, y: 58, a: -18 },
              { x: 152, y: 44, a: -22 },
              { x: 186, y: 27, a: -25 },
              { x: 218, y: 9, a: -28 },
            ].map((flag, i) => (
              <g key={i} transform={`translate(${flag.x}, ${flag.y}) rotate(${flag.a})`}>
                <polygon
                  points="-13,0 13,0 0,32"
                  fill={i % 2 === 0 ? config.buntingColorA : config.buntingColorB}
                />
                <circle cx="-3" cy="9" r="1.6" fill="rgba(255,255,255,0.45)" />
                <circle cx="4" cy="13" r="1.5" fill="rgba(255,255,255,0.45)" />
                <circle cx="-1" cy="20" r="1.4" fill="rgba(255,255,255,0.45)" />
              </g>
            ))}
          </svg>

          <svg className="bc70-bunting-right" viewBox="0 0 280 120" fill="none">
            <path d="M 14 -4 Q 152 74 286 88" stroke="#d99a6c" strokeWidth="2.5" fill="none" />
            {[
              { x: 62, y: 9, a: 28 },
              { x: 94, y: 27, a: 25 },
              { x: 128, y: 44, a: 22 },
              { x: 162, y: 58, a: 18 },
              { x: 198, y: 70, a: 14 },
              { x: 234, y: 79, a: 10 },
              { x: 270, y: 84, a: 6 },
            ].map((flag, i) => (
              <g key={i} transform={`translate(${flag.x}, ${flag.y}) rotate(${flag.a})`}>
                <polygon
                  points="-13,0 13,0 0,32"
                  fill={i % 2 === 0 ? config.buntingColorB : config.buntingColorA}
                />
                <circle cx="-3" cy="9" r="1.6" fill="rgba(255,255,255,0.45)" />
                <circle cx="4" cy="13" r="1.5" fill="rgba(255,255,255,0.45)" />
                <circle cx="-1" cy="20" r="1.4" fill="rgba(255,255,255,0.45)" />
              </g>
            ))}
          </svg>

          {/* Sticker 1: Vertical tilted Happy Birthday label (hidden on narrow mobile to protect headline) */}
          <div
            className="bc70-sticker bc70-st-1 bc70-st-hide-mobile"
            style={
              {
                '--r': '102deg',
                '--dur': '5.2s',
                '--delay': '-0.6s',
              } as React.CSSProperties
            }
          >
            <div className="bc70-st-1-text">
              Happy
              <br />
              Birthday
            </div>
          </div>

          {/* Sticker 2: Red triple lightning bolts */}
          <svg
            className="bc70-sticker bc70-st-2"
            viewBox="0 0 64 50"
            style={{ '--r': '-8deg', '--dur': '4.4s', '--delay': '-1.1s' } as React.CSSProperties}
          >
            <g fill="#1d2432" transform="translate(8,26)">
              <rect x="-7" y="-2" width="14" height="4" rx="2" />
              <rect x="-7" y="-2" width="14" height="4" rx="2" transform="rotate(60)" />
              <rect x="-7" y="-2" width="14" height="4" rx="2" transform="rotate(120)" />
            </g>
            <path d="M22 6 L16 24 L23 24 L17 42 L31 19 L23 19 Z" fill="#a82838" stroke="#fff" strokeWidth="1.5" />
            <path d="M37 4 L30 23 L37 23 L30 44 L46 18 L38 18 Z" fill="#c13344" stroke="#fff" strokeWidth="1.5" />
            <path d="M51 11 L45 27 L51 27 L45 43 L59 22 L52 22 Z" fill="#9c2231" stroke="#fff" strokeWidth="1.5" />
          </svg>

          {/* Sticker 3: Vinyl record */}
          <svg
            className="bc70-sticker bc70-st-3"
            viewBox="0 0 64 64"
            style={{ '--r': '-12deg', '--dur': '5.6s', '--delay': '-2.2s' } as React.CSSProperties}
          >
            <circle cx="32" cy="32" r="28" fill="#1e1c21" stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="21" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
            <circle cx="32" cy="32" r="15" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <circle cx="32" cy="32" r="8" fill="#efe6df" />
            <circle cx="32" cy="32" r="2.2" fill="#1e1c21" />
            <polygon points="32,9 34,14 39,14 35,17 36,22 32,19 28,22 29,17 25,14 30,14" fill="#c8283b" />
            <circle cx="15" cy="36" r="4.5" fill="#f3e6e2" />
            <circle cx="48" cy="37" r="4" fill="#d94458" />
          </svg>

          {/* Sticker 4: White Happy Birthday envelope/note (hidden on narrow mobile to keep cake clear) */}
          <svg
            className="bc70-sticker bc70-st-4 bc70-st-hide-mobile"
            viewBox="0 0 68 68"
            style={{ '--r': '-18deg', '--dur': '4.8s', '--delay': '-1.8s' } as React.CSSProperties}
          >
            <path d="M8 24 L34 6 L60 24 L60 58 L8 58 Z" fill="#eef1f5" stroke="#ffffff" strokeWidth="2" />
            <path d="M8 24 L34 40 L60 24" fill="none" stroke="#d5dde6" strokeWidth="1.5" />
            <text x="34" y="33" textAnchor="middle" fontSize="7.2" fontWeight="700" fill="#46353a" fontFamily="Quicksand, sans-serif">
              HAPPY
            </text>
            <text x="34" y="42" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#46353a" fontFamily="Quicksand, sans-serif">
              BIRTH
            </text>
            <text x="34" y="50" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#46353a" fontFamily="Quicksand, sans-serif">
              DAY
            </text>
            <circle cx="17" cy="34" r="1.5" fill="#d9536f" />
            <circle cx="51" cy="32" r="1.5" fill="#d9536f" />
            <circle cx="20" cy="49" r="1.4" fill="#6398c9" />
            <circle cx="49" cy="48" r="1.4" fill="#eab354" />
          </svg>

          {/* Sticker 5: Mini Birthday Cake */}
          <svg
            className="bc70-sticker bc70-st-5 bc70-st-hide-mobile"
            viewBox="0 0 64 64"
            style={{ '--r': '-6deg', '--dur': '4.2s', '--delay': '-0.9s' } as React.CSSProperties}
          >
            <ellipse cx="32" cy="50" rx="22" ry="7" fill="#b79f96" />
            <rect x="14" y="34" width="36" height="15" rx="5" fill="#e9dcd4" />
            <ellipse cx="32" cy="34" rx="18" ry="6" fill="#f7efe9" />
            <path d="M14 37 Q20 42 26 37 Q32 42 38 37 Q44 42 50 37" stroke="#d88496" strokeWidth="2.2" fill="none" />
            {[22, 28, 35, 41].map((cx, i) => (
              <g key={i}>
                <rect x={cx - 1.2} y="20" width="2.4" height="12" rx="1" fill="#f2a6b6" />
                <ellipse cx={cx} cy="17.5" rx="1.8" ry="3.2" fill="#ff9f3f" />
              </g>
            ))}
          </svg>

          {/* Sticker 6: Twin burgundy stars */}
          <svg
            className="bc70-sticker bc70-st-6"
            viewBox="0 0 74 64"
            style={{ '--r': '-8deg', '--dur': '5.0s', '--delay': '-2.5s' } as React.CSSProperties}
          >
            <polygon
              points="23,6 28,18 41,18 31,26 35,38 23,31 11,38 15,26 5,18 18,18"
              fill="#8f1d32"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <polygon
              points="47,20 52,32 65,32 55,40 59,52 47,45 35,52 39,40 29,32 42,32"
              fill="#9e243a"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>

          {/* Sticker 7: Glossy crimson lips kiss */}
          <svg
            className="bc70-sticker bc70-st-7"
            viewBox="0 0 70 46"
            style={{ '--r': '5deg', '--dur': '4.7s', '--delay': '-1.3s' } as React.CSSProperties}
          >
            <path
              d="M6 22 C16 8, 28 11, 35 16 C42 11, 54 8, 64 22 C54 37, 42 39, 35 37 C28 39, 16 37, 6 22 Z"
              fill="#9a2028"
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <path d="M12 22 Q35 26 58 22" stroke="#530d12" strokeWidth="2.2" fill="none" />
            <ellipse cx="26" cy="17" rx="6" ry="2" fill="rgba(255,255,255,0.45)" />
            <ellipse cx="44" cy="29" rx="7" ry="2" fill="rgba(255,255,255,0.35)" />
          </svg>

          {/* Sticker 8: Mini electric guitar */}
          <svg
            className="bc70-sticker bc70-st-8 bc70-st-hide-mobile"
            viewBox="0 0 64 64"
            style={{ '--r': '38deg', '--dur': '5.1s', '--delay': '-0.4s' } as React.CSSProperties}
          >
            <rect x="29" y="6" width="5" height="28" rx="2" fill="#e5c9a8" stroke="#fff" strokeWidth="1.5" />
            <path
              d="M21 34 C14 38, 14 55, 26 57 L38 57 C49 55, 49 39, 41 34 L36 30 L27 30 Z"
              fill="#b42a34"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path d="M27 36 L35 36 L36 47 L26 47 Z" fill="#f7efe8" />
            <circle cx="31.5" cy="4" r="3.5" fill="#d9a87e" />
          </svg>

          {/* Sticker 9: Monochrome hand with camera & red flash */}
          <svg
            className="bc70-sticker bc70-st-9"
            viewBox="0 0 72 72"
            style={{ '--r': '-12deg', '--dur': '4.5s', '--delay': '-2.0s' } as React.CSSProperties}
          >
            <path d="M36 42 L48 64 L58 58 L46 38 Z" fill="#6b6b6f" />
            <rect x="14" y="18" width="42" height="28" rx="4" fill="#2b2c32" stroke="#ffffff" strokeWidth="1.8" />
            <rect x="22" y="13" width="12" height="6" rx="2" fill="#3f4149" />
            <circle cx="38" cy="32" r="10" fill="#18191e" stroke="#9ea2ad" strokeWidth="2" />
            <polygon
              points="38,20 40,28 48,25 42,32 49,37 40,36 38,44 35,36 27,37 33,32 28,25 35,28"
              fill="#e03a3e"
            />
          </svg>

          {/* Sticker 10: Sketchy red heart outline */}
          <svg
            className="bc70-sticker bc70-st-10"
            viewBox="0 0 64 60"
            style={{ '--r': '-10deg', '--dur': '4.3s', '--delay': '-1.5s' } as React.CSSProperties}
          >
            <path
              d="M32 50 C14 38, 7 25, 11 15 C15 7, 26 7, 32 17 C38 7, 49 7, 53 15 C57 25, 50 38, 32 50 Z"
              fill="none"
              stroke="#c92e3b"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M32 48 C16 37, 10 25, 14 16 C17 9, 26 9, 32 18"
              fill="none"
              stroke="#de4956"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          {/* Twinkle 4-point stars & 6-point asterisks */}
          {SPARKLES.map((sp, i) => (
            <svg
              key={i}
              className="bc70-sparkle"
              viewBox="0 0 24 24"
              style={
                {
                  left: sp.left,
                  top: sp.top,
                  width: `${sp.size}px`,
                  height: `${sp.size}px`,
                  '--dur': sp.dur,
                  '--delay': sp.delay,
                } as React.CSSProperties
              }
            >
              {sp.kind === 'star4' ? (
                <path
                  d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
                  fill="#192130"
                />
              ) : (
                <g fill="#192130" transform="translate(12,12)">
                  <rect x="-8" y="-2.2" width="16" height="4.4" rx="2.2" />
                  <rect x="-8" y="-2.2" width="16" height="4.4" rx="2.2" transform="rotate(60)" />
                  <rect x="-8" y="-2.2" width="16" height="4.4" rx="2.2" transform="rotate(120)" />
                </g>
              )}
            </svg>
          ))}
        </>
      )}

      {showIntro && (
        <h1
          className={`bc70-intro-title ${phase === 'focus' ? 'is-hidden' : ''}`}
          style={{ color: config.introTextColor }}
        >
          {config.introTitle}
        </h1>
      )}

      {showCakeHeadline && (
        <div key={headlineKey} className="bc70-cake-headline-wrap">
          <div className="bc70-cake-headline-row">
            {topChars.map((ch, idx) => (
              <span
                key={`t-${idx}`}
                className={`bc70-headline-char ${ch === ' ' ? 'is-space' : ''}`}
                style={{
                  animationDelay: reducedMotion ? '0ms' : `${idx * 52}ms`,
                }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}

            {config.showPartyHat && (
              <svg
                className="bc70-party-hat"
                viewBox="0 0 64 80"
                style={{ animationDelay: `${hatDelayMs}ms` }}
              >
                <defs>
                  <linearGradient id="bc70HatGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c6223a" />
                    <stop offset="55%" stopColor="#991328" />
                    <stop offset="100%" stopColor="#650918" />
                  </linearGradient>
                </defs>
                <path d="M32 16 L8 72 Q32 78 56 72 Z" fill="url(#bc70HatGrad)" />
                {[
                  [31, 30],
                  [25, 42],
                  [36, 40],
                  [20, 54],
                  [30, 52],
                  [42, 54],
                  [15, 65],
                  [26, 63],
                  [37, 65],
                  [48, 66],
                ].map(([cx, cy], gi) => (
                  <circle
                    key={gi}
                    cx={cx}
                    cy={cy}
                    r={gi % 2 === 0 ? 1.8 : 1.3}
                    fill={gi % 3 === 0 ? '#ffd7de' : '#ff8ca1'}
                  />
                ))}
                <polygon
                  points="32,2 34.5,8.5 41.5,8.5 36,12.5 38,19 32,15 26,19 28,12.5 22.5,8.5 29.5,8.5"
                  fill="#a6192e"
                  stroke="#ffe6ec"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>

          <div className="bc70-cake-headline-row">
            {bottomChars.map((ch, idx) => (
              <span
                key={`b-${idx}`}
                className={`bc70-headline-char ${ch === ' ' ? 'is-space' : ''}`}
                style={{
                  animationDelay: reducedMotion
                    ? '0ms'
                    : `${(topChars.length + idx) * 52}ms`,
                }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
