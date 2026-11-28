import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { RaceCalendarGrid } from '../components/races/RaceCalendarGrid';
import { RaceTelemetryPanels } from '../components/races/RaceTelemetryPanels';
import type { DriverStintGroup } from '../components/races/RaceTelemetryPanels';
import { RaceWeekendTable } from '../components/races/RaceWeekendTable';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { CardGridSkeleton } from '../components/ui/SkeletonBlock';
import { CircuitTypeBadge, WetBadge } from '../components/ui/StatusBadge';
import type { RaceXRayResponse, SeasonMeta, SeasonRacesResponse } from '../types/f1';

export function RaceExplorerPage() {
  const { year: yearParam, roundNumber: roundParam } = useParams<{
    year?: string;
    roundNumber?: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const isDetail = Boolean(yearParam && roundParam);
  const queryYear = Number(searchParams.get('year'));
  const initialYear = yearParam
    ? Number(yearParam)
    : queryYear && !Number.isNaN(queryYear)
      ? queryYear
      : 2026;

  const [selectedYear, setSelectedYear] = useState<number>(initialYear);
  const [seasons, setSeasons] = useState<SeasonMeta[]>([]);
  const [seasonRaces, setSeasonRaces] = useState<SeasonRacesResponse | null>(null);
  const [raceDetail, setRaceDetail] = useState<RaceXRayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (yearParam) {
      setSelectedYear(Number(yearParam));
    } else if (queryYear && !Number.isNaN(queryYear)) {
      setSelectedYear(queryYear);
    }
  }, [yearParam, queryYear]);

  useEffect(() => {
    const controller = new AbortController();
    api
      .getSeasons(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setSeasons(res.seasons);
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

    if (isDetail && yearParam && roundParam) {
      Promise.all([
        api.getRaceXRay(Number(yearParam), Number(roundParam), controller.signal),
        api.getSeasonRaces(Number(yearParam), controller.signal).catch((err) => {
          if (isAbortError(err)) throw err;
          return null;
        }),
      ])
        .then(([detail, list]) => {
          if (!controller.signal.aborted) {
            setRaceDetail(detail);
            if (list) setSeasonRaces(list);
          }
        })
        .catch((err) => {
          if (!controller.signal.aborted && !isAbortError(err)) {
            setError(err instanceof Error ? err.message : 'GP não encontrado');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    } else {
      setRaceDetail(null);
      api
        .getSeasonRaces(selectedYear, controller.signal)
        .then((res) => {
          if (!controller.signal.aborted) setSeasonRaces(res);
        })
        .catch((err) => {
          if (!controller.signal.aborted && !isAbortError(err)) {
            setError(err instanceof Error ? err.message : 'Temporada não encontrada');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }

    return () => {
      controller.abort();
    };
  }, [isDetail, yearParam, roundParam, selectedYear, reloadTick]);

  const maxLap = useMemo(() => {
    if (!raceDetail?.stints.length) return 60;
    return Math.max(1, ...raceDetail.stints.map((s) => s.lap_end));
  }, [raceDetail]);

  const stintsByDriver = useMemo<DriverStintGroup[]>(() => {
    if (!raceDetail?.stints.length) return [];
    const map = new Map<number, DriverStintGroup>();
    const colorMap = new Map<number, string>();
    const scoreMap = new Map<number, number>();
    raceDetail.drivers.forEach((d) => {
      colorMap.set(d.driver_id, d.team_color);
      scoreMap.set(d.driver_id, d.weekend_score);
    });
    for (const s of raceDetail.stints) {
      let group = map.get(s.driver_id);
      if (!group) {
        group = {
          driver_id: s.driver_id,
          reference: s.reference,
          name: s.name,
          abbreviation: s.abbreviation,
          team_color: colorMap.get(s.driver_id) || '#6B7080',
          weekend_score: scoreMap.get(s.driver_id) ?? 0,
          stints: [],
        };
        map.set(s.driver_id, group);
      }
      group.stints.push(s);
    }
    return Array.from(map.values()).sort((a, b) => b.weekend_score - a.weekend_score);
  }, [raceDetail]);

  const globalPaceBounds = useMemo(() => {
    if (!raceDetail?.lap_distributions.length) return { min: 70, max: 110 };
    const mins = raceDetail.lap_distributions.map((l) => l.min_sec);
    const maxs = raceDetail.lap_distributions.map((l) => l.max_sec);
    return { min: Math.min(...mins), max: Math.max(...maxs) };
  }, [raceDetail]);

  return (
    <div className="page-enter space-y-10">
      <PageHeader
        backLink={
          isDetail
            ? { to: `/races?year=${selectedYear}`, label: `Voltar para o calendário de ${selectedYear}` }
            : undefined
        }
        context={!isDetail ? 'Raio-X por Grande Prêmio (1950–2026)' : undefined}
        title={
          isDetail && raceDetail
            ? `${raceDetail.round.year} ${raceDetail.round.name}`
            : `Calendário e Nota de Fim de Semana (${selectedYear})`
        }
        description={
          isDetail && raceDetail
            ? `${raceDetail.round.circuit_name ?? ''} · ${raceDetail.round.locality ?? ''}, ${raceDetail.round.country ?? ''}`
            : 'Veja a nota isolada por fim de semana (Nota FDS), classificação de circuito, clima e o Destaque do GP.'
        }
        actions={
          <>
            {!isDetail && (
              <select
                value={selectedYear}
                onChange={(e) => {
                  const yr = Number(e.target.value);
                  setSelectedYear(yr);
                  setSearchParams({ year: String(yr) });
                }}
                aria-label="Selecionar temporada"
                className="focus-ring rounded-lg border border-white/[0.12] bg-[#191B21] px-3.5 py-2 font-mono text-sm font-bold text-[#F4F3EF]"
              >
                {seasons.map((s) => (
                  <option key={s.year} value={s.year}>
                    Temporada {s.year}
                  </option>
                ))}
              </select>
            )}

            {isDetail && seasonRaces && (
              <select
                value={Number(roundParam)}
                onChange={(e) => navigate(`/races/${selectedYear}/${e.target.value}`)}
                aria-label="Selecionar Grande Prêmio"
                className="focus-ring rounded-lg border border-white/[0.12] bg-[#191B21] px-3.5 py-2 text-xs font-semibold text-[#F4F3EF]"
              >
                {seasonRaces.races.map((r) => (
                  <option key={r.round_id} value={r.round_number}>
                    R{r.round_number} · {r.name}
                  </option>
                ))}
              </select>
            )}
          </>
        }
      />

      {loading && <CardGridSkeleton count={6} heightClass="h-44" />}

      {error && (
        <ErrorBanner message={error} onRetry={() => setReloadTick((t) => t + 1)} />
      )}

      {!loading && !isDetail && seasonRaces && (
        <RaceCalendarGrid year={seasonRaces.year} races={seasonRaces.races} />
      )}

      {!loading && isDetail && raceDetail && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <CircuitTypeBadge circuitType={raceDetail.round.circuit_type} />
            {raceDetail.round.is_wet_race && <WetBadge label="Corrida em Pista Molhada" />}
            <span className="rounded-md border border-white/[0.1] bg-[#121317] px-2.5 py-1 font-mono text-xs text-[#D4D6DF]">
              Tier: {raceDetail.round.data_tier}
            </span>
            {raceDetail.neutralizations.map((n, idx) => (
              <span
                key={`${n.status_type}-${idx}`}
                className="inline-flex items-center gap-1 rounded-md border border-[#D9A74A]/30 bg-[#D9A74A]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#D9A74A]"
              >
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                <span>
                  {n.status_type} V{n.lap_start}–{n.lap_end}
                </span>
              </span>
            ))}
          </div>

          <RaceWeekendTable drivers={raceDetail.drivers} />

          <RaceTelemetryPanels
            stintsByDriver={stintsByDriver}
            maxLap={maxLap}
            lapDistributions={raceDetail.lap_distributions}
            globalPaceBounds={globalPaceBounds}
          />
        </div>
      )}
    </div>
  );
}
