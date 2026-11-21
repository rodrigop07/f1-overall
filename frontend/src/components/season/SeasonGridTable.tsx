import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import type { SeasonDriverRating } from '../../types/f1';
import { CountryFlag } from '../CountryFlag';
import { DriverAvatar } from '../DriverAvatar';
import { OverallBadge } from '../OverallBadge';
import { SortableTh } from '../ui/SortableTh';
import { SurfacePanel } from '../ui/SurfacePanel';

export type SeasonSortKey =
  | 'overall_raw'
  | 'pace_ovr'
  | 'quali_ovr'
  | 'consistency_ovr'
  | 'racecraft_ovr'
  | 'experience_ovr'
  | 'car_rating'
  | 'car_delta';

interface SeasonGridTableProps {
  drivers: SeasonDriverRating[];
  teams: string[];
  teamFilter: string;
  onTeamFilterChange: (team: string) => void;
  sortKey: SeasonSortKey;
  sortAsc: boolean;
  onSort: (key: SeasonSortKey) => void;
}

export function SeasonGridTable({
  drivers,
  teams,
  teamFilter,
  onTeamFilterChange,
  sortKey,
  sortAsc,
  onSort,
}: SeasonGridTableProps) {
  return (
    <SurfacePanel
      noPadding
      className="xl:col-span-3"
      title="Classificação Completa do Grid"
      description={`${drivers.length} pilotos na amostra · ordenado por ${sortKey}`}
      headerRight={
        <select
          value={teamFilter}
          onChange={(e) => onTeamFilterChange(e.target.value)}
          aria-label="Filtrar por equipe"
          className="focus-ring rounded-lg border border-white/[0.12] bg-[#0A0A0C] px-3 py-1.5 text-xs font-medium text-[#F4F3EF]"
        >
          <option value="ALL">Todas as equipes</option>
          {teams.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                #
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Piloto
              </th>
              <SortableTh
                label="OVR"
                active={sortKey === 'overall_raw'}
                asc={sortAsc}
                onClick={() => onSort('overall_raw')}
              />
              <SortableTh
                label="RIT"
                active={sortKey === 'pace_ovr'}
                asc={sortAsc}
                onClick={() => onSort('pace_ovr')}
              />
              <SortableTh
                label="CLA"
                active={sortKey === 'quali_ovr'}
                asc={sortAsc}
                onClick={() => onSort('quali_ovr')}
              />
              <SortableTh
                label="CON"
                active={sortKey === 'consistency_ovr'}
                asc={sortAsc}
                onClick={() => onSort('consistency_ovr')}
              />
              <SortableTh
                label="CMB"
                active={sortKey === 'racecraft_ovr'}
                asc={sortAsc}
                onClick={() => onSort('racecraft_ovr')}
              />
              <SortableTh
                label="EXP"
                active={sortKey === 'experience_ovr'}
                asc={sortAsc}
                onClick={() => onSort('experience_ovr')}
              />
              <SortableTh
                label="Carro"
                active={sortKey === 'car_rating'}
                asc={sortAsc}
                onClick={() => onSort('car_rating')}
              />
              <SortableTh
                label="Δ Carro"
                active={sortKey === 'car_delta'}
                asc={sortAsc}
                onClick={() => onSort('car_delta')}
              />
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                GPs
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {drivers.map((d, idx) => (
              <tr
                key={d.driver_id}
                className="group relative transition-colors hover:bg-white/[0.03]"
              >
                <td className="relative px-4 py-3 font-mono font-bold text-[#A1A3AD] tabular-nums">
                  <span
                    className="absolute inset-y-1.5 left-0 w-[2px] rounded-r opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ backgroundColor: d.team_color || '#E11D2E' }}
                    aria-hidden="true"
                  />
                  {sortKey === 'overall_raw' && !sortAsc && teamFilter === 'ALL'
                    ? d.rank
                    : idx + 1}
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
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold text-[#F4F3EF] transition-colors group-hover:text-white">
                        <CountryFlag
                          countryCode={d.country_code}
                          nationality={d.nationality}
                          size="xs"
                        />
                        <span className="truncate">{d.name}</span>
                        {d.shrinkage_weight < 0.7 && (
                          <span
                            title={`Amostra reduzida: Bayesian Shrinkage ativo (${(d.shrinkage_weight * 100).toFixed(0)}% peso observado)`}
                            className="text-[#D9A74A]"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#A1A3AD]">
                        <span>{d.team_name}</span>
                        {d.badges?.[0] && (
                          <span className="hidden sm:inline rounded border border-[#D9A74A]/25 bg-[#D9A74A]/10 px-1.5 py-0 text-[10px] font-medium text-[#D9A74A]">
                            {d.badges[0]}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <OverallBadge score={d.overall} size="sm" />
                    <div className="flex flex-col leading-tight">
                      <span className="font-mono text-[10px] text-[#A1A3AD] tabular-nums">
                        ±{d.overall_ci.toFixed(1)}
                      </span>
                      {d.delta_vs_prev !== null && (
                        <span
                          className={`font-mono text-[10px] font-bold tabular-nums ${
                            d.delta_vs_prev >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'
                          }`}
                        >
                          {d.delta_vs_prev >= 0
                            ? `+${d.delta_vs_prev.toFixed(1)}`
                            : d.delta_vs_prev.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 font-mono font-semibold text-[#F4F3EF] tabular-nums">
                  {d.pace_ovr.toFixed(1)}
                </td>
                <td className="px-3 py-3 font-mono font-semibold text-[#F4F3EF] tabular-nums">
                  {d.quali_ovr.toFixed(1)}
                </td>
                <td className="px-3 py-3 font-mono font-semibold text-[#F4F3EF] tabular-nums">
                  {d.consistency_ovr.toFixed(1)}
                </td>
                <td className="px-3 py-3 font-mono font-semibold text-[#F4F3EF] tabular-nums">
                  {d.racecraft_ovr.toFixed(1)}
                </td>
                <td className="px-3 py-3 font-mono font-semibold text-[#A1A3AD] tabular-nums">
                  {d.experience_ovr.toFixed(1)}
                </td>
                <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                  {d.car_rating.toFixed(1)}
                </td>
                <td className="px-3 py-3 font-mono font-bold tabular-nums">
                  <span className={d.car_delta >= 0 ? 'text-[#2DD4BF]' : 'text-[#D9A74A]'}>
                    {d.car_delta >= 0 ? `+${d.car_delta.toFixed(1)}` : d.car_delta.toFixed(1)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#A1A3AD] tabular-nums">
                  {d.races_count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SurfacePanel>
  );
}
