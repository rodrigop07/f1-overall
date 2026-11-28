import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, Car, Search, Trophy } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, isAbortError } from '../api/client';
import { CountryFlag } from '../components/CountryFlag';
import { DriverAvatar } from '../components/DriverAvatar';
import { OverallBadge } from '../components/OverallBadge';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { CardGridSkeleton } from '../components/ui/SkeletonBlock';
import { SurfacePanel } from '../components/ui/SurfacePanel';
import {
  CHART_AXIS_STROKE,
  CHART_GRID_STROKE,
  CHART_TICK,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../constants/chartTheme';
import type { TeamLineageDetailResponse, TeamLineageSummary } from '../types/f1';

export function TeamsLineagePage() {
  const { slug } = useParams<{ slug?: string }>();
  const [lineages, setLineages] = useState<TeamLineageSummary[]>([]);
  const [detail, setDetail] = useState<TeamLineageDetailResponse | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    if (slug) {
      api
        .getTeamLineageDetail(slug, controller.signal)
        .then((res) => {
          if (!controller.signal.aborted) setDetail(res);
        })
        .catch((err) => {
          if (!controller.signal.aborted && !isAbortError(err)) {
            setError(err instanceof Error ? err.message : 'Equipe não encontrada');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    } else {
      setDetail(null);
      api
        .getTeamLineages(controller.signal)
        .then((res) => {
          if (!controller.signal.aborted) setLineages(res.lineages);
        })
        .catch((err) => {
          if (!controller.signal.aborted && !isAbortError(err)) {
            setError(err instanceof Error ? err.message : 'Erro ao carregar linhagens');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }

    return () => {
      controller.abort();
    };
  }, [slug, reloadTick]);

  const filteredLineages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lineages;
    return lineages.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.era_names.some((en) => en.toLowerCase().includes(q)) ||
        (l.top_driver_name && l.top_driver_name.toLowerCase().includes(q))
    );
  }, [lineages, search]);

  return (
    <div className="page-enter space-y-10">
      <PageHeader
        backLink={slug ? { to: '/teams', label: 'Todas as Franquias' } : undefined}
        context={!slug ? 'Linhagens Históricas de Construtores' : undefined}
        accentColor={slug && detail ? detail.primary_color : '#E11D2E'}
        title={slug && detail ? detail.name : 'Equipes e Franquias da F1 (1950–2026)'}
        description={
          slug && detail
            ? 'Evolução anual do Índice do Chassi isolado via modelo LMM e Hall da Fama histórico da franquia.'
            : 'Acompanhe as linhagens reais de fábricas (ex.: Tyrrell → Brawn → Mercedes, Stewart → Red Bull, Toleman → Alpine) e seus melhores pilotos.'
        }
        actions={
          !slug ? (
            <div className="relative w-full sm:w-72">
              <label htmlFor="teams-search" className="sr-only">
                Buscar equipe ou piloto
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#828594]"
                aria-hidden="true"
              />
              <input
                id="teams-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar equipe ou piloto..."
                className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#121317] py-2 pl-9 pr-3 text-sm text-[#F4F3EF] placeholder:text-[#828594]"
              />
            </div>
          ) : undefined
        }
      />

      {loading && <CardGridSkeleton count={6} heightClass="h-44" />}

      {error && (
        <ErrorBanner message={error} onRetry={() => setReloadTick((t) => t + 1)} />
      )}

      {/* Lineages Cards Grid */}
      {!loading && !slug && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredLineages.map((lin) => (
            <Link
              key={lin.slug}
              to={`/teams/${lin.slug}`}
              className="focus-ring group relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#121317] p-5 pl-6 transition-colors duration-150 hover:border-white/[0.18] hover:bg-[#16181F]"
            >
              <div
                className="absolute inset-y-0 left-0 w-[3px] transition-all duration-150 group-hover:w-1"
                style={{ backgroundColor: lin.primary_color || '#E11D2E' }}
                aria-hidden="true"
              />

              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-bold tracking-tight text-[#F4F3EF] transition-colors group-hover:text-white">
                      {lin.name}
                    </h2>
                    <div className="mt-1 font-mono text-xs text-[#A1A3AD] tabular-nums">
                      {lin.first_year}–{lin.last_year} · {lin.seasons_count} temporadas
                    </div>
                  </div>
                  <OverallBadge score={Math.round(lin.peak_car_rating)} size="sm" />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lin.era_names.map((en) => (
                    <span
                      key={en}
                      className="rounded border border-white/[0.09] bg-[#0D0E12] px-2 py-0.5 text-[11px] font-medium text-[#D4D6DF]"
                    >
                      {en}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-xs">
                <div>
                  <div className="text-[11px] text-[#A1A3AD]">Vitórias</div>
                  <div className="mt-0.5 flex items-center gap-1 font-mono font-bold text-[#F4F3EF] tabular-nums">
                    <Trophy className="h-3 w-3 text-[#D9A74A]" aria-hidden="true" />
                    <span>{lin.race_wins}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#A1A3AD]">Pico Chassi</div>
                  <div className="mt-0.5 font-mono font-bold text-[#2DD4BF] tabular-nums">
                    {lin.peak_car_rating.toFixed(1)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#A1A3AD]">Ícone</div>
                  <div className="mt-0.5 truncate font-semibold text-[#F4F3EF]">
                    {lin.top_driver_name ?? '—'}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Detail View */}
      {!loading && slug && detail && (
        <div className="space-y-8">
          <div className="flex flex-wrap gap-2">
            {detail.era_names.map((en) => (
              <span
                key={en}
                className="rounded-lg border border-white/[0.09] bg-[#121317] px-3 py-1 text-xs font-semibold text-[#F4F3EF]"
              >
                {en}
              </span>
            ))}
          </div>

          <SurfacePanel
            title="Linha do Tempo de Força do Carro (Índice LMM 60–99)"
            icon={<Car className="h-4 w-4 text-[#E11D2E]" aria-hidden="true" />}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={detail.timeline}>
                  <defs>
                    <linearGradient id="team-car-rating-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={detail.primary_color || '#E11D2E'}
                        stopOpacity={0.42}
                      />
                      <stop
                        offset="95%"
                        stopColor={detail.primary_color || '#E11D2E'}
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={CHART_GRID_STROKE} strokeDasharray="3 3" />
                  <XAxis dataKey="year" stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
                  <YAxis domain={[60, 99]} stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                    labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  />
                  <Area
                    type="monotone"
                    dataKey="car_rating"
                    name="Índice do Carro"
                    stroke={detail.primary_color || '#E11D2E'}
                    strokeWidth={3}
                    fill="url(#team-car-rating-grad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SurfacePanel>

          <SurfacePanel
            noPadding
            title="Hall da Fama da Franquia"
            description="Principais pilotos que correram pela linhagem ordenados por vitórias e auge no carro."
            icon={<Award className="h-4 w-4 text-[#D9A74A]" aria-hidden="true" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-[#0D0E12] text-[11px] uppercase tracking-wider text-[#A1A3AD]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Piloto
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Período na Equipe
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Largadas
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Vitórias
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Pódios
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Auge na Equipe
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      OVR Carreira
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {detail.hall_of_fame.map((d) => (
                    <tr key={d.driver_id} className="group transition-colors hover:bg-white/[0.03]">
                      <td className="px-4 py-3">
                        <Link
                          to={`/drivers/${d.reference}`}
                          className="focus-ring flex items-center gap-2.5 rounded-md"
                        >
                          <DriverAvatar
                            reference={d.reference}
                            name={d.name}
                            teamColor={detail.primary_color}
                            size="xs"
                          />
                          <div className="flex items-center gap-1.5 font-semibold text-[#F4F3EF] transition-colors group-hover:text-white">
                            <CountryFlag
                              countryCode={d.country_code}
                              nationality={d.nationality}
                              size="xs"
                            />
                            <span>{d.name}</span>
                          </div>
                        </Link>
                      </td>
                      <td className="px-3 py-3 font-mono text-[#D4D6DF] tabular-nums">
                        {d.first_year}–{d.last_year}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {d.starts_for_team}
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-[#D9A74A] tabular-nums">
                        {d.wins_for_team}
                      </td>
                      <td className="px-3 py-3 font-mono text-[#F4F3EF] tabular-nums">
                        {d.podiums_for_team}
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-[#F4F3EF] tabular-nums">
                        {d.peak_stint_ovr !== null ? d.peak_stint_ovr.toFixed(1) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {d.alltime_overall !== null ? (
                          <OverallBadge score={d.alltime_overall} size="sm" />
                        ) : (
                          <span className="text-[#A1A3AD]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SurfacePanel>
        </div>
      )}
    </div>
  );
}
