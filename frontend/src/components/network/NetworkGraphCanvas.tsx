import { useMemo } from 'react';
import type { CalibrationHop, NetworkEdge, NetworkNode } from '../../types/f1';
import { GRAPH_HEIGHT, GRAPH_WIDTH } from '../../utils/forceLayout';
import type { PositionedNode } from '../../utils/forceLayout';
import { SurfacePanel } from '../ui/SurfacePanel';

interface NetworkGraphCanvasProps {
  loading: boolean;
  nodes: PositionedNode[];
  edges: NetworkEdge[];
  nodeMap: Map<number, PositionedNode>;
  shortestPath: CalibrationHop[];
  selectedNodeId: number | null;
  onSelectNode: (node: NetworkNode) => void;
}

export function NetworkGraphCanvas({
  loading,
  nodes,
  edges,
  nodeMap,
  shortestPath,
  selectedNodeId,
  onSelectNode,
}: NetworkGraphCanvasProps) {
  const pathNodeIds = useMemo(() => {
    const ids = new Set<number>();
    for (const h of shortestPath) {
      ids.add(h.from.driver_id);
      ids.add(h.to.driver_id);
    }
    return ids;
  }, [shortestPath]);

  return (
    <SurfacePanel
      noPadding
      className="xl:col-span-3 bg-[#0C0D10] p-3"
    >
      {loading ? (
        <div
          className="h-[560px] animate-pulse rounded-lg bg-white/[0.04]"
          aria-hidden="true"
        />
      ) : (
        <svg
          viewBox={`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
          role="img"
          aria-label="Grafo interativo da rede histórica de companheiros de equipe"
          className="h-auto w-full select-none"
        >
          {/* Edges */}
          {edges.map((e) => {
            const s = nodeMap.get(e.source);
            const t = nodeMap.get(e.target);
            if (!s || !t) return null;
            return (
              <line
                key={`${e.source}-${e.target}`}
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke={e.in_shortest_path ? '#E11D2E' : '#292C36'}
                strokeWidth={e.in_shortest_path ? 3 : Math.min(2.4, 0.7 + e.shared_races / 35)}
                strokeOpacity={e.in_shortest_path ? 0.95 : 0.7}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedNodeId === node.driver_id;
            const isPathNode = pathNodeIds.has(node.driver_id);
            const r = Math.max(9, Math.min(18, 7 + (node.overall - 72) * 0.45));
            return (
              <g
                key={node.driver_id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${node.name}, OVR ${node.overall}, ${node.team_name}`}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode(node)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(node);
                  }
                }}
                className="focus-ring cursor-pointer"
              >
                <circle
                  r={r}
                  fill={node.team_color || '#6B7080'}
                  fillOpacity={0.92}
                  stroke={isSelected ? '#F4F3EF' : isPathNode ? '#E11D2E' : '#0A0A0C'}
                  strokeWidth={isSelected || isPathNode ? 2.5 : 1.5}
                />
                <text
                  y={-r - 4}
                  textAnchor="middle"
                  fill={isPathNode || isSelected ? '#F4F3EF' : '#D4D6DF'}
                  fontSize={isPathNode || isSelected ? 11 : 9.5}
                  fontWeight={isPathNode || isSelected ? 700 : 500}
                >
                  {node.abbreviation || node.name.split(' ').slice(-1)[0]}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </SurfacePanel>
  );
}
