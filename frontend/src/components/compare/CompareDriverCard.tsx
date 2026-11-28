import { Link } from 'react-router-dom';
import type { CompareDriverSide } from '../../types/f1';
import { CountryFlag } from '../CountryFlag';
import { DriverAvatar } from '../DriverAvatar';
import { OverallBadge } from '../OverallBadge';

type ActiveRating = NonNullable<CompareDriverSide['active_rating']> | CompareDriverSide;

interface CompareDriverCardProps {
  sideLabel: string;
  accentColor: string;
  driver: CompareDriverSide;
  activeRating: ActiveRating;
}

export function CompareDriverCard({
  sideLabel,
  accentColor,
  driver,
  activeRating,
}: CompareDriverCardProps) {
  const teamName = 'team_name' in activeRating ? activeRating.team_name : activeRating.primary_team_name;
  const avatarColor =
    'team_color' in activeRating ? activeRating.team_color : driver.primary_team_color;
  const ci = activeRating.overall_ci ?? driver.overall_ci;

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#121317] p-5 pl-6">
      <div
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />

      <div className="flex items-start gap-3.5">
        <DriverAvatar
          reference={driver.reference}
          name={driver.name}
          abbreviation={driver.abbreviation}
          teamColor={avatarColor}
          size="lg"
        />
        <div className="min-w-0">
          <span
            className="text-xs font-semibold"
            style={{ color: accentColor }}
          >
            {sideLabel}
          </span>
          <Link
            to={`/drivers/${driver.reference}`}
            className="focus-ring mt-0.5 flex items-center gap-2 rounded font-display text-2xl font-bold tracking-tight text-[#F4F3EF] transition-colors hover:text-white"
          >
            <CountryFlag
              countryCode={driver.country_code}
              nationality={driver.nationality}
              size="sm"
            />
            <span className="truncate">{driver.name}</span>
          </Link>
          <p className="text-xs text-[#A1A3AD]">
            {teamName} · {driver.first_year}–{driver.last_year}
          </p>
        </div>
      </div>

      <div className="my-5 flex items-center justify-between gap-4">
        <dl className="space-y-1.5 text-xs text-[#A1A3AD]">
          <div className="flex items-center gap-2">
            <dt>Títulos:</dt>
            <dd className="font-mono font-bold text-[#F4F3EF] tabular-nums">
              {driver.championships}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>Vitórias:</dt>
            <dd className="font-mono font-bold text-[#F4F3EF] tabular-nums">
              {driver.career_wins}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>GPs:</dt>
            <dd className="font-mono font-bold text-[#F4F3EF] tabular-nums">
              {driver.career_starts}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt>Auge 3A:</dt>
            <dd className="font-mono font-bold text-[#D9A74A] tabular-nums">
              {driver.peak_overall.toFixed(1)}
            </dd>
          </div>
        </dl>
        <OverallBadge score={activeRating.overall} size="xl" showTier />
      </div>

      <div className="border-t border-white/[0.06] pt-3 font-mono text-[11px] text-[#A1A3AD] tabular-nums">
        Overall exato: {activeRating.overall_raw.toFixed(2)} ± {ci.toFixed(1)}
      </div>
    </div>
  );
}
