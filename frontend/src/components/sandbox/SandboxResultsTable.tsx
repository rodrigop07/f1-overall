import { Link } from 'react-router-dom';
import type { SimulateResultRow } from '../../types/f1';
import { OverallBadge } from '../OverallBadge';
import { TableSkeleton } from '../ui/SkeletonBlock';
import { SurfacePanel } from '../ui/SurfacePanel';

interface SandboxResultsTableProps {
  results: SimulateResultRow[] | undefined;
  loading?: boolean;
}

export function SandboxResultsTable({ results, loading = false }: SandboxResultsTableProps) {
  return (
    <SurfacePanel
      noPadding
      className="lg:col-span-8"
      title="Ranking Simulado (Comparado ao Padrão)"
      description="Top 30 pilotos recalculados dinamicamente com os seus hiperparâmetros."
    >
      {loading && !results ? (
        <TableSkeleton rows={10} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  #
                </th>
                <th scope="col" className="px-2 py-3 font-semibold">
                  Δ Pos
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Piloto
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  Simulado
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  Padrão
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  Δ OVR
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  RIT
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  CLA
                </th>
                <th scope="col" className="px-3 py-3 font-semibold">
                  CON
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  CMB
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {results?.map((r) => (
                <tr key={r.driver_id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-2.5 font-mono font-bold text-[#D4D6DF] tabular-nums">
                    {r.rank}
                  </td>
                  <td className="px-2 py-2.5 font-mono font-bold tabular-nums">
                    {r.delta_rank > 0 ? (
                      <span className="text-[#2DD4BF]">▲{r.delta_rank}</span>
                    ) : r.delta_rank < 0 ? (
                      <span className="text-[#FB7185]">▼{Math.abs(r.delta_rank)}</span>
                    ) : (
                      <span className="text-[#828594]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <Link
                      to={`/drivers/${r.reference}`}
                      className="focus-ring rounded font-semibold text-[#F4F3EF] transition-colors hover:text-[#FB7185]"
                    >
                      {r.name}
                    </Link>
                    <div className="text-[11px] text-[#A1A3AD]">{r.team_name}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <OverallBadge score={r.overall} size="sm" />
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[#A1A3AD] tabular-nums">
                    {r.baseline_overall.toFixed(1)}
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold tabular-nums">
                    <span
                      className={
                        r.delta_overall > 0.05
                          ? 'text-[#2DD4BF]'
                          : r.delta_overall < -0.05
                            ? 'text-[#FB7185]'
                            : 'text-[#A1A3AD]'
                      }
                    >
                      {r.delta_overall >= 0 ? '+' : ''}
                      {r.delta_overall.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                    {r.pace_ovr.toFixed(1)}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                    {r.quali_ovr.toFixed(1)}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                    {r.consistency_ovr.toFixed(1)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[#D4D6DF] tabular-nums">
                    {r.racecraft_ovr.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SurfacePanel>
  );
}
