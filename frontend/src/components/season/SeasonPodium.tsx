import { dataTierLabel } from '../../constants/pillars';
import type { SeasonDriverRating } from '../../types/f1';
import { DriverCard } from '../DriverCard';

interface SeasonPodiumProps {
  year: number;
  roundsAnalyzed: number;
  drivers: SeasonDriverRating[];
}

export function SeasonPodium({ year, roundsAnalyzed, drivers }: SeasonPodiumProps) {
  return (
    <section aria-labelledby="podium-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="podium-heading"
          className="font-display text-xl font-bold tracking-tight text-[#F4F3EF]"
        >
          Pódio do modelo — {year}{' '}
          <span className="font-sans text-xs font-medium text-[#A1A3AD]">
            ({roundsAnalyzed} GPs analisados)
          </span>
        </h2>
        <span className="text-xs text-[#A1A3AD]">
          Selecione qualquer piloto para auditoria completa
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {drivers.map((d, idx) => (
          <DriverCard
            key={d.driver_id}
            featured={idx === 0}
            rank={d.rank}
            reference={d.reference}
            name={d.name}
            abbreviation={d.abbreviation}
            nationality={d.nationality}
            countryCode={d.country_code}
            teamName={d.team_name}
            teamColor={d.team_color}
            overall={d.overall}
            overallRaw={d.overall_raw}
            overallCi={d.overall_ci}
            badges={d.badges}
            pace={d.pace_ovr}
            qualifying={d.quali_ovr}
            consistency={d.consistency_ovr}
            racecraft={d.racecraft_ovr}
            experience={d.experience_ovr}
            racesCount={d.races_count}
            carRating={d.car_rating}
            shrinkageWeight={d.shrinkage_weight}
            subtitle={dataTierLabel(d.data_tier)}
          />
        ))}
      </div>
    </section>
  );
}
