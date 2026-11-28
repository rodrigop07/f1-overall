import { Link } from 'react-router-dom';
import { Award, ShieldAlert, Sparkles } from 'lucide-react';
import { dataTierLabel } from '../constants/pillars';
import { CountryFlag } from './CountryFlag';
import { DriverAvatar } from './DriverAvatar';
import { OverallBadge } from './OverallBadge';
import { PillarBars } from './PillarBars';

export { dataTierLabel };

interface DriverCardProps {
  rank?: number;
  reference: string;
  name: string;
  abbreviation?: string | null;
  nationality?: string | null;
  countryCode?: string | null;
  teamName: string;
  teamColor: string;
  overall: number;
  overallRaw?: number;
  overallCi?: number;
  badges?: string[];
  pace: number;
  qualifying: number;
  consistency: number;
  racecraft: number;
  experience: number;
  racesCount: number;
  carRating?: number;
  championships?: number;
  shrinkageWeight?: number;
  subtitle?: string;
  featured?: boolean;
}

export function DriverCard({
  rank,
  reference,
  name,
  abbreviation,
  nationality,
  countryCode,
  teamName,
  teamColor,
  overall,
  overallRaw,
  overallCi,
  badges,
  pace,
  qualifying,
  consistency,
  racecraft,
  experience,
  racesCount,
  carRating,
  championships,
  shrinkageWeight,
  subtitle,
  featured = false,
}: DriverCardProps) {
  const isShrunk = shrinkageWeight !== undefined && shrinkageWeight < 0.7;
  const accent = teamColor || '#E11D2E';

  return (
    <Link
      to={`/drivers/${reference}`}
      className={`focus-ring group relative flex flex-col justify-between overflow-hidden rounded-xl border p-5 pl-6 transition-colors duration-150 ${
        featured
          ? 'border-white/[0.16] bg-[#15171D] hover:border-white/[0.25] hover:bg-[#191B23]'
          : 'border-white/[0.08] bg-[#121317] hover:border-white/[0.16] hover:bg-[#16181F]'
      }`}
    >
      {/* Left team telemetry stripe */}
      <div
        className="absolute inset-y-0 left-0 w-[3px] transition-all duration-150 group-hover:w-1"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex items-start gap-3">
            <DriverAvatar
              reference={reference}
              name={name}
              abbreviation={abbreviation}
              teamColor={accent}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {rank !== undefined && (
                  <span
                    className={`inline-flex h-5 min-w-6 items-center justify-center rounded px-1.5 font-mono text-[11px] font-bold ${
                      rank === 1
                        ? 'bg-[#D9A74A]/18 text-[#D9A74A] border border-[#D9A74A]/35'
                        : 'bg-white/[0.07] text-[#F4F3EF]'
                    }`}
                  >
                    P{rank}
                  </span>
                )}
                {(countryCode || nationality) && (
                  <CountryFlag countryCode={countryCode} nationality={nationality} size="xs" />
                )}
                {abbreviation && (
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#A1A3AD]">
                    {abbreviation}
                  </span>
                )}
                {championships !== undefined && championships > 0 && (
                  <span className="inline-flex items-center gap-1 rounded border border-[#D9A74A]/30 bg-[#D9A74A]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#D9A74A]">
                    <Award className="h-2.5 w-2.5" aria-hidden="true" /> {championships}x
                  </span>
                )}
              </div>

              <h3 className="mt-1.5 truncate font-display text-2xl font-bold tracking-tight text-[#F4F3EF] transition-colors group-hover:text-white">
                {name}
              </h3>
              <p className="flex items-center gap-1.5 truncate text-xs font-medium text-[#A1A3AD]">
                <span
                  className="inline-block h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                <span className="truncate">{teamName}</span>
              </p>
              {subtitle && <p className="mt-0.5 text-[11px] text-[#A1A3AD]">{subtitle}</p>}
            </div>
          </div>

          <div className="shrink-0 text-right">
            <OverallBadge score={overall} size="lg" showTier />
            {overallRaw !== undefined && (
              <div className="mt-1 font-mono text-[11px] text-[#A1A3AD] tabular-nums">
                {overallRaw.toFixed(2)}
                {overallCi !== undefined && (
                  <span className="text-[#828594]"> ± {overallCi.toFixed(1)}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {badges && badges.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {badges.slice(0, 2).map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1 rounded-md border border-[#D9A74A]/25 bg-[#D9A74A]/10 px-2 py-0.5 text-[11px] font-medium text-[#E5C07B]"
              >
                <Sparkles className="h-2.5 w-2.5 text-[#D9A74A]" aria-hidden="true" />
                {badge}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4">
          <PillarBars
            compact
            pace={pace}
            qualifying={qualifying}
            consistency={consistency}
            racecraft={racecraft}
            experience={experience}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-[#A1A3AD]">
        <span className="font-mono tabular-nums">{racesCount} GPs na amostra</span>
        <div className="flex items-center gap-2.5">
          {isShrunk && (
            <span
              className="inline-flex items-center gap-1 text-[#D9A74A]"
              title={`Bayesian Shrinkage ativo (confiança ${(shrinkageWeight! * 100).toFixed(0)}%)`}
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shrinkage</span>
            </span>
          )}
          {carRating !== undefined && (
            <span className="font-mono tabular-nums">
              Carro <strong className="text-[#F4F3EF]">{carRating.toFixed(1)}</strong>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
