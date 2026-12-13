"use client";

import { useTheme } from '@/contexts/ThemeContext';

export function ThemeBackground() {
  const { isDark } = useTheme();

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -10,
          overflow: 'hidden',
          background: isDark
            ? 'linear-gradient(175deg,#131a24 0%,#0D1821 55%,#11121d 100%)'
            : 'linear-gradient(175deg,#AEB0C0 0%,#A8A8BC 35%,#A3A0B8 70%,#9E9AB4 100%)',
          transition: 'background 0.8s ease',
        }}
      >
        {/* Atmosphere. Each ground gets its own, never the other's inverted:
            dark is a gold bloom overhead with a black-cherry pool bottom-right;
            light is a cream morning bloom from the same overhead point, settling
            into a faint amethyst pool. Without this, light was a bare gradient
            and read flat next to dark. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: isDark
              ? 'radial-gradient(circle at 50% 13%, rgba(193,154,107,0.14) 0%, rgba(193,154,107,0.04) 28%, transparent 50%), radial-gradient(circle at 80% 85%, rgba(90,0,2,0.08) 0%, transparent 55%)'
              : 'radial-gradient(circle at 50% 13%, rgba(255,248,235,0.26) 0%, rgba(255,248,235,0.09) 28%, transparent 52%), radial-gradient(circle at 80% 85%, rgba(50,14,59,0.07) 0%, transparent 55%)',
            opacity: 1,
            transition: 'background-image 0.8s ease',
          }}
        />
        
        {/* Subtle texture/grain. Light carries a lighter dose than dark: enough to
            break up the banding a large four-stop gradient shows on wide screens,
            not enough to read as noise. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: isDark ? 0.03 : 0.02,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Modern Overlay - extremely subtle to keep it sleek */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -9,
          // Grounding vignette. Dark settles into black; light settles into amethyst,
          // its own depth colour — black here would muddy the lavender.
          background: isDark
            ? 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.1) 100%)'
            : 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(50,14,59,0.07) 100%)',
          transition: 'background 0.8s ease',
          pointerEvents: 'none',
        }}
      />
    </>
  );
}
