import type { Fishbone } from './rcaApi'

function safeText(s: string) {
  return (s || '').slice(0, 40)
}

export function FishboneDiagram({ fishbone }: { fishbone: Fishbone }) {
  // Simple SVG Ishikawa layout (left causes → right problem)
  const topKeys: (keyof Fishbone)[] = ['People', 'Process', 'Technology']
  const bottomKeys: (keyof Fishbone)[] = ['Environment', 'Materials', 'Measurement']

  return (
    <div className="w-full overflow-auto rounded-2xl border border-white/30 bg-white/35 p-4 shadow-sm backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-950/20">
      <svg width="980" height="360" viewBox="0 0 980 360" className="max-w-none">
        {/* spine */}
        <line x1="70" y1="180" x2="910" y2="180" stroke="rgba(99,102,241,0.85)" strokeWidth="4" />
        {/* head */}
        <polygon points="910,180 960,150 960,210" fill="rgba(99,102,241,0.85)" />

        {/* top ribs */}
        {topKeys.map((k, i) => {
          const x = 200 + i * 220
          return (
            <g key={k}>
              <line x1={x} y1="180" x2={x - 90} y2="70" stroke="rgba(148,163,184,0.75)" strokeWidth="3" />
              <text x={x - 110} y={58} fontSize="13" fill="rgba(30,41,59,0.9)" fontWeight="700">
                {k}
              </text>
              {(fishbone[k] || []).slice(0, 5).map((t, idx) => (
                <text
                  key={idx}
                  x={x - 95}
                  y={90 + idx * 18}
                  fontSize="12"
                  fill="rgba(51,65,85,0.9)"
                >
                  • {safeText(t)}
                </text>
              ))}
            </g>
          )
        })}

        {/* bottom ribs */}
        {bottomKeys.map((k, i) => {
          const x = 200 + i * 220
          return (
            <g key={k}>
              <line x1={x} y1="180" x2={x - 90} y2="290" stroke="rgba(148,163,184,0.75)" strokeWidth="3" />
              <text x={x - 110} y={310} fontSize="13" fill="rgba(30,41,59,0.9)" fontWeight="700">
                {k}
              </text>
              {(fishbone[k] || []).slice(0, 5).map((t, idx) => (
                <text
                  key={idx}
                  x={x - 95}
                  y={270 - idx * 18}
                  fontSize="12"
                  fill="rgba(51,65,85,0.9)"
                >
                  • {safeText(t)}
                </text>
              ))}
            </g>
          )
        })}

        <text x="920" y="140" fontSize="12" fill="rgba(100,116,139,0.9)">
          Problem
        </text>
      </svg>
    </div>
  )
}

