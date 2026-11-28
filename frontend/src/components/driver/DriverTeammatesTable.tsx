import { Link } from 'react-router-dom';
import type { TeammateRecord } from '../../types/f1';
import { OverallBadge } from '../OverallBadge';
import { SurfacePanel } from '../ui/SurfacePanel';

interface DriverTeammatesTableProps {
  driverName: string;
  driverRef: string;
  teammates: TeammateRecord[];
}

export function DriverTeammatesTable({
  driverName,
  driverRef,
  teammates,
}: DriverTeammatesTableProps) {
  return (
    <SurfacePanel
      noPadding
      title={`Duelos Internos contra Companheiros de Equipe (${teammates.length})`}
      description={`Valores positivos (+) em Δ% indicam vantagem para ${driverName} sobre o companheiro.`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Companheiro
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Equipes e Anos
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                OVR Comp.
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                GPs Juntos
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Δ% Classif.
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                Δ% Ritmo
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                H2H Classif.
              </th>
              <th scope="col" className="px-3 py-3 font-semibold">
                H2H Corrida
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Comparar
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {teammates.map((tm) => (
              <tr key={tm.teammate_id} className="transition-colors hover:bg-white/[0.03]">
                <td className="px-4 py-3 font-semibold text-[#F4F3EF]">
                  <Link
                    to={`/drivers/${tm.teammate_ref}`}
                    className="focus-ring rounded hover:text-[#FB7185] transition-colors"
                  >
                    {tm.teammate_name}
                  </Link>
                </td>
                <td className="px-3 py-3 text-[#D4D6DF]">
                  <div>{tm.teams.join(', ')}</div>
                  <div className="font-mono text-[10px] text-[#A1A3AD] tabular-nums">
                    {tm.seasons[0]}
                    {tm.seasons.length > 1 ? `–${tm.seasons[tm.seasons.length - 1]}` : ''}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <OverallBadge score={tm.teammate_overall} size="sm" />
                </td>
                <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                  {tm.shared_races}
                </td>
                <td className="px-3 py-3 font-mono font-bold tabular-nums">
                  {tm.quali_delta_pct !== null ? (
                    <span className={tm.quali_delta_pct >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'}>
                      {tm.quali_delta_pct >= 0 ? '+' : ''}
                      {tm.quali_delta_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-3 py-3 font-mono font-bold tabular-nums">
                  {tm.pace_delta_pct !== null ? (
                    <span className={tm.pace_delta_pct >= 0 ? 'text-[#2DD4BF]' : 'text-[#FB7185]'}>
                      {tm.pace_delta_pct >= 0 ? '+' : ''}
                      {tm.pace_delta_pct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-[#A1A3AD]">—</span>
                  )}
                </td>
                <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                  {tm.quali_wins}–{tm.quali_losses}
                </td>
                <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                  {tm.race_wins}–{tm.race_losses}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/compare?a=${driverRef}&b=${tm.teammate_ref}`}
                    className="focus-ring inline-flex items-center rounded-md border border-white/[0.1] bg-[#191B21] px-2.5 py-1 text-[11px] font-semibold text-[#F4F3EF] transition-colors hover:border-[#E11D2E] hover:bg-[#E11D2E]"
                  >
                    H2H
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SurfacePanel>
  );
}
