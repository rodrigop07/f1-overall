import { Link } from 'react-router-dom';
import { ArrowRight, Link2 } from 'lucide-react';
import type { CalibrationHop, CompareResponse } from '../../types/f1';
import { MetricTile } from '../ui/MetricTile';
import { SurfacePanel } from '../ui/SurfacePanel';

interface CalibrationBridgeProps {
  driverAName: string;
  driverBName: string;
  directTeammates: CompareResponse['direct_teammates'];
  calibrationPath: CalibrationHop[];
}

export function CalibrationBridge({
  driverAName,
  driverBName,
  directTeammates,
  calibrationPath,
}: CalibrationBridgeProps) {
  return (
    <>
      {directTeammates && (
        <SurfacePanel
          className="border-[#2DD4BF]/30 bg-[#2DD4BF]/[0.04]"
          title={`Confronto Direto na Mesma Equipe (${directTeammates.teams.join(', ')})`}
          description={`Temporadas juntos: ${directTeammates.seasons.join(', ')} · ${directTeammates.shared_races} GPs`}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricTile
              compact
              label="H2H Classificação"
              value={`${directTeammates.quali_wins_a} – ${directTeammates.quali_wins_b}`}
            />
            <MetricTile
              compact
              label="Δ% Mediano Quali (A vs B)"
              value={
                directTeammates.quali_delta_a_vs_b_pct !== null
                  ? `${directTeammates.quali_delta_a_vs_b_pct >= 0 ? '+' : ''}${directTeammates.quali_delta_a_vs_b_pct.toFixed(2)}%`
                  : '—'
              }
            />
            <MetricTile
              compact
              label="H2H Corrida"
              value={`${directTeammates.race_wins_a} – ${directTeammates.race_wins_b}`}
            />
            <MetricTile
              compact
              label="Δ% Mediano Ritmo (A vs B)"
              value={
                directTeammates.pace_delta_a_vs_b_pct !== null
                  ? `${directTeammates.pace_delta_a_vs_b_pct >= 0 ? '+' : ''}${directTeammates.pace_delta_a_vs_b_pct.toFixed(2)}%`
                  : '—'
              }
            />
          </div>
        </SurfacePanel>
      )}

      <SurfacePanel
        title={`Ponte de Calibração na Rede de Companheiros (${calibrationPath.length} elos)`}
        description={`Caminho matemático mais curto que conecta ${driverAName} a ${driverBName} através de duelos reais no mesmo carro.`}
        icon={<Link2 className="h-4 w-4 text-[#E11D2E]" aria-hidden="true" />}
      >
        {calibrationPath.length === 0 ? (
          <p className="text-xs text-[#A1A3AD]">
            Não foi encontrada ponte conectada entre estes dois pilotos.
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            {calibrationPath.map((hop, idx) => (
              <div
                key={`${hop.from.driver_id}-${hop.to.driver_id}`}
                className="flex flex-wrap items-center gap-2.5"
              >
                {idx === 0 && (
                  <Link
                    to={`/drivers/${hop.from.reference}`}
                    className="focus-ring rounded-lg border border-[#E11D2E]/40 bg-[#E11D2E]/12 px-3 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:bg-[#E11D2E]/22"
                  >
                    {hop.from.name}
                  </Link>
                )}
                <div className="flex flex-col items-center rounded-lg border border-white/[0.08] bg-[#0D0E12] px-2.5 py-1.5 text-[11px]">
                  <div className="flex items-center gap-1 font-semibold text-[#D4D6DF]">
                    <ArrowRight className="h-3 w-3 text-[#E11D2E]" aria-hidden="true" />
                    <span>
                      {hop.teams[0]} ({hop.seasons[0]}
                      {hop.seasons.length > 1 ? `–${hop.seasons[hop.seasons.length - 1]}` : ''})
                    </span>
                  </div>
                  <div className="font-mono text-[#A1A3AD] tabular-nums">
                    {hop.shared_races} GPs
                    {hop.quali_delta_pct !== null
                      ? ` · Q ${hop.quali_delta_pct >= 0 ? '+' : ''}${hop.quali_delta_pct.toFixed(2)}%`
                      : ''}
                  </div>
                </div>
                <Link
                  to={`/drivers/${hop.to.reference}`}
                  className={`focus-ring rounded-lg border px-3 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors ${
                    idx === calibrationPath.length - 1
                      ? 'border-[#38BDF8]/40 bg-[#38BDF8]/12 hover:bg-[#38BDF8]/22'
                      : 'border-white/[0.12] bg-[#191B21] hover:bg-white/[0.1]'
                  }`}
                >
                  {hop.to.name}
                </Link>
              </div>
            ))}
          </div>
        )}
      </SurfacePanel>
    </>
  );
}
