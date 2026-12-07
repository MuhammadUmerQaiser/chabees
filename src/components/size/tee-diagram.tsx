import { useId } from "react";

/** Flat tee illustration with labelled measurement lines (A–D). */
export function TeeDiagram({ className }: { className?: string }) {
  const titleId = useId();
  return (
    <svg
      viewBox="0 0 320 300"
      className={className}
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>
        How to measure: A chest, B length, C shoulder, D sleeve
      </title>
      <path
        d="M112 20 Q160 48 208 20 L262 40 L310 104 L268 132 L248 110 L248 286 L72 286 L72 110 L52 132 L10 104 L58 40 Z"
        fill="var(--color-bone)"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M112 20 Q160 60 208 20"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
      />

      <g
        stroke="var(--color-gold)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
        fill="none"
      >
        {/* A chest */}
        <line x1="76" y1="128" x2="244" y2="128" />
        {/* B length */}
        <line x1="200" y1="30" x2="200" y2="282" />
        {/* C shoulder */}
        <line x1="60" y1="46" x2="260" y2="46" />
        {/* D sleeve */}
        <line x1="262" y1="46" x2="290" y2="116" />
      </g>

      <g
        fontSize="13"
        fontWeight="700"
        fill="var(--color-paper)"
        fontFamily="var(--font-sans)"
        textAnchor="middle"
      >
        {[
          { x: 120, y: 128, l: "A" },
          { x: 200, y: 220, l: "B" },
          { x: 100, y: 46, l: "C" },
          { x: 276, y: 81, l: "D" },
        ].map((p) => (
          <g key={p.l}>
            <circle cx={p.x} cy={p.y} r="10" fill="var(--color-ink)" />
            <text x={p.x} y={p.y + 4.5}>
              {p.l}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
