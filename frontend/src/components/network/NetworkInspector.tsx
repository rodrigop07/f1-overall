import { Link } from 'react-router-dom';
import { Route } from 'lucide-react';
import type { CalibrationHop, NetworkNode } from '../../types/f1';
import { OverallBadge } from '../OverallBadge';
import { MetricTile } from '../ui/MetricTile';
import { SurfacePanel } from '../ui/SurfacePanel';

interface NetworkInspectorProps {
  selectedNode: NetworkNode | null;
  shortestPath: CalibrationHop[];
  onCenterDriver: (ref: string) => void;
}

export function NetworkInspector({
  selectedNode,
  shortestPath,
  onCenterDriver,
}: NetworkInspectorProps) {
  return (
    <aside className="space-y-4">
      {selectedNode && (
        <SurfacePanel className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-medium text-[#A1A3AD]">Nó selecionado</span>
              <h2 className="mt-0.5 truncate font-display text-2xl font-bold tracking-tight text-[#F4F3EF]">
                {selectedNode.name}
              </h2>
              <p className="text-xs text-[#A1A3AD]">
                {selectedNode.team_name} · {selectedNode.first_year}–{selectedNode.last_year}
              </p>
            </div>
            <OverallBadge score={selectedNode.overall} size="md" />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <MetricTile compact label="GPs" value={selectedNode.career_starts} />
            <MetricTile compact label="Vitórias" value={selectedNode.career_wins} />
            <MetricTile compact tone="gold" label="Títulos" value={selectedNode.championships} />
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => onCenterDriver(selectedNode.reference)}
              className="focus-ring w-full rounded-lg border border-white/[0.12] bg-[#191B21] px-3 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:bg-white/[0.08] cursor-pointer"
            >
              Focar Rede de Companheiros
            </button>
            <Link
              to={`/drivers/${selectedNode.reference}`}
              className="focus-ring w-full rounded-lg bg-[#E11D2E] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#c81827]"
            >
              Abrir Perfil Completo
            </Link>
          </div>
        </SurfacePanel>
      )}

      {shortestPath.length > 0 && (
        <SurfacePanel
          className="border-[#E11D2E]/35"
          title={`Ponte Destacada (${shortestPath.length} elos)`}
          icon={<Route className="h-4 w-4 text-[#E11D2E]" aria-hidden="true" />}
        >
          <div className="space-y-2">
            {shortestPath.map((hop) => (
              <div
                key={`${hop.from.driver_id}-${hop.to.driver_id}`}
                className="rounded-lg border border-white/[0.08] bg-[#0D0E12] p-2.5 text-xs"
              >
                <div className="font-semibold text-[#F4F3EF]">
                  {hop.from.name} → {hop.to.name}
                </div>
                <div className="mt-0.5 text-[11px] text-[#A1A3AD]">
                  {hop.teams.join(', ')} · {hop.shared_races} GPs
                </div>
              </div>
            ))}
          </div>
        </SurfacePanel>
      )}
    </aside>
  );
}
