import type { LucideIcon } from 'lucide-react';
import { SurfacePanel } from '../ui/SurfacePanel';

interface PillarPair {
  label: string;
  a: number;
  b: number;
}

interface SpecialtyPair {
  label: string;
  a: number;
  b: number;
  icon: LucideIcon;
}

interface ComparePillarBreakdownProps {
  pillarCompare: PillarPair[];
  specialties: SpecialtyPair[];
}

export function ComparePillarBreakdown({
  pillarCompare,
  specialties,
}: ComparePillarBreakdownProps) {
  return (
    <>
      <SurfacePanel title="Comparação Pilar por Pilar">
        <div className="space-y-4">
          {pillarCompare.map((p) => {
            const diff = p.a - p.b;
            const aWins = diff > 0.05;
            const bWins = diff < -0.05;
            return (
              <div key={p.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      aWins ? 'text-[#FB7185]' : 'text-[#D4D6DF]'
                    }`}
                  >
                    {p.a.toFixed(1)}
                  </span>
                  <span className="font-semibold text-[#F4F3EF] text-center">
                    {p.label}{' '}
                    <span className="font-mono text-[11px] text-[#A1A3AD] tabular-nums">
                      ({diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)})
                    </span>
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      bWins ? 'text-[#38BDF8]' : 'text-[#D4D6DF]'
                    }`}
                  >
                    {p.b.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex h-2.5 justify-end overflow-hidden rounded-l-full bg-[#23262F]">
                    <div
                      className="h-full rounded-l-full bg-[#E11D2E] transition-all duration-300"
                      style={{
                        width: `${Math.max(4, Math.min(100, ((p.a - 60) / 39) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-r-full bg-[#23262F]">
                    <div
                      className="h-full rounded-r-full bg-[#38BDF8] transition-all duration-300"
                      style={{
                        width: `${Math.max(4, Math.min(100, ((p.b - 60) / 39) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SurfacePanel>

      <SurfacePanel title="Especialidades Contextuais">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {specialties.map(({ label, a, b, icon: Icon }) => (
            <div
              key={label}
              className="rounded-lg border border-white/[0.07] bg-[#0D0E12] p-3.5 text-xs"
            >
              <div className="flex items-center gap-1.5 font-semibold text-[#D4D6DF]">
                <Icon className="h-3.5 w-3.5 text-[#A1A3AD]" aria-hidden="true" />
                <span>{label}</span>
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-base font-bold tabular-nums">
                <span className={a >= b ? 'text-[#FB7185]' : 'text-[#A1A3AD]'}>
                  {a.toFixed(1)}
                </span>
                <span className="text-[11px] font-normal text-[#828594]">vs</span>
                <span className={b >= a ? 'text-[#38BDF8]' : 'text-[#A1A3AD]'}>
                  {b.toFixed(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </SurfacePanel>
    </>
  );
}
