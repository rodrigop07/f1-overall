import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import type { EqualMachineryResponse, SeasonMeta } from '../../types/f1';
import { DriverAvatar } from '../DriverAvatar';
import { CardGridSkeleton } from '../ui/SkeletonBlock';
import { SurfacePanel } from '../ui/SurfacePanel';

const QUICK_EQUAL_YEARS = [2026, 2024, 2021, 2012, 2008, 1994, 1988];

interface EqualMachineryViewProps {
  seasons: SeasonMeta[];
  equalYear: number;
  onEqualYearChange: (year: number) => void;
  excludeMechDnf: boolean;
  onExcludeMechDnfChange: (checked: boolean) => void;
  equalLoading: boolean;
  equalData: EqualMachineryResponse | null;
}

export function EqualMachineryView({
  seasons,
  equalYear,
  onEqualYearChange,
  excludeMechDnf,
  onExcludeMechDnfChange,
  equalLoading,
  equalData,
}: EqualMachineryViewProps) {
  return (
    <div className="space-y-6">
      <SurfacePanel className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="whatif-equal-year" className="text-xs font-semibold text-[#D4D6DF]">
            Temporada:
          </label>
          <select
            id="whatif-equal-year"
            value={equalYear}
            onChange={(e) => onEqualYearChange(Number(e.target.value))}
            aria-label="Selecionar temporada em carros iguais"
            className="focus-ring rounded-lg border border-white/[0.12] bg-[#0A0A0C] px-3.5 py-2 font-mono text-sm font-bold text-[#F4F3EF]"
          >
            {seasons.map((s) => (
              <option key={s.year} value={s.year}>
                {s.year}
              </option>
            ))}
          </select>
          <div className="hidden sm:flex flex-wrap gap-1.5">
            {QUICK_EQUAL_YEARS.map((yr) => {
              const active = equalYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onEqualYearChange(yr)}
                  className={`focus-ring rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F4F3EF] text-[#0A0A0C]'
                      : 'border border-white/[0.08] bg-[#191B21] text-[#D4D6DF] hover:border-white/[0.18]'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#D4D6DF]">
          <input
            type="checkbox"
            checked={excludeMechDnf}
            onChange={(e) => onExcludeMechDnfChange(e.target.checked)}
            className="focus-ring h-4 w-4 accent-[#E11D2E]"
          />
          <span>
            Neutralizar DNFs mecânicos (estimativa pura de ritmo quando o carro quebrou)
          </span>
        </label>
      </SurfacePanel>

      {equalLoading && <CardGridSkeleton count={2} heightClass="h-32" />}

      {!equalLoading && equalData && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {equalData.actual_champion && (
              <div className="rounded-xl border border-white/[0.08] bg-[#121317] p-5">
                <div className="text-xs font-semibold text-[#A1A3AD]">
                  Campeão Real da Pista ({equalData.year})
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="truncate font-display text-3xl font-bold tracking-tight text-[#F4F3EF]">
                      {equalData.actual_champion.name}
                    </div>
                    <div className="text-xs text-[#A1A3AD]">
                      {equalData.actual_champion.team_name} ·{' '}
                      {equalData.actual_champion.actual_wins} vitórias
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-display text-3xl font-bold text-[#F4F3EF] tabular-nums leading-none">
                      {equalData.actual_champion.actual_points}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#A1A3AD]">PTS REAIS</div>
                  </div>
                </div>
              </div>
            )}

            {equalData.equal_champion && (
              <div className="rounded-xl border border-[#D9A74A]/35 bg-[#D9A74A]/[0.07] p-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D9A74A]">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Campeão em Carros Iguais ({equalData.year})</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="truncate font-display text-3xl font-bold tracking-tight text-[#F4F3EF]">
                      {equalData.equal_champion.name}
                    </div>
                    <div className="text-xs text-[#E5C07B]">
                      {equalData.equal_champion.team_name} ·{' '}
                      {equalData.equal_champion.equal_wins} vitórias virtuais
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-display text-3xl font-bold text-[#D9A74A] tabular-nums leading-none">
                      {equalData.equal_champion.equal_points}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#E5C07B]">PTS IGUAIS</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <SurfacePanel noPadding>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Pos Igual
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Piloto
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pts Iguais
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Vitórias (Igual)
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pódios (Igual)
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pos Real
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pts Reais
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Saldo Pos.
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {equalData.standings.map((row) => (
                    <tr key={row.driver_id} className="group transition-colors hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-mono font-bold text-[#F4F3EF] tabular-nums">
                        {row.equal_pos}º
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/drivers/${row.reference}`}
                          className="focus-ring flex items-center gap-2.5 rounded-md"
                        >
                          <DriverAvatar
                            reference={row.reference}
                            name={row.name}
                            teamColor={row.team_color}
                            size="xs"
                          />
                          <div>
                            <div className="font-semibold text-[#F4F3EF] transition-colors group-hover:text-white">
                              {row.name}
                            </div>
                            <div className="text-[11px] text-[#A1A3AD]">{row.team_name}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-[#D9A74A] tabular-nums">
                        {row.equal_points}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {row.equal_wins}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                        {row.equal_podiums}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#A1A3AD] tabular-nums">
                        {row.actual_pos}º
                      </td>
                      <td className="px-3 py-3 font-mono text-[#A1A3AD] tabular-nums">
                        {row.actual_points}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                        {row.pos_delta > 0 ? (
                          <span className="rounded border border-[#2DD4BF]/25 bg-[#2DD4BF]/12 px-2 py-0.5 text-[#2DD4BF]">
                            +{row.pos_delta}
                          </span>
                        ) : row.pos_delta < 0 ? (
                          <span className="rounded border border-[#E11D2E]/30 bg-[#E11D2E]/15 px-2 py-0.5 text-[#FB7185]">
                            {row.pos_delta}
                          </span>
                        ) : (
                          <span className="text-[#A1A3AD]">=</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SurfacePanel>
        </>
      )}
    </div>
  );
}
