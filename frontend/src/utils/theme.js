import { flushSync } from 'react-dom';

const THEME_KEY = 'hairai_theme';

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

/**
 * Toggles light/dark mode with an expanding water-ripple clip-path animation
 * originating from the clicked button coordinates.
 */
export function toggleThemeWithRipple(event, currentTheme, onThemeApplied) {
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  const rect = event?.currentTarget?.getBoundingClientRect?.();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 28;

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Subtle concentric water wave ring at click origin
  const spawnWaterRing = () => {
    const ring = document.createElement('span');
    ring.className = 'theme-water-ring';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.setProperty('--ripple-size', `${endRadius * 2}px`);
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 750);
  };

  if (
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    spawnWaterRing();
    const transition = document.startViewTransition(() => {
      applyTheme(nextTheme);
      if (onThemeApplied) {
        flushSync(() => {
          onThemeApplied(nextTheme);
        });
      }
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 650,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});
  } else {
    spawnWaterRing();
    applyTheme(nextTheme);
    onThemeApplied?.(nextTheme);
  }

  return nextTheme;
}
