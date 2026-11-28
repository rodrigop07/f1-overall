import { compoundColor } from '../../constants/pillars';
import type { RaceXRayResponse } from '../../types/f1';
import { SurfacePanel } from '../ui/SurfacePanel';

export interface DriverStintGroup {
  driver_id: number;
  reference: string;
  name: string;
  abbreviation: string | null;
  team_color: string;
  weekend_score: number;
  stints: RaceXRayResponse['stints'];
}

interface RaceTelemetryPanelsProps {
  stintsByDriver: DriverStintGroup[];
  maxLap: number;
  lapDistributions: RaceXRayResponse['lap_distributions'];
  globalPaceBounds: { min: number; max: number };
}

export function RaceTelemetryPanels({
  stintsByDriver,
  maxLap,
  lapDistributions,
  globalPaceBounds,
}: RaceTelemetryPanelsProps) {
  if (stintsByDriver.length === 0 && lapDistributions.length === 0) {
    return null;
  }

  const span = Math.max(0.5, globalPaceBounds.max - globalPaceBounds.min);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {stintsByDriver.length > 0 && (
        <SurfacePanel
          title="Estratégia de Pneus por Stint"
          description="Mapeamento volta a volta de compostos usados por cada piloto (OpenF1)."
        >
          <div className="space-y-2.5">
            {stintsByDriver.map((grp) => (
              <div key={grp.driver_id} className="flex items-center gap-3 text-xs">
                <span className="w-14 font-mono font-bold text-[#F4F3EF] truncate">
                  {grp.abbreviation || grp.name.split(' ').pop()?.slice(0, 3).toUpperCase()}
                </span>
                <div className="relative flex h-6 flex-1 overflow-hidden rounded-md bg-[#0A0A0C]">
                  {grp.stints.map((st) => {
                    const widthPct = Math.max(
                      3,
                      ((st.lap_end - st.lap_start + 1) / maxLap) * 100
                    );
                    const cc = compoundColor(st.compound);
                    return (
                      <div
                        key={`${st.driver_id}-${st.stint_number}`}
                        title={`${st.compound} · Voltas ${st.lap_start}–${st.lap_end} (${st.lap_end - st.lap_start + 1}v)`}
                        className="flex h-full items-center justify-center border-r border-[#0A0A0C] font-mono text-[10px] font-bold"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: cc.bg,
                          color: cc.text,
                        }}
                      >
                        {cc.short}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </SurfacePanel>
      )}

      {lapDistributions.length > 0 && (
        <SurfacePanel
          title="Consistência de Ritmo (Voltas Limpas)"
          description="Intervalo interquartil (Q25–Q75), mediana e variação total das voltas em bandeira verde."
        >
          <div className="space-y-2.5">
            {lapDistributions.slice(0, 16).map((ld) => {
              const leftQ25 = ((ld.q25_sec - globalPaceBounds.min) / span) * 100;
              const widthIqr = Math.max(2, ((ld.q75_sec - ld.q25_sec) / span) * 100);
              const medPos = ((ld.median_sec - globalPaceBounds.min) / span) * 100;
              return (
                <div key={ld.driver_id} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-mono font-bold text-[#F4F3EF]">
                    {ld.abbreviation}
                  </span>
                  <div className="relative h-5 flex-1 rounded bg-[#0A0A0C]">
                    <div
                      className="absolute top-1.5 h-2 rounded-sm opacity-80"
                      style={{
                        left: `${leftQ25}%`,
                        width: `${widthIqr}%`,
                        backgroundColor: ld.team_color || '#E11D2E',
                      }}
                      title={`Mediana ${ld.median_sec}s · IQR ${ld.q25_sec}s–${ld.q75_sec}s (${ld.laps_count} voltas)`}
                    />
                    <div
                      className="absolute top-0.5 h-4 w-0.5 bg-[#F4F3EF]"
                      style={{ left: `${medPos}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-[11px] text-[#A1A3AD] tabular-nums">
                    {ld.median_sec.toFixed(2)}s
                  </span>
                </div>
              );
            })}
          </div>
        </SurfacePanel>
      )}
    </div>
  );
}
