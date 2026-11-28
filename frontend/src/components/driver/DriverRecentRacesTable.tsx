import { Link } from 'react-router-dom';
import type { RaceMetricRow } from '../../types/f1';
import { OverallBadge } from '../OverallBadge';
import { CircuitTypeBadge, HygieneStatusBadge, WetBadge } from '../ui/StatusBadge';
import { SurfacePanel } from '../ui/SurfacePanel';

interface DriverRecentRacesTableProps {
  recentRaces: RaceMetricRow[];
}

export function DriverRecentRacesTable({ recentRaces }: DriverRecentRacesTableProps) {
  if (recentRaces.length === 0) return null;

  return (
    <SurfacePanel noPadding title="Últimos GPs Analisados">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                GP
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Equipe
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Grid → Chegada
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Nota FDS
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Status Higiene
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Sessão Quali
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Ar Limpo
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Δ Ritmo Comp.
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Ultrapassagens
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {recentRaces.map((r) => (
              <tr key={r.round_id} className="transition-colors hover:bg-white/[0.03]">
                <td className="px-4 py-2.5 font-medium text-[#F4F3EF]">
                  <Link
                    to={`/races/${r.year}/${r.round_number}`}
                    className="focus-ring inline-flex flex-wrap items-center gap-1.5 rounded hover:text-[#FB7185] transition-colors"
                  >
                    <span className="font-mono text-[#A1A3AD] tabular-nums">{r.year}</span>
                    <span>{r.round_name}</span>
                    <CircuitTypeBadge circuitType={r.circuit_type} compact />
                    {r.is_wet_race === 1 && <WetBadge />}
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-[#D4D6DF]">{r.team_name}</td>
                <td className="px-3 py-2.5 font-mono text-[#F4F3EF] tabular-nums">
                  P{r.grid ?? '?'} → {r.finish_pos ? `P${r.finish_pos}` : 'DNF'}
                </td>
                <td className="px-3 py-2.5">
                  {r.weekend_score !== null && r.weekend_score !== undefined ? (
                    <OverallBadge score={Math.round(r.weekend_score)} size="sm" />
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <HygieneStatusBadge status={r.status_category} detailed />
                </td>
                <td className="px-3 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                  {r.quali_session_used ?? '—'}
                  {r.quali_teammate_delta_pct !== null && (
                    <span
                      className={`ml-1.5 ${
                        r.quali_teammate_delta_pct >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'
                      }`}
                    >
                      ({r.quali_teammate_delta_pct >= 0 ? '+' : ''}
                      {r.quali_teammate_delta_pct.toFixed(2)}%)
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                  {r.clean_air_laps}/{r.clean_laps_total}
                </td>
                <td className="px-3 py-2.5 font-mono tabular-nums">
                  {r.pace_teammate_delta_pct !== null ? (
                    <span
                      className={
                        r.pace_teammate_delta_pct >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'
                      }
                    >
                      {r.pace_teammate_delta_pct >= 0 ? '+' : ''}
                      {r.pace_teammate_delta_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                  +{r.on_track_overtakes} / -{r.on_track_overtaken}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SurfacePanel>
  );
}
