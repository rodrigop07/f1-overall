import { Link } from 'react-router-dom';
import { Award, GitCompareArrows, Sparkles } from 'lucide-react';
import type { AllTimeDriverRating, SeasonDriverRating } from '../../types/f1';
import { CountryFlag } from '../CountryFlag';
import { DriverAvatar } from '../DriverAvatar';
import { ExportCardButton } from '../ExportCardButton';
import { OverallBadge } from '../OverallBadge';
import { MetricTile } from '../ui/MetricTile';
import { SegmentedControl } from '../ui/SegmentedControl';

interface DriverHeroProps {
  driver: AllTimeDriverRating;
  active: AllTimeDriverRating | SeasonDriverRating;
  currentRating: SeasonDriverRating | null;
  teamColor: string;
  viewScope: 'alltime' | 'current';
  onViewScopeChange: (scope: 'alltime' | 'current') => void;
}

export function DriverHero({
  driver,
  active,
  currentRating,
  teamColor,
  viewScope,
  onViewScopeChange,
}: DriverHeroProps) {
  const accent = teamColor || '#E11D2E';
  const activeBadges = active.badges?.length ? active.badges : driver.badges;

  return (
    <section className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#121317] p-6 pl-7 sm:p-7 sm:pl-8">
      <div
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <DriverAvatar
            reference={driver.reference}
            name={driver.name}
            abbreviation={driver.abbreviation}
            teamColor={accent}
            size="xl"
          />

          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-white/[0.1] bg-[#191B21] px-2 py-0.5 font-mono text-xs font-bold text-[#F4F3EF]">
                All-Time #{driver.alltime_rank}
              </span>
              {driver.championships > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#D9A74A]/35 bg-[#D9A74A]/12 px-2.5 py-0.5 text-xs font-semibold text-[#D9A74A]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" /> {driver.championships}x Campeão
                  Mundial
                </span>
              )}
              <span className="font-mono text-xs text-[#A1A3AD]">
                {driver.first_year}–{driver.last_year} · Auge {driver.peak_years}
              </span>
            </div>

            <div>
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#F4F3EF] leading-none sm:text-5xl">
                {driver.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#A1A3AD]">
                <CountryFlag
                  countryCode={driver.country_code}
                  nationality={driver.nationality}
                  size="sm"
                  showLabel
                />
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#D4D6DF]">
                  {currentRating ? currentRating.team_name : driver.primary_team_name}
                </span>
              </div>
            </div>

            {activeBadges?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeBadges.map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 rounded-md border border-[#D9A74A]/25 bg-[#D9A74A]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E5C07B]"
                  >
                    <Sparkles className="h-3 w-3 text-[#D9A74A]" aria-hidden="true" />
                    {b}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
              <MetricTile compact label="Largadas" value={driver.career_starts} />
              <MetricTile compact label="Vitórias" value={driver.career_wins} />
              <MetricTile compact label="Pódios" value={driver.career_podiums} />
              <MetricTile
                compact
                tone="gold"
                label="Auge 3 anos"
                value={driver.peak_overall.toFixed(1)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to={`/compare?a=${driver.reference}`}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[#E11D2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c81827]"
              >
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                <span>Comparar Piloto</span>
              </Link>
              <ExportCardButton
                data={{
                  mode: 'driver',
                  name: driver.name,
                  reference: driver.reference,
                  teamName: currentRating ? currentRating.team_name : driver.primary_team_name,
                  teamColor: accent,
                  nationality: driver.nationality,
                  overall: active.overall,
                  overallRaw: active.overall_raw,
                  overallCi: active.overall_ci,
                  subtitle:
                    viewScope === 'current' && currentRating
                      ? `Forma Atual (${currentRating.year})`
                      : `Histórico Carreira (${driver.first_year}–${driver.last_year})`,
                  pillars: {
                    pace: active.pace_ovr,
                    qualifying: active.quali_ovr,
                    consistency: active.consistency_ovr,
                    racecraft: active.racecraft_ovr,
                    experience: active.experience_ovr,
                  },
                  specialties: {
                    wet: active.wet_ovr,
                    street: active.street_ovr,
                    highSpeed: active.high_speed_ovr,
                    tyre: active.tyre_mgmt_ovr,
                  },
                  badges: activeBadges,
                  stats: [
                    { label: 'GPs', value: String(driver.career_starts) },
                    { label: 'Vitórias', value: String(driver.career_wins) },
                    { label: 'Títulos', value: `${driver.championships}x` },
                  ],
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
          {currentRating && (
            <SegmentedControl
              ariaLabel="Escopo da avaliação do piloto"
              size="sm"
              value={viewScope}
              onChange={onViewScopeChange}
              options={[
                { value: 'current', label: `Forma Atual (${currentRating.year})` },
                { value: 'alltime', label: 'Histórico Carreira' },
              ]}
            />
          )}

          <div className="flex items-center gap-4">
            <div className="text-left lg:text-right">
              <div className="text-xs font-semibold text-[#A1A3AD]">
                {viewScope === 'current' ? 'Overall Atual' : 'Overall Histórico'}
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#A1A3AD] tabular-nums">
                exato {active.overall_raw.toFixed(2)} ± {active.overall_ci.toFixed(1)}
              </div>
            </div>
            <OverallBadge score={active.overall} size="xl" showTier />
          </div>
        </div>
      </div>
    </section>
  );
}
