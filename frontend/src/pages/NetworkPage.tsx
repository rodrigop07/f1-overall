import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { NetworkGraphCanvas } from '../components/network/NetworkGraphCanvas';
import { NetworkInspector } from '../components/network/NetworkInspector';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { MetricTile } from '../components/ui/MetricTile';
import { PageHeader } from '../components/ui/PageHeader';
import type { DriverSummary, NetworkNode, NetworkResponse } from '../types/f1';
import { computeForceLayout } from '../utils/forceLayout';

const DECADES = [
  { label: 'Elite Global (1950–2026)', value: null },
  { label: '2020s', value: 2020 },
  { label: '2010s', value: 2010 },
  { label: '2000s', value: 2000 },
  { label: '1990s', value: 1990 },
  { label: '1980s', value: 1980 },
  { label: '1970s', value: 1970 },
  { label: '1960s', value: 1960 },
  { label: '1950s', value: 1950 },
] as const;

export function NetworkPage() {
  const [allDrivers, setAllDrivers] = useState<DriverSummary[]>([]);
  const [centerDriver, setCenterDriver] = useState<string>('');
  const [decade, setDecade] = useState<number | null>(2020);
  const [minShared, setMinShared] = useState<number>(8);
  const [pathFrom, setPathFrom] = useState<string>('senna');
  const [pathTo, setPathTo] = useState<string>('max_verstappen');
  const [data, setData] = useState<NetworkResponse | null>(null);
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api
      .getDriversList('', controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setAllDrivers(res.drivers);
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    api
      .getNetwork(
        {
          center_driver: centerDriver || undefined,
          decade: centerDriver ? null : decade,
          min_shared_races: minShared,
          path_from: pathFrom || undefined,
          path_to: pathTo || undefined,
          max_nodes: 70,
        },
        controller.signal
      )
      .then((res) => {
        if (controller.signal.aborted) return;
        setData(res);
        setSelectedNode((prev) => {
          if (res.nodes.length === 0) return null;
          if (prev && res.nodes.some((n) => n.driver_id === prev.driver_id)) {
            return prev;
          }
          return res.nodes[0];
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted && !isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar grafo de companheiros');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [centerDriver, decade, minShared, pathFrom, pathTo, reloadTick]);

  const layout = useMemo(() => {
    if (!data) {
      return { nodes: [], nodeMap: new Map() };
    }
    return computeForceLayout(data.nodes, data.edges);
  }, [data]);

  const topDriversSelect = useMemo(() => allDrivers.slice(0, 200), [allDrivers]);

  return (
    <div className="page-enter space-y-10">
      <PageHeader
        context="Calibração em Rede (Força do Companheiro)"
        accentColor="#38BDF8"
        title="Grafo Histórico de Companheiros de Equipe"
        description="Cada aresta conecta dois pilotos que dividiram a mesma equipe. É essa malha que permite ao modelo LMM comparar eras distintas."
        actions={
          data ? (
            <>
              <MetricTile compact label="Nós visíveis" value={data.nodes.length} />
              <MetricTile compact label="Duelos (arestas)" value={data.edges.length} />
            </>
          ) : undefined
        }
        toolbar={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label
                htmlFor="network-center-driver"
                className="block text-xs font-semibold text-[#D4D6DF]"
              >
                Focar Ego-Network de Piloto
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#828594]"
                  aria-hidden="true"
                />
                <select
                  id="network-center-driver"
                  value={centerDriver}
                  onChange={(e) => setCenterDriver(e.target.value)}
                  className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#121317] py-2 pl-8 pr-3 text-xs font-medium text-[#F4F3EF]"
                >
                  <option value="">Visão Geral por Era</option>
                  {topDriversSelect.map((d) => (
                    <option key={d.driver_id} value={d.reference}>
                      {d.name} ({d.first_year}–{d.last_year})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="network-decade"
                className="block text-xs font-semibold text-[#D4D6DF]"
              >
                Era / Década
              </label>
              <select
                id="network-decade"
                value={decade ?? ''}
                disabled={Boolean(centerDriver)}
                onChange={(e) => setDecade(e.target.value ? Number(e.target.value) : null)}
                className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#121317] px-3 py-2 text-xs font-medium text-[#F4F3EF] disabled:opacity-40"
              >
                {DECADES.map((d) => (
                  <option key={d.label} value={d.value ?? ''}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#D4D6DF]">
                Ponte Origem → Destino
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  aria-label="Piloto de origem da ponte"
                  value={pathFrom}
                  onChange={(e) => setPathFrom(e.target.value)}
                  className="focus-ring rounded-lg border border-white/[0.1] bg-[#121317] px-2 py-2 text-xs font-medium text-[#F4F3EF]"
                >
                  <option value="">De...</option>
                  {topDriversSelect.map((d) => (
                    <option key={d.driver_id} value={d.reference}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Piloto de destino da ponte"
                  value={pathTo}
                  onChange={(e) => setPathTo(e.target.value)}
                  className="focus-ring rounded-lg border border-white/[0.1] bg-[#121317] px-2 py-2 text-xs font-medium text-[#F4F3EF]"
                >
                  <option value="">Até...</option>
                  {topDriversSelect.map((d) => (
                    <option key={d.driver_id} value={d.reference}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="network-min-shared"
                className="flex items-center justify-between text-xs font-semibold text-[#D4D6DF]"
              >
                <span>Mín. GPs Juntos</span>
                <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">{minShared}</span>
              </label>
              <input
                id="network-min-shared"
                type="range"
                min={1}
                max={25}
                value={minShared}
                onChange={(e) => setMinShared(Number(e.target.value))}
                className="telemetry-range mt-2.5"
              />
            </div>
          </div>
        }
      />

      {error && (
        <ErrorBanner message={error} onRetry={() => setReloadTick((t) => t + 1)} />
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        <NetworkGraphCanvas
          loading={loading}
          nodes={layout.nodes}
          edges={data?.edges ?? []}
          nodeMap={layout.nodeMap}
          shortestPath={data?.shortest_path ?? []}
          selectedNodeId={selectedNode?.driver_id ?? null}
          onSelectNode={setSelectedNode}
        />

        <NetworkInspector
          selectedNode={selectedNode}
          shortestPath={data?.shortest_path ?? []}
          onCenterDriver={setCenterDriver}
        />
      </div>
    </div>
  );
}
