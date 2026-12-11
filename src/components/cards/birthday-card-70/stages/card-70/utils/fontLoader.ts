import { useEffect, useState } from 'react';

const FONT_LINK_ID = 'bc70-birthday-google-fonts';
const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Charm:ital,wght@0,400;0,700;1,400;1,700&family=Dancing+Script:wght@500;600;700&family=Fredoka:wght@600;700&family=Playfair+Display:ital,wght@0,700;1,600&family=Quicksand:wght@500;600;700&display=swap';

let fontRequested = false;

export function ensureCard70FontsInjected(): void {
  if (typeof document === 'undefined' || fontRequested) return;
  fontRequested = true;

  if (!document.getElementById(FONT_LINK_ID)) {
    const link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS_HREF;
    document.head.appendChild(link);
  }
}

export function useCard70FontsReady(): number {
  const [rev, setRev] = useState(0);

  useEffect(() => {
    ensureCard70FontsInjected();
    if (typeof document === 'undefined' || !('fonts' in document) || !document.fonts) {
      return;
    }

    let cancelled = false;
    const specs = [
      '600 32px "Dancing Script"',
      '800 48px "Baloo 2"',
      '700 48px "Fredoka"',
      '700 36px "Playfair Display"',
      '400 24px "Charm"',
      '700 16px "Quicksand"',
    ];

    Promise.allSettled(specs.map((s) => document.fonts.load(s))).then(() => {
      if (!cancelled) setRev((v) => v + 1);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return rev;
}
