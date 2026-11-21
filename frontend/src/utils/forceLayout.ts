import type { NetworkEdge, NetworkNode } from '../types/f1';

export interface PositionedNode extends NetworkNode {
  x: number;
  y: number;
}

export const GRAPH_WIDTH = 900;
export const GRAPH_HEIGHT = 560;

export function computeForceLayout(
  nodes: NetworkNode[],
  edges: NetworkEdge[]
): { nodes: PositionedNode[]; nodeMap: Map<number, PositionedNode> } {
  if (nodes.length === 0) {
    return { nodes: [], nodeMap: new Map<number, PositionedNode>() };
  }

  const n = nodes.length;
  const pos: PositionedNode[] = nodes.map((node, i) => {
    const angle = (2 * Math.PI * i) / n;
    const r = 180 + (i % 3) * 35;
    return {
      ...node,
      x: GRAPH_WIDTH / 2 + r * Math.cos(angle),
      y: GRAPH_HEIGHT / 2 + r * Math.sin(angle),
    };
  });

  const idxMap = new Map<number, number>();
  pos.forEach((p, idx) => idxMap.set(p.driver_id, idx));

  const dispX = new Float64Array(n);
  const dispY = new Float64Array(n);
  const k = Math.sqrt((GRAPH_WIDTH * GRAPH_HEIGHT) / Math.max(n, 1)) * 0.85;

  for (let iter = 0; iter < 110; iter++) {
    dispX.fill(0);
    dispY.fill(0);
    const temp = 18.0 * (1 - iter / 115);

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i].x - pos[j].x;
        const dy = pos[i].y - pos[j].y;
        const dist = Math.hypot(dx, dy) + 0.01;
        const force = (k * k) / dist;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        dispX[i] += fx;
        dispY[i] += fy;
        dispX[j] -= fx;
        dispY[j] -= fy;
      }
    }

    for (const e of edges) {
      const i = idxMap.get(e.source);
      const j = idxMap.get(e.target);
      if (i === undefined || j === undefined) continue;
      const dx = pos[i].x - pos[j].x;
      const dy = pos[i].y - pos[j].y;
      const dist = Math.hypot(dx, dy) + 0.01;
      const strength = e.in_shortest_path ? 1.8 : 1.0;
      const force = ((dist * dist) / k) * 0.45 * strength;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      dispX[i] -= fx;
      dispY[i] -= fy;
      dispX[j] += fx;
      dispY[j] += fy;
    }

    for (let i = 0; i < n; i++) {
      dispX[i] += (GRAPH_WIDTH / 2 - pos[i].x) * 0.08;
      dispY[i] += (GRAPH_HEIGHT / 2 - pos[i].y) * 0.08;

      const d = Math.hypot(dispX[i], dispY[i]) + 0.01;
      const step = Math.min(d, temp);
      pos[i].x = Math.max(48, Math.min(GRAPH_WIDTH - 48, pos[i].x + (dispX[i] / d) * step));
      pos[i].y = Math.max(42, Math.min(GRAPH_HEIGHT - 42, pos[i].y + (dispY[i] / d) * step));
    }
  }

  const nodeMap = new Map<number, PositionedNode>();
  pos.forEach((p) => nodeMap.set(p.driver_id, p));
  return { nodes: pos, nodeMap };
}
