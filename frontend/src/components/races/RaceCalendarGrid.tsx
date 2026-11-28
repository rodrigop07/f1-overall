import { Link } from 'react-router-dom';
import { Calendar, Flame, Trophy } from 'lucide-react';
import type { RaceSummaryRow } from '../../types/f1';
import { CountryFlag } from '../CountryFlag';
import { CircuitTypeBadge, WetBadge } from '../ui/StatusBadge';

interface RaceCalendarGridProps {
  year: number;
  races: RaceSummaryRow[];
}

export function RaceCalendarGrid({ year, races }: RaceCalendarGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {races.map((r) => (
        <Link
          key={r.round_id}
          to={`/races/${year}/${r.round_number}`}
          className="focus-ring group relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#121317] p-5 pl-6 transition-colors duration-150 hover:border-white/[0.18] hover:bg-[#16181F]"
        >
          <span
            className="absolute inset-y-0 left-0 w-[3px] transition-all duration-150 group-hover:w-1"
            style={{ backgroundColor: r.winner_team_color || '#E11D2E' }}
            aria-hidden="true"
          />

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded border border-white/[0.1] bg-[#191B21] px-1.5 py-0.5 font-mono font-bold text-[#F4F3EF]">
                  R{r.round_number}
                </span>
                <CircuitTypeBadge circuitType={r.circuit_type} />
                {r.is_wet_race && <WetBadge />}
              </div>
              <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-[#F4F3EF] transition-colors group-hover:text-white">
                {r.name}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#A1A3AD]">
                <CountryFlag country={r.country} size="xs" />
                <span className="truncate">{r.circuit_name || r.country}</span>
              </p>
            </div>
            {r.date && (
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#A1A3AD] tabular-nums">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <span>{r.date}</span>
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3 text-xs">
            <div className="min-w-0">
              <div className="text-[11px] text-[#A1A3AD]">Vencedor</div>
              <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#F4F3EF] truncate">
                <Trophy className="h-3 w-3 shrink-0 text-[#D9A74A]" aria-hidden="true" />
                <span className="truncate">{r.winner_name ?? '—'}</span>
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[#A1A3AD]">Destaque FDS</div>
              <div className="mt-0.5 flex items-center justify-between gap-1 font-semibold text-[#2DD4BF] truncate">
                <span className="inline-flex items-center gap-1 truncate">
                  <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{r.dotw_name ?? '—'}</span>
                </span>
                {r.dotw_score !== null && (
                  <span className="rounded border border-white/[0.1] bg-[#191B21] px-1.5 py-0 font-mono text-[11px] text-[#F4F3EF] tabular-nums">
                    {r.dotw_score.toFixed(0)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
