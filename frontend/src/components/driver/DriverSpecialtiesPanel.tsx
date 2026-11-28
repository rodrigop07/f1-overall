import { SPECIALTIES } from '../../constants/pillars';
import { SurfacePanel } from '../ui/SurfacePanel';

interface DriverSpecialtiesPanelProps {
  wetOvr: number;
  streetOvr: number;
  highSpeedOvr: number;
  tyreMgmtOvr: number;
}

export function DriverSpecialtiesPanel({
  wetOvr,
  streetOvr,
  highSpeedOvr,
  tyreMgmtOvr,
}: DriverSpecialtiesPanelProps) {
  const values: Record<string, number> = {
    wet: wetOvr,
    street: streetOvr,
    high_speed: highSpeedOvr,
    tyre_mgmt: tyreMgmtOvr,
  };

  return (
    <SurfacePanel
      title="Especialidades por Condição e Pista"
      description="Isolamento contextual via Z-scores por tipo de circuito, corridas sob chuva e controle de degradação por stint."
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SPECIALTIES.map(({ key, label, icon: Icon, textColorClass, barColor }) => {
          const value = values[key];
          const pct = Math.max(6, Math.min(100, ((value - 55) / 44) * 100));
          return (
            <div
              key={key}
              className="rounded-lg border border-white/[0.07] bg-[#0D0E12] p-3.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#D4D6DF]">
                <span className="inline-flex items-center gap-1.5">
                  <Icon className={`h-4 w-4 ${textColorClass}`} aria-hidden="true" />
                  <span>{label}</span>
                </span>
                <span className="font-mono text-base font-bold text-[#F4F3EF] tabular-nums">
                  {value.toFixed(1)}
                </span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#23262F]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </SurfacePanel>
  );
}
