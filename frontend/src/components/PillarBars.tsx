import { PILLARS } from '../constants/pillars';

interface PillarBarsProps {
  pace: number;
  qualifying: number;
  consistency: number;
  racecraft: number;
  experience: number;
  compact?: boolean;
}

export function PillarBars({
  pace,
  qualifying,
  consistency,
  racecraft,
  experience,
  compact = false,
}: PillarBarsProps) {
  const values: Record<string, number> = {
    pace,
    qualifying,
    consistency,
    racecraft,
    experience,
  };

  if (compact) {
    return (
      <div className="grid grid-cols-5 gap-1.5">
        {PILLARS.map((p) => {
          const val = values[p.key];
          return (
            <div
              key={p.key}
              className="rounded-lg border border-white/[0.07] bg-[#0D0E12] px-1.5 py-1.5 text-center"
              title={`${p.label} (${p.weight}): ${val.toFixed(1)}`}
            >
              <div className="font-mono text-[10px] font-semibold tracking-wider text-[#A1A3AD]">
                {p.abbr}
              </div>
              <div className="font-mono text-sm font-bold text-[#F4F3EF] tabular-nums">
                {Math.round(val)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {PILLARS.map((p) => {
        const val = values[p.key];
        const pct = Math.max(0, Math.min(100, ((val - 60) / 39) * 100));
        return (
          <div key={p.key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#D4D6DF]">
                {p.label}{' '}
                <span className="font-mono text-[11px] text-[#A1A3AD]">({p.weight})</span>
              </span>
              <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">
                {val.toFixed(1)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#23262F]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: p.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
