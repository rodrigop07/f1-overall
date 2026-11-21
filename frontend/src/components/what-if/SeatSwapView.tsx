import { Award, Zap } from 'lucide-react';
import type {
  CarSeasonRating,
  DriverSummary,
  SeasonMeta,
  SeatSwapResponse,
} from '../../types/f1';
import { OverallBadge } from '../OverallBadge';
import { DriverPicker } from '../ui/DriverPicker';
import { MetricTile } from '../ui/MetricTile';
import { SurfacePanel } from '../ui/SurfacePanel';

interface SeatSwapViewProps {
  seasons: SeasonMeta[];
  filteredDrivers: DriverSummary[];
  driverQuery: string;
  onDriverQueryChange: (q: string) => void;
  swapDriverRef: string;
  onSwapDriverRefChange: (ref: string) => void;
  swapYear: number;
  onSwapYearChange: (year: number) => void;
  seasonCars: CarSeasonRating[];
  targetTeamId: number;
  onTargetTeamIdChange: (id: number) => void;
  nSims: number;
  onNSimsChange: (n: number) => void;
  swapLoading: boolean;
  onRunSeatSwap: () => void;
  swapData: SeatSwapResponse | null;
}

export function SeatSwapView({
  seasons,
  filteredDrivers,
  driverQuery,
  onDriverQueryChange,
  swapDriverRef,
  onSwapDriverRefChange,
  swapYear,
  onSwapYearChange,
  seasonCars,
  targetTeamId,
  onTargetTeamIdChange,
  nSims,
  onNSimsChange,
  swapLoading,
  onRunSeatSwap,
  swapData,
}: SeatSwapViewProps) {
  return (
    <div className="space-y-6">
      <SurfacePanel className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5 items-end">
        <div className="lg:col-span-2">
          <DriverPicker
            id="whatif-swap-driver"
            label="Piloto para transferir (qualquer era)"
            query={driverQuery}
            onQueryChange={onDriverQueryChange}
            queryPlaceholder="Filtrar piloto (ex: Senna, Alonso, Leclerc)..."
            value={swapDriverRef}
            onChange={onSwapDriverRefChange}
            drivers={filteredDrivers}
            className="border-0 bg-transparent p-0"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="whatif-swap-year"
            className="block text-xs font-semibold text-[#D4D6DF]"
          >
            Temporada alvo
          </label>
          <select
            id="whatif-swap-year"
            value={swapYear}
            onChange={(e) => onSwapYearChange(Number(e.target.value))}
            className="focus-ring w-full rounded-lg border border-white/[0.12] bg-[#191B21] px-3 py-2 font-mono text-xs font-bold text-[#F4F3EF]"
          >
            {seasons.map((s) => (
              <option key={s.year} value={s.year}>
                {s.year}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="whatif-swap-team"
            className="block text-xs font-semibold text-[#D4D6DF]"
          >
            Carro / Equipe em {swapYear}
          </label>
          <select
            id="whatif-swap-team"
            value={targetTeamId}
            onChange={(e) => onTargetTeamIdChange(Number(e.target.value))}
            className="focus-ring w-full rounded-lg border border-white/[0.12] bg-[#191B21] px-3 py-2 text-xs font-semibold text-[#F4F3EF]"
          >
            {seasonCars.map((c) => (
              <option key={c.team_id} value={c.team_id}>
                {c.team_name} (Carro {c.car_rating.toFixed(1)})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="whatif-swap-sims" className="sr-only">
            Número de simulações
          </label>
          <select
            id="whatif-swap-sims"
            value={nSims}
            onChange={(e) => onNSimsChange(Number(e.target.value))}
            className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#0A0A0C] px-3 py-1.5 font-mono text-xs text-[#D4D6DF]"
          >
            <option value={500}>500 simulações</option>
            <option value={1000}>1000 simulações</option>
          </select>
          <button
            type="button"
            onClick={onRunSeatSwap}
            disabled={swapLoading}
            className="focus-ring inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#E11D2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c81827] cursor-pointer disabled:opacity-50"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{swapLoading ? 'Simulando...' : 'Simular Troca'}</span>
          </button>
        </div>
      </SurfacePanel>

      {swapData && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <MetricTile
              tone="gold"
              label="Chance de Título (WDC)"
              value={`${swapData.driver.title_prob_pct.toFixed(1)}%`}
              detail={`${swapData.driver.name} na ${swapData.target_team.team_name} (${swapData.year})`}
            />
            <MetricTile
              label="Pontos Esperados"
              value={swapData.driver.expected_points.toFixed(1)}
              detail={`Posição média: #${swapData.driver.expected_pos.toFixed(1)}`}
            />
            <MetricTile
              tone="teal"
              label="Vitórias e Pódios Médios"
              value={`${swapData.driver.expected_wins.toFixed(1)}V · ${swapData.driver.expected_podiums.toFixed(1)}P`}
              detail={`Substituiu ${swapData.replaced_driver}`}
            />
            <MetricTile
              tone="ice"
              label="Bater Companheiro"
              value={
                swapData.teammate_beat_pct !== null
                  ? `${swapData.teammate_beat_pct.toFixed(1)}%`
                  : '—'
              }
              detail={swapData.teammate ? `vs ${swapData.teammate.name}` : 'Sem companheiro'}
            />
          </div>

          <SurfacePanel
            noPadding
            title={`Classificação Projetada (${swapData.n_simulations} Temporadas Monte Carlo)`}
            icon={<Award className="h-4 w-4 text-[#D9A74A]" aria-hidden="true" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      #
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Piloto
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      OVR
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pts Médios
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Vitórias Médias
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pódios Médios
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Prob. Título
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {swapData.standings.map((row) => (
                    <tr
                      key={`${row.driver_id}-${row.team_name}`}
                      className={
                        row.is_swapped_driver
                          ? 'bg-[#E11D2E]/12'
                          : row.is_teammate
                            ? 'bg-[#38BDF8]/10'
                            : 'transition-colors hover:bg-white/[0.03]'
                      }
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#D4D6DF] tabular-nums">
                        {row.projected_rank}º
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-5 w-[3px] rounded-full shrink-0"
                            style={{ backgroundColor: row.team_color || '#6B7080' }}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 font-semibold text-[#F4F3EF]">
                              <span>{row.name}</span>
                              {row.is_swapped_driver && (
                                <span className="rounded bg-[#E11D2E] px-1.5 py-0 text-[10px] font-bold text-white">
                                  NOVO ASSENTO
                                </span>
                              )}
                              {row.is_teammate && (
                                <span className="rounded border border-[#38BDF8]/30 bg-[#38BDF8]/15 px-1.5 py-0 text-[10px] font-bold text-[#38BDF8]">
                                  COMPANHEIRO
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#A1A3AD]">{row.team_name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <OverallBadge score={row.overall} size="sm" />
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-[#F4F3EF] tabular-nums">
                        {row.expected_points.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                        {row.expected_wins.toFixed(2)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                        {row.expected_podiums.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#D9A74A] tabular-nums">
                        {row.title_prob_pct.toFixed(1)}%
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
