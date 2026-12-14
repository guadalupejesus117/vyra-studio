// Iconos de línea propios (trazo 1.75, 24×24), para no depender de emojis
// que se ven distintos en cada teléfono.

const PATHS: Record<string, string> = {
  arrow: "M7 17 17 7M8 7h9v9",
  right: "M5 12h14M13 6l6 6-6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  up: "M12 19V5M6 11l6-6 6 6",
  check: "M5 12.5 10 17.5 19 7",
  chevronDown: "M6 9l6 6 6-6",
  chevronUp: "M6 15l6-6 6 6",
  alert: "M12 4 2.5 20h19L12 4zM12 10v4.5M12 17.5v.01",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z",
  heart: "M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3.5A4.8 4.8 0 0 1 21 11c-2 4.6-9 9-9 9z",
  chat: "M4 5h16v11H9l-5 4V5z",
  share: "M15 5l5 5-5 5M20 10H9a5 5 0 0 0-5 5v4",
  compare: "M8 7 4 12l4 5M16 7l4 5-4 5M4 12h16",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  eyeOff: "M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.2 6.7A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1M9.9 9.9a3 3 0 0 0 4.2 4.2",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5v.01",
  palette: "M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1-2s-.2-2.5 1.5-2.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3zM7.5 12v.01M9.5 7.5v.01M14.5 7.5v.01",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  layers: "M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5",
  film: "M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z",
  instagram: "M4 4h16v16H4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17 7v.01",
  tiktok: "M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.4 5 4.6",
  x: "M4 4l16 16M20 4 4 20",
  telegram: "M21 4 3 11l6 2 2 6 3-4 5 4 2-15zM9 13l9-6",
  dot: "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 16, className = "" }: { name: IconName | string; size?: number; className?: string }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name] ?? PATHS.dot} />
    </svg>
  );
}
