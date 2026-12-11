/**
 * Shared luminous winter portrait illustrations (4:5 ratio) used across all 3 Cards
 * whenever the user has not inserted custom photos yet.
 */

function createWinterPortraitSvg(bg1: string, bg2: string, artwork: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400" width="320" height="400">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="vig" cx="50%" cy="46%" r="74%">
      <stop offset="50%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#1a121b" stop-opacity="0.28"/>
    </radialGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg)"/>
  ${artwork}
  <rect width="320" height="400" fill="url(#vig)"/>
</svg>`;

  if (typeof btoa !== 'undefined') {
    try {
      return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
    } catch {
      // Fallback to URI encoding
    }
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SHARED_WINTER_PLACEHOLDERS: string[] = [
  createWinterPortraitSvg(
    '#f6d3b3',
    '#b87d69',
    `<g>
      <circle cx="160" cy="145" r="105" fill="#fff7ed" opacity="0.52"/>
      <circle cx="160" cy="155" r="64" fill="#ffedd5" opacity="0.72"/>
      <path d="M 0,320 Q 100,290 160,315 T 320,305 L 320,400 L 0,400 Z" fill="#f1f5f9" opacity="0.88"/>
      <circle cx="160" cy="190" r="34" fill="#5c3d35"/>
      <path d="M 102,350 Q 112,242 160,234 Q 208,242 218,350 Z" fill="#fef2f2"/>
      <path d="M 128,236 Q 160,264 192,236" stroke="#e11d48" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="72" cy="86" r="14" fill="#fffbeb" opacity="0.48"/>
      <circle cx="250" cy="110" r="18" fill="#fffbeb" opacity="0.42"/>
      <circle cx="96" cy="215" r="4" fill="#fff" opacity="0.9"/>
    </g>`
  ),
  createWinterPortraitSvg(
    '#a34b42',
    '#4a2127',
    `<g>
      <circle cx="160" cy="185" r="120" fill="#fde68a" opacity="0.28"/>
      <polygon points="160,58 72,320 248,320" fill="#1b4332"/>
      <polygon points="160,96 90,275 230,275" fill="#2d6a4f"/>
      <polygon points="160,46 168,62 186,64 172,76 176,94 160,84 144,94 148,76 134,64 152,62" fill="#fef08a"/>
      <circle cx="132" cy="165" r="11" fill="#fde047"/>
      <circle cx="186" cy="190" r="12" fill="#fb7185"/>
      <circle cx="148" cy="238" r="13" fill="#fef9c3"/>
      <circle cx="202" cy="265" r="11" fill="#bae6fd"/>
      <circle cx="115" cy="268" r="12" fill="#fda4af"/>
      <circle cx="74" cy="94" r="18" fill="#fef08a" opacity="0.35"/>
      <circle cx="256" cy="122" r="22" fill="#fed7aa" opacity="0.3"/>
    </g>`
  ),
  createWinterPortraitSvg(
    '#93c5fd',
    '#476b9e',
    `<g>
      <circle cx="220" cy="115" r="56" fill="#fef3c7" opacity="0.88"/>
      <path d="M 0,290 L 95,180 L 185,260 L 265,165 L 320,240 L 320,400 L 0,400 Z" fill="#e2e8f0" opacity="0.9"/>
      <path d="M 0,335 Q 110,305 215,330 T 320,320 L 320,400 L 0,400 Z" fill="#f8fafc"/>
      <circle cx="135" cy="240" r="26" fill="#334155"/>
      <path d="M 96,355 Q 105,272 135,268 Q 165,272 174,355 Z" fill="#fef9c3"/>
      <circle cx="70" cy="95" r="4" fill="#fff" opacity="0.9"/>
      <circle cx="145" cy="70" r="3.5" fill="#fff" opacity="0.85"/>
    </g>`
  ),
  createWinterPortraitSvg(
    '#e8a598',
    '#9e4f58',
    `<g>
      <circle cx="160" cy="195" r="115" fill="#fff1f2" opacity="0.34"/>
      <rect x="86" y="165" width="148" height="132" rx="12" fill="#e11d48"/>
      <rect x="76" y="140" width="168" height="34" rx="8" fill="#f43f5e"/>
      <rect x="142" y="140" width="36" height="157" fill="#fef08a"/>
      <rect x="86" y="216" width="148" height="26" fill="#fef08a"/>
      <path d="M 160,140 C 126,94 86,118 124,140 Z" fill="#fef9c3"/>
      <path d="M 160,140 C 194,94 234,118 196,140 Z" fill="#fef9c3"/>
      <circle cx="72" cy="90" r="15" fill="#fff1f2" opacity="0.45"/>
      <circle cx="248" cy="84" r="18" fill="#fef08a" opacity="0.35"/>
    </g>`
  ),
  createWinterPortraitSvg(
    '#d99b72',
    '#7c4430',
    `<g>
      <circle cx="160" cy="175" r="118" fill="#fef3c7" opacity="0.36"/>
      <path d="M 96,178 L 216,178 L 204,284 Q 156,306 108,284 Z" fill="#fffbeb"/>
      <path d="M 216,196 C 250,196 250,256 210,256" fill="none" stroke="#fffbeb" stroke-width="16" stroke-linecap="round"/>
      <ellipse cx="156" cy="178" rx="60" ry="15" fill="#78350f"/>
      <rect x="122" y="164" width="22" height="16" rx="4" fill="#ffffff"/>
      <rect x="158" y="162" width="22" height="16" rx="4" fill="#ffffff"/>
      <path d="M 136,138 Q 124,114 140,88" stroke="#fffbeb" stroke-width="5" fill="none" opacity="0.72" stroke-linecap="round"/>
      <path d="M 168,134 Q 180,110 166,84" stroke="#fffbeb" stroke-width="5" fill="none" opacity="0.72" stroke-linecap="round"/>
      <circle cx="65" cy="95" r="14" fill="#fef3c7" opacity="0.4"/>
      <circle cx="255" cy="115" r="16" fill="#ffedd5" opacity="0.38"/>
    </g>`
  ),
  createWinterPortraitSvg(
    '#c4b5fd',
    '#6d5b97',
    `<g>
      <circle cx="160" cy="128" r="65" fill="#fef9c3" opacity="0.42"/>
      <path d="M 0,295 Q 110,268 205,292 T 320,282 L 320,400 L 0,400 Z" fill="#f1f5f9"/>
      <rect x="108" y="212" width="104" height="78" fill="#475569"/>
      <polygon points="94,216 160,156 226,216" fill="#f8fafc"/>
      <rect x="140" y="234" width="40" height="36" fill="#fde047"/>
      <circle cx="72" cy="88" r="5" fill="#fff" opacity="0.9"/>
      <circle cx="248" cy="76" r="4" fill="#fff" opacity="0.9"/>
      <circle cx="268" cy="166" r="4.5" fill="#fff" opacity="0.85"/>
    </g>`
  ),
];
