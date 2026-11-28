import { Car } from 'lucide-react';
import type { CarSeasonRating } from '../../types/f1';
import { SurfacePanel } from '../ui/SurfacePanel';

interface CarStrengthSidebarProps {
  year: number;
  cars: CarSeasonRating[];
}

export function CarStrengthSidebar({ year, cars }: CarStrengthSidebarProps) {
  return (
    <SurfacePanel
      as="aside"
      className="h-fit"
      title={`Índice dos Carros (${year})`}
      description="Força isolada de cada chassi e motor estimada pelo modelo LMM (escala 60–99)."
      icon={<Car className="h-4 w-4 text-[#E11D2E]" aria-hidden="true" />}
    >
      <div className="space-y-3">
        {cars.map((c, idx) => {
          const pct = Math.max(4, Math.min(100, ((c.car_rating - 60) / 39) * 100));
          return (
            <div key={c.team_id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-[#F4F3EF]">
                  <span className="mr-1.5 font-mono text-[#A1A3AD] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {c.team_name}
                </span>
                <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">
                  {c.car_rating.toFixed(1)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#23262F]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: c.team_color || '#6B7080' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </SurfacePanel>
  );
}
