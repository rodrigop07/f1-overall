import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Search } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { CountryFlag } from '../components/CountryFlag';
import { OverallBadge } from '../components/OverallBadge';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { MetricTile } from '../components/ui/MetricTile';
import { PageHeader } from '../components/ui/PageHeader';
import { TableSkeleton } from '../components/ui/SkeletonBlock';
import { SurfacePanel } from '../components/ui/SurfacePanel';
import type { AllTimeDriverRating } from '../types/f1';

const DECADES = [
  { label: 'Todas', value: null },
  { label: '2020s', value: 2020 },
  { label: '2010s', value: 2010 },
  { label: '2000s', value: 2000 },
  { label: '1990s', value: 1990 },
  { label: '1980s', value: 1980 },
  { label: '1970s', value: 1970 },
  { label: '1960s', value: 1960 },
  { label: '1950s', value: 1950 },
] as const;

export function AllTimeRankingsPage() {
  const [drivers, setDrivers] = useState<AllTimeDriverRating[]>([]);
  const [nationalities, setNationalities] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [search, setSearch] = useState('');
  const [decade, setDecade] = useState<number | null>(null);
  const [minStarts, setMinStarts] = useState<number>(10);
  const [nationality, setNationality] = useState<string>('');
  const [championsOnly, setChampionsOnly] = useState(false);
  const [sortBy, setSortBy] = useState('overall_raw');
  const [offset, setOffset] = useState(0);
  const limit = 50;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(() => {
      api
        .getAllTimeRankings(
          {
            decade,
            min_starts: minStarts,
            nationality: nationality || undefined,
            champions_only: championsOnly,
            search: search.trim() || undefined,
            sort_by: sortBy,
            limit,
            offset,
          },
          controller.signal
        )
        .then((res) => {
          if (controller.signal.aborted) return;
          setDrivers(res.drivers);
          setTotal(res.total);
          if (res.nationalities.length > 0) {
            setNationalities((prev) => (prev.length === 0 ? res.nationalities : prev));
          }
        })
        .catch((err) => {
          if (!controller.signal.aborted && !isAbortError(err)) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar ranking histórico');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [decade, minStarts, nationality, championsOnly, search, sortBy, offset, reloadTick]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setOffset(0);
  };

  const handleMinStartsChange = (value: number) => {
    setMinStarts(value);
    setOffset(0);
  };

  const handleSortByChange = (value: string) => {
    setSortBy(value);
    setOffset(0);
  };

  const handleNationalityChange = (value: string) => {
    setNationality(value);
    setOffset(0);
  };

  const handleDecadeChange = (value: number | null) => {
    setDecade(value);
    setOffset(0);
  };

  const handleChampionsChange = (checked: boolean) => {
    setChampionsOnly(checked);
    setOffset(0);
  };

  return (
    <div className="page-enter space-y-10">
      <PageHeader
        context="Ranking Histórico Universal (1950–2026)"
        accentColor="#D9A74A"
        title="Todos os Pilotos da Fórmula 1"
        description={
          <>
            Calibração conectada entre eras combinando{' '}
            <strong className="font-semibold text-[#F4F3EF]">75% Janela de Auge (3 anos)</strong> e{' '}
            <strong className="font-semibold text-[#F4F3EF]">25% Longevidade</strong>, com Bayesian
            Shrinkage para amostras pequenas.
          </>
        }
        actions={
          <MetricTile
            compact
            label="Pilotos encontrados"
            value={total}
            className="min-w-[155px]"
          />
        }
      />

      {/* Filters Panel */}
      <SurfacePanel>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <label htmlFor="alltime-search" className="sr-only">
              Buscar piloto ou equipe
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#828594]"
              aria-hidden="true"
            />
            <input
              id="alltime-search"
              type="search"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Buscar piloto ou equipe (ex: Senna, Verstappen, Ferrari...)"
              className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#0A0A0C] py-2 pl-9 pr-3 text-sm text-[#F4F3EF] placeholder:text-[#828594]"
            />
          </div>

          <select
            value={minStarts}
            onChange={(e) => handleMinStartsChange(Number(e.target.value))}
            aria-label="Mínimo de GPs"
            className="focus-ring rounded-lg border border-white/[0.1] bg-[#0A0A0C] px-3 py-2 text-xs font-semibold text-[#F4F3EF]"
          >
            <option value={0}>Todos os pilotos (1+ GPs)</option>
            <option value={10}>Mínimo 10 GPs largados</option>
            <option value={30}>Mínimo 30 GPs largados</option>
            <option value={100}>Mínimo 100 GPs largados</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => handleSortByChange(e.target.value)}
            aria-label="Critério de ordenação"
            className="focus-ring rounded-lg border border-white/[0.1] bg-[#0A0A0C] px-3 py-2 text-xs font-semibold text-[#F4F3EF]"
          >
            <option value="overall_raw">Overall Histórico (Auge + Long.)</option>
            <option value="peak_overall">Auge Puro (Melhor Triênio)</option>
            <option value="longevity_overall">Longevidade de Carreira</option>
            <option value="pace_ovr">Ritmo de Corrida (35%)</option>
            <option value="quali_ovr">Classificação (25%)</option>
            <option value="consistency_ovr">Consistência (20%)</option>
            <option value="racecraft_ovr">Combate / Racecraft (15%)</option>
            <option value="experience_ovr">Experiência (5%)</option>
            <option value="career_wins">Vitórias na F1</option>
          </select>

          <select
            value={nationality}
            onChange={(e) => handleNationalityChange(e.target.value)}
            aria-label="Nacionalidade"
            className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#0A0A0C] px-3 py-2 text-xs font-semibold text-[#F4F3EF]"
          >
            <option value="">Todas as nacionalidades</option>
            {nationalities.map((nat) => (
              <option key={nat} value={nat}>
                {nat}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por década">
            {DECADES.map((d) => {
              const active = decade === d.value;
              return (
                <button
                  key={String(d.value)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleDecadeChange(d.value)}
                  className={`focus-ring rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E11D2E] text-white'
                      : 'border border-white/[0.08] bg-[#191B21] text-[#D4D6DF] hover:border-white/[0.18]'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#D4D6DF]">
            <input
              type="checkbox"
              checked={championsOnly}
              onChange={(e) => handleChampionsChange(e.target.checked)}
              className="focus-ring h-4 w-4 accent-[#E11D2E]"
            />
            <span>Apenas Campeões Mundiais</span>
          </label>
        </div>
      </SurfacePanel>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => setReloadTick((t) => t + 1)}
        />
      )}

      {/* Results Table */}
      <SurfacePanel noPadding>
        {loading ? (
          <TableSkeleton rows={10} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    #
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Piloto
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Era / Auge
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Overall
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Auge 3A
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    RIT
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    CLA
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    CON
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    CMB
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    EXP
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Vitórias / GPs
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {drivers.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-12 text-center text-sm text-[#A1A3AD]">
                      Nenhum piloto encontrado com estes filtros.
                    </td>
                  </tr>
                ) : (
                  drivers.map((d) => (
                    <tr
                      key={d.driver_id}
                      className="group transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#A1A3AD] tabular-nums">
                        {d.rank}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/drivers/${d.reference}`}
                          className="focus-ring flex items-center gap-2.5 rounded-md"
                        >
                          <span
                            className="h-7 w-[3px] rounded-full shrink-0"
                            style={{ backgroundColor: d.primary_team_color || '#828594' }}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 font-semibold text-[#F4F3EF] transition-colors group-hover:text-white">
                              <CountryFlag
                                countryCode={d.country_code}
                                nationality={d.nationality}
                                size="xs"
                              />
                              <span>{d.name}</span>
                              {d.championships > 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded border border-[#D9A74A]/30 bg-[#D9A74A]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#D9A74A]">
                                  <Award className="h-2.5 w-2.5" aria-hidden="true" /> {d.championships}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#A1A3AD]">
                              <span>
                                {d.primary_team_name} · {d.nationality}
                              </span>
                              {d.badges?.[0] && (
                                <span className="rounded border border-[#D9A74A]/25 bg-[#D9A74A]/10 px-1.5 py-0 text-[10px] font-medium text-[#D9A74A]">
                                  {d.badges[0]}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-[#D4D6DF] tabular-nums">
                        <div>
                          {d.first_year}–{d.last_year}
                        </div>
                        <div className="text-[10px] text-[#A1A3AD]">auge {d.peak_years}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <OverallBadge score={d.overall} size="sm" />
                          <span className="font-mono text-[10px] text-[#A1A3AD] tabular-nums">
                            ±{d.overall_ci.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-[#D9A74A] tabular-nums">
                        {d.peak_overall.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {d.pace_ovr.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {d.quali_ovr.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {d.consistency_ovr.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {d.racecraft_ovr.toFixed(1)}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#A1A3AD] tabular-nums">
                        {d.experience_ovr.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#D4D6DF] tabular-nums">
                        {d.career_wins} / {d.career_starts}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > limit && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-5 py-3.5 text-xs text-[#A1A3AD]">
            <span className="font-mono tabular-nums">
              Mostrando {offset + 1}–{Math.min(offset + limit, total)} de {total}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - limit))}
                className="focus-ring rounded-lg border border-white/[0.12] bg-[#191B21] px-3.5 py-1.5 font-semibold text-[#F4F3EF] transition-colors hover:bg-white/[0.08] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={offset + limit >= total}
                onClick={() => setOffset(offset + limit)}
                className="focus-ring rounded-lg border border-white/[0.12] bg-[#191B21] px-3.5 py-1.5 font-semibold text-[#F4F3EF] transition-colors hover:bg-white/[0.08] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </SurfacePanel>
    </div>
  );
}
