import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Flag, Flame, Sparkles } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { CarStrengthSidebar } from '../components/season/CarStrengthSidebar';
import { SeasonGridTable } from '../components/season/SeasonGridTable';
import type { SeasonSortKey } from '../components/season/SeasonGridTable';
import { SeasonPodium } from '../components/season/SeasonPodium';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { CardGridSkeleton, TableSkeleton } from '../components/ui/SkeletonBlock';
import type { SeasonDriverRating, SeasonMeta, SeasonRankingsResponse } from '../types/f1';

const FEATURED_SEASONS = [2026, 2025, 2024, 2021, 2012, 2007, 2004, 1994, 1988, 1976, 1965, 1955];

export function SeasonRankingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const yearParam = searchParams.get('year');
  const parsedYear = yearParam ? Number(yearParam) : null;

  const [mode, setMode] = useState<'current' | 'season'>(
    parsedYear && !Number.isNaN(parsedYear) ? 'season' : 'current'
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    parsedYear && !Number.isNaN(parsedYear) ? parsedYear : 2026
  );
  const [seasons, setSeasons] = useState<SeasonMeta[]>([]);
  const [data, setData] = useState<SeasonRankingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [teamFilter, setTeamFilter] = useState<string>('ALL');
  const [sortKey, setSortKey] = useState<SeasonSortKey>('overall_raw');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    if (parsedYear && !Number.isNaN(parsedYear)) {
      setMode('season');
      setSelectedYear(parsedYear);
    }
  }, [parsedYear]);

  useEffect(() => {
    const controller = new AbortController();
    api
      .getSeasons(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setSeasons(res.seasons);
        if (res.seasons.length > 0 && !(parsedYear && !Number.isNaN(parsedYear))) {
          setSelectedYear(res.seasons[0].year);
        }
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          // Lista de temporadas é auxiliar para o seletor; o ranking principal permanece funcional.
        }
      });
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const req =
      mode === 'current'
        ? api.getCurrentRankings(controller.signal)
        : api.getSeasonRankings(selectedYear, controller.signal);
    req
      .then((res) => {
        if (!controller.signal.aborted) {
          setData(res);
          setTeamFilter('ALL');
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar ranking');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [mode, selectedYear, reloadTick]);

  const teams = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.drivers.map((d) => d.team_name))).sort();
  }, [data]);

  const filteredDrivers = useMemo(() => {
    if (!data) return [];
    const list =
      teamFilter === 'ALL' ? data.drivers : data.drivers.filter((d) => d.team_name === teamFilter);
    return [...list].sort((a: SeasonDriverRating, b: SeasonDriverRating) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      return sortAsc ? va - vb : vb - va;
    });
  }, [data, teamFilter, sortKey, sortAsc]);

  const top3 = useMemo(() => (data ? data.drivers.slice(0, 3) : []), [data]);

  const handleSort = useCallback(
    (key: SeasonSortKey) => {
      if (sortKey === key) {
        setSortAsc((prev) => !prev);
      } else {
        setSortKey(key);
        setSortAsc(false);
      }
    },
    [sortKey]
  );

  const handleModeChange = (nextMode: 'current' | 'season') => {
    setMode(nextMode);
    if (nextMode === 'current') {
      setSearchParams({});
    }
  };

  const activeYear = data?.year ?? selectedYear;

  return (
    <div className="page-enter space-y-10 sm:space-y-12">
      <PageHeader
        context="Calibração em Rede LMM e 5 Pilares"
        title={
          mode === 'current'
            ? `Power Ranking Atual (${activeYear})`
            : `Temporada ${selectedYear} — Isolamento Piloto vs. Carro`
        }
        description={
          mode === 'current'
            ? 'Forma recente com decaimento exponencial (meia-vida H=16 GPs) e Bayesian Shrinkage (m=10 GPs) sobre a escala ancorada 0–99 (média do grid = 82).'
            : `Avaliação completa do grid da temporada ${selectedYear}, separando a performance da equipe da habilidade pura do piloto.`
        }
        actions={
          <>
            <SegmentedControl
              ariaLabel="Modo de visualização do ranking"
              value={mode}
              onChange={handleModeChange}
              options={[
                {
                  value: 'current',
                  label: 'Overall Atual',
                  icon: <Flame className="h-3.5 w-3.5" aria-hidden="true" />,
                },
                {
                  value: 'season',
                  label: 'Por Temporada',
                  icon: <Calendar className="h-3.5 w-3.5" aria-hidden="true" />,
                },
              ]}
            />
            {mode === 'season' && (
              <select
                value={selectedYear}
                onChange={(e) => {
                  const yr = Number(e.target.value);
                  setSelectedYear(yr);
                  setSearchParams({ year: String(yr) });
                }}
                aria-label="Selecionar temporada"
                className="focus-ring rounded-lg border border-white/[0.12] bg-[#191B21] px-3.5 py-2 font-mono text-xs sm:text-sm font-bold text-[#F4F3EF]"
              >
                {seasons.map((s) => (
                  <option key={s.year} value={s.year}>
                    Temporada {s.year} ({s.driver_count} pilotos)
                  </option>
                ))}
              </select>
            )}
          </>
        }
        toolbar={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-[#A1A3AD]">Atalhos de era:</span>
              {FEATURED_SEASONS.map((yr) => {
                const active = mode === 'season' && selectedYear === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setMode('season');
                      setSelectedYear(yr);
                      setSearchParams({ year: String(yr) });
                    }}
                    className={`focus-ring rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F4F3EF] text-[#0A0A0C]'
                        : 'bg-[#121317] text-[#D4D6DF] border border-white/[0.08] hover:border-white/[0.18] hover:bg-[#191B21]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/races?year=${activeYear}`}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#121317] px-3 py-1.5 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-white/[0.2] hover:bg-[#191B21]"
              >
                <Flag className="h-3.5 w-3.5 text-[#E11D2E]" aria-hidden="true" />
                <span>GPs de {activeYear}</span>
              </Link>
              <Link
                to={`/what-if?year=${activeYear}`}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[#D9A74A]/35 bg-[#D9A74A]/10 px-3 py-1.5 text-xs font-semibold text-[#E5C07B] transition-colors hover:bg-[#D9A74A]/18"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D9A74A]" aria-hidden="true" />
                <span>E se Carros Iguais ({activeYear})?</span>
              </Link>
            </div>
          </div>
        }
      />

      {loading && (
        <div className="space-y-8">
          <CardGridSkeleton count={3} heightClass="h-56" />
          <div className="rounded-xl border border-white/[0.08] bg-[#121317]">
            <TableSkeleton rows={8} />
          </div>
        </div>
      )}

      {error && (
        <ErrorBanner
          message={`Erro ao carregar dados: ${error}`}
          onRetry={() => setReloadTick((t) => t + 1)}
        />
      )}

      {!loading && data && (
        <>
          <SeasonPodium year={data.year} roundsAnalyzed={data.rounds_analyzed} drivers={top3} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
            <SeasonGridTable
              drivers={filteredDrivers}
              teams={teams}
              teamFilter={teamFilter}
              onTeamFilterChange={setTeamFilter}
              sortKey={sortKey}
              sortAsc={sortAsc}
              onSort={handleSort}
            />
            <CarStrengthSidebar year={data.year} cars={data.cars} />
          </div>
        </>
      )}
    </div>
  );
}
