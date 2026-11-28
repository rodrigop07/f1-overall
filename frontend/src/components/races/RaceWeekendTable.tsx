import { Link } from 'react-router-dom';
import type { RaceXRayDriverRow } from '../../types/f1';
import { CountryFlag } from '../CountryFlag';
import { DriverAvatar } from '../DriverAvatar';
import { OverallBadge } from '../OverallBadge';
import { HygieneStatusBadge } from '../ui/StatusBadge';
import { SurfacePanel } from '../ui/SurfacePanel';

interface RaceWeekendTableProps {
  drivers: RaceXRayDriverRow[];
}

export function RaceWeekendTable({ drivers }: RaceWeekendTableProps) {
  return (
    <SurfacePanel
      noPadding
      title="Ranking de Performance Isolada do Fim de Semana (Nota FDS)"
      description="Ordenado pelo mérito individual descontando força do carro, tráfego, pneus e neutralizações (incluindo Sprint se houver)."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-left text-xs">
          <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Nota FDS
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Piloto
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Grid → Chegada
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Status Higiene
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Δ% Quali
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Δ% Ritmo
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Sprint (SQ / SR)
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Ar Limpo
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Ultrapass.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {drivers.map((d) => (
              <tr key={d.driver_id} className="group transition-colors hover:bg-white/[0.03]">
                <td className="px-4 py-3">
                  <OverallBadge score={Math.round(d.weekend_score)} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <Link
                    to={`/drivers/${d.reference}`}
                    className="focus-ring flex items-center gap-2.5 rounded-md"
                  >
                    <DriverAvatar
                      reference={d.reference}
                      name={d.name}
                      abbreviation={d.abbreviation}
                      teamColor={d.team_color}
                      size="xs"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-[#F4F3EF] transition-colors group-hover:text-white">
                        <CountryFlag
                          countryCode={d.country_code}
                          nationality={d.nationality}
                          size="xs"
                        />
                        <span>{d.name}</span>
                      </div>
                      <div className="text-[11px] text-[#A1A3AD]">{d.team_name}</div>
                    </div>
                  </Link>
                </td>
                <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                  P{d.grid ?? '?'} → {d.finish_pos ? `P${d.finish_pos}` : 'DNF'}
                </td>
                <td className="px-3 py-3">
                  <HygieneStatusBadge status={d.status_category} />
                </td>
                <td className="px-3 py-3 font-mono font-bold tabular-nums">
                  {d.quali_teammate_delta_pct !== null ? (
                    <span
                      className={
                        d.quali_teammate_delta_pct >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'
                      }
                    >
                      {d.quali_teammate_delta_pct >= 0 ? '+' : ''}
                      {d.quali_teammate_delta_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-3 py-3 font-mono font-bold tabular-nums">
                  {d.pace_teammate_delta_pct !== null ? (
                    <span
                      className={
                        d.pace_teammate_delta_pct >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'
                      }
                    >
                      {d.pace_teammate_delta_pct >= 0 ? '+' : ''}
                      {d.pace_teammate_delta_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-[#D4D6DF] tabular-nums">
                  {d.sprint_quali_delta_pct !== null || d.sprint_pace_delta_pct !== null ? (
                    <span>
                      {d.sprint_quali_delta_pct !== null
                        ? `Q:${d.sprint_quali_delta_pct >= 0 ? '+' : ''}${d.sprint_quali_delta_pct.toFixed(2)}% `
                        : ''}
                      {d.sprint_pace_delta_pct !== null
                        ? `R:${d.sprint_pace_delta_pct >= 0 ? '+' : ''}${d.sprint_pace_delta_pct.toFixed(2)}%`
                        : ''}
                    </span>
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                  {d.clean_air_laps}/{d.clean_laps_total}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#D4D6DF] tabular-nums">
                  +{d.on_track_overtakes} / -{d.on_track_overtaken}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SurfacePanel>
  );
}
