import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CloudRain, Compass, Flame, Gauge } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { CalibrationBridge } from '../components/compare/CalibrationBridge';
import { CompareDriverCard } from '../components/compare/CompareDriverCard';
import { ComparePillarBreakdown } from '../components/compare/ComparePillarBreakdown';
import { ExportCardButton } from '../components/ExportCardButton';
import { PillarRadar } from '../components/PillarRadar';
import { DriverPicker } from '../components/ui/DriverPicker';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { CardGridSkeleton } from '../components/ui/SkeletonBlock';
import { SurfacePanel } from '../components/ui/SurfacePanel';
import type { CompareResponse, DriverSummary } from '../types/f1';

const PRESETS = [
  { label: 'Senna vs Prost', a: 'senna', b: 'prost' },
  { label: 'Verstappen vs Hamilton', a: 'max_verstappen', b: 'hamilton' },
  { label: 'Senna vs Verstappen', a: 'senna', b: 'max_verstappen' },
  { label: 'Schumacher vs Alonso', a: 'michael_schumacher', b: 'alonso' },
  { label: 'Clark vs Fangio', a: 'clark', b: 'fangio' },
  { label: 'Leclerc vs Norris', a: 'leclerc', b: 'norris' },
];

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allDrivers, setAllDrivers] = useState<DriverSummary[]>([]);
  const [driverA, setDriverA] = useState(searchParams.get('a') || 'senna');
  const [driverB, setDriverB] = useState(searchParams.get('b') || 'max_verstappen');
  const [mode, setMode] = useState<'alltime' | 'current'>('alltime');
  const [searchA, setSearchA] = useState('');
  const [searchB, setSearchB] = useState('');
  const [data, setData] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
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
    if (!driverA || !driverB) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    api
      .compareDrivers(driverA, driverB, mode, undefined, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setData(res);
      })
      .catch((err) => {
        if (!controller.signal.aborted && !isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Erro ao comparar');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [driverA, driverB, mode, reloadTick]);

  const selectPair = (a: string, b: string) => {
    setDriverA(a);
    setDriverB(b);
    setSearchParams({ a, b });
  };

  const optionsA = useMemo(() => {
    const q = searchA.trim().toLowerCase();
    const list = q
      ? allDrivers.filter((d) => d.name.toLowerCase().includes(q) || d.reference.includes(q))
      : allDrivers;
    return list.slice(0, 60);
  }, [allDrivers, searchA]);

  const optionsB = useMemo(() => {
    const q = searchB.trim().toLowerCase();
    const list = q
      ? allDrivers.filter((d) => d.name.toLowerCase().includes(q) || d.reference.includes(q))
      : allDrivers;
    return list.slice(0, 60);
  }, [allDrivers, searchB]);

  const ratingA = data?.driver_a.active_rating ?? data?.driver_a;
  const ratingB = data?.driver_b.active_rating ?? data?.driver_b;

  const pillarCompare = useMemo(
    () =>
      data && ratingA && ratingB
        ? [
            { label: 'Ritmo de Corrida (35%)', a: ratingA.pace_ovr, b: ratingB.pace_ovr },
            { label: 'Classificação (25%)', a: ratingA.quali_ovr, b: ratingB.quali_ovr },
            { label: 'Consistência (20%)', a: ratingA.consistency_ovr, b: ratingB.consistency_ovr },
            {
              label: 'Combate / Racecraft (15%)',
              a: ratingA.racecraft_ovr,
              b: ratingB.racecraft_ovr,
            },
            { label: 'Experiência (5%)', a: ratingA.experience_ovr, b: ratingB.experience_ovr },
          ]
        : [],
    [data, ratingA, ratingB]
  );

  const specialtiesCompare = useMemo(
    () =>
      data && ratingA && ratingB
        ? [
            {
              label: 'Chuva',
              a: ratingA.wet_ovr ?? data.driver_a.wet_ovr,
              b: ratingB.wet_ovr ?? data.driver_b.wet_ovr,
              icon: CloudRain,
            },
            {
              label: 'Circuitos de Rua',
              a: ratingA.street_ovr ?? data.driver_a.street_ovr,
              b: ratingB.street_ovr ?? data.driver_b.street_ovr,
              icon: Compass,
            },
            {
              label: 'Alta Velocidade',
              a: ratingA.high_speed_ovr ?? data.driver_a.high_speed_ovr,
              b: ratingB.high_speed_ovr ?? data.driver_b.high_speed_ovr,
              icon: Gauge,
            },
            {
              label: 'Gestão de Pneus',
              a: ratingA.tyre_mgmt_ovr ?? data.driver_a.tyre_mgmt_ovr,
              b: ratingB.tyre_mgmt_ovr ?? data.driver_b.tyre_mgmt_ovr,
              icon: Flame,
            },
          ]
        : [],
    [data, ratingA, ratingB]
  );

  return (
    <div className="page-enter space-y-10">
      <PageHeader
        context="Comparador Universal Entre Eras"
        title="Head-to-Head e Ponte de Calibração"
        description="Compare quaisquer dois pilotos de 1950 a 2026 nos 5 pilares e visualize a cadeia exata de companheiros que conecta suas carreiras."
        actions={
          <>
            <SegmentedControl
              ariaLabel="Escopo da comparação"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'alltime', label: 'Histórico Carreira' },
                { value: 'current', label: 'Forma Atual (Se Ativo)' },
              ]}
            />
            {data && ratingA && ratingB && (
              <ExportCardButton
                label="Exportar Duelo PNG"
                data={{
                  mode: 'compare',
                  subtitle:
                    mode === 'current'
                      ? 'Comparação em Forma Atual'
                      : 'Comparação Histórica Carreira (1950–2026)',
                  driverA: {
                    name: data.driver_a.name,
                    teamName:
                      'team_name' in ratingA ? ratingA.team_name : ratingA.primary_team_name,
                    teamColor: '#E11D2E',
                    overall: ratingA.overall,
                    pace: ratingA.pace_ovr,
                    qualifying: ratingA.quali_ovr,
                    consistency: ratingA.consistency_ovr,
                    racecraft: ratingA.racecraft_ovr,
                    experience: ratingA.experience_ovr,
                  },
                  driverB: {
                    name: data.driver_b.name,
                    teamName:
                      'team_name' in ratingB ? ratingB.team_name : ratingB.primary_team_name,
                    teamColor: '#38BDF8',
                    overall: ratingB.overall,
                    pace: ratingB.pace_ovr,
                    qualifying: ratingB.quali_ovr,
                    consistency: ratingB.consistency_ovr,
                    racecraft: ratingB.racecraft_ovr,
                    experience: ratingB.experience_ovr,
                  },
                }}
              />
            )}
          </>
        }
        toolbar={
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <DriverPicker
                id="compare-driver-a"
                label="Piloto A"
                accentColor="#E11D2E"
                query={searchA}
                onQueryChange={setSearchA}
                queryPlaceholder="Filtrar nome..."
                value={driverA}
                onChange={(val) => selectPair(val, driverB)}
                drivers={optionsA}
              />
              <DriverPicker
                id="compare-driver-b"
                label="Piloto B"
                accentColor="#38BDF8"
                query={searchB}
                onQueryChange={setSearchB}
                queryPlaceholder="Filtrar nome..."
                value={driverB}
                onChange={(val) => selectPair(driverA, val)}
                drivers={optionsB}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#A1A3AD]">Duelos clássicos:</span>
              {PRESETS.map((p) => {
                const active = driverA === p.a && driverB === p.b;
                return (
                  <button
                    key={p.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectPair(p.a, p.b)}
                    className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E11D2E] text-white'
                        : 'border border-white/[0.08] bg-[#121317] text-[#D4D6DF] hover:border-white/[0.18] hover:bg-[#191B21]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      {error && (
        <ErrorBanner message={error} onRetry={() => setReloadTick((t) => t + 1)} />
      )}

      {loading && <CardGridSkeleton count={3} heightClass="h-64" />}

      {!loading && data && ratingA && ratingB && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <CompareDriverCard
              sideLabel="Piloto A"
              accentColor="#E11D2E"
              driver={data.driver_a}
              activeRating={ratingA}
            />

            <SurfacePanel className="flex flex-col items-center justify-center p-4">
              <PillarRadar
                primary={{
                  name: data.driver_a.name,
                  color: '#E11D2E',
                  pace: ratingA.pace_ovr,
                  qualifying: ratingA.quali_ovr,
                  consistency: ratingA.consistency_ovr,
                  racecraft: ratingA.racecraft_ovr,
                  experience: ratingA.experience_ovr,
                }}
                secondary={{
                  name: data.driver_b.name,
                  color: '#38BDF8',
                  pace: ratingB.pace_ovr,
                  qualifying: ratingB.quali_ovr,
                  consistency: ratingB.consistency_ovr,
                  racecraft: ratingB.racecraft_ovr,
                  experience: ratingB.experience_ovr,
                }}
                height={300}
              />
            </SurfacePanel>

            <CompareDriverCard
              sideLabel="Piloto B"
              accentColor="#38BDF8"
              driver={data.driver_b}
              activeRating={ratingB}
            />
          </div>

          <ComparePillarBreakdown
            pillarCompare={pillarCompare}
            specialties={specialtiesCompare}
          />

          <CalibrationBridge
            driverAName={data.driver_a.name}
            driverBName={data.driver_b.name}
            directTeammates={data.direct_teammates}
            calibrationPath={data.calibration_path}
          />
        </div>
      )}
    </div>
  );
}
