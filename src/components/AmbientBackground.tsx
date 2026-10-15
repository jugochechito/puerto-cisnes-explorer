import { useMemo, type CSSProperties } from "react";

function Leaf({ style }: { style: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="absolute -top-10 text-wood/60"
      style={style}
      aria-hidden="true"
    >
      <path d="M12 2C7 6 4 11 4 15c0 4 3.5 7 8 7s8-3 8-7c0-4-3-9-8-13z" />
      <path d="M12 4v18" stroke="hsl(var(--wood-dark))" strokeWidth="0.6" fill="none" opacity="0.5" />
    </svg>
  );
}

function Swan({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 70" fill="currentColor" className="absolute text-foreground/20" style={style} aria-hidden="true">
      <ellipse cx="55" cy="50" rx="30" ry="15" />
      <path d="M32 50c-10 0-16-11-10-21 5-8-2-15-11-13 7-9 20-9 27 0 6 8 1 18-8 26-2 2-1 6 2 8z" />
      <path d="M9 16 1 14l8-3z" />
    </svg>
  );
}

export default function AmbientBackground() {
  const prefersReducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const leaves = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 20,
        duration: 16 + Math.random() * 12,
        size: 0.9 + Math.random() * 0.9,
      })),
    []
  );

  const fireflies = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: 20 + Math.random() * 70,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 6,
      })),
    []
  );

  const swans = useMemo(
    () => [
      { id: 0, top: 10, delay: 2, duration: 42, scale: 1 },
      { id: 1, top: 18, delay: 18, duration: 55, scale: 0.65 },
    ],
    []
  );

  if (prefersReducedMotion) return null;

  return (
    <div className="fixed inset-0 z-[1] overflow-hidden pointer-events-none" aria-hidden="true">
      {leaves.map((leaf) => (
        <Leaf
          key={`leaf-${leaf.id}`}
          style={{
            left: `${leaf.left}%`,
            width: `${leaf.size}rem`,
            height: `${leaf.size}rem`,
            animation: `leaf-fall ${leaf.duration}s linear ${leaf.delay}s infinite`,
          }}
        />
      ))}

      {fireflies.map((fly) => (
        <span
          key={`firefly-${fly.id}`}
          className="absolute rounded-full bg-wood"
          style={{
            left: `${fly.left}%`,
            top: `${fly.top}%`,
            width: "4px",
            height: "4px",
            boxShadow: "0 0 6px 2px hsl(var(--wood) / 0.9)",
            animation: `firefly-float ${fly.duration}s ease-in-out ${fly.delay}s infinite`,
          }}
        />
      ))}

      {swans.map((swan) => (
        <Swan
          key={`swan-${swan.id}`}
          style={{
            top: `${swan.top}%`,
            width: `${5 * swan.scale}rem`,
            height: `${3.5 * swan.scale}rem`,
            animation: `swan-glide ${swan.duration}s linear ${swan.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
