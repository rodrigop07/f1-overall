import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, isAbortError } from '../api/client';
import { DriverHero } from '../components/driver/DriverHero';
import { DriverHygienePanel } from '../components/driver/DriverHygienePanel';
import { DriverProgressionChart } from '../components/driver/DriverProgressionChart';
import { DriverRecentRacesTable } from '../components/driver/DriverRecentRacesTable';
import { DriverSpecialtiesPanel } from '../components/driver/DriverSpecialtiesPanel';
import { DriverTeammatesTable } from '../components/driver/DriverTeammatesTable';
import { PillarBars } from '../components/PillarBars';
import { PillarRadar } from '../components/PillarRadar';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageSkeleton } from '../components/ui/SkeletonBlock';
import { SurfacePanel } from '../components/ui/SurfacePanel';
import type { DriverProfileResponse } from '../types/f1';

export function DriverProfilePage() {
  const { driverRef } = useParams<{ driverRef: string }>();
  const [data, setData] = useState<DriverProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [viewScope, setViewScope] = useState<'alltime' | 'current'>('alltime');

  useEffect(() => {
    if (!driverRef) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    api
      .getDriverProfile(driverRef, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setData(res);
          setViewScope(res.current_rating ? 'current' : 'alltime');
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Piloto não encontrado');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [driverRef, reloadTick]);

  if (loading) {
    return <PageSkeleton />;
  }

  if (error || !data) {
    return (
      <ErrorBanner
        message={error || 'Piloto não encontrado'}
        onRetry={() => setReloadTick((t) => t + 1)}
      />
    );
  }

  const { driver, current_rating, seasons, teammates, hygiene_summary, recent_races } = data;
  const active = viewScope === 'current' && current_rating ? current_rating : driver;
  const teamColor =
    viewScope === 'current' && current_rating
      ? current_rating.team_color
      : driver.primary_team_color;

  return (
    <div className="page-enter space-y-8 sm:space-y-10">
      <DriverHero
        driver={driver}
        active={active}
        currentRating={current_rating}
        teamColor={teamColor}
        viewScope={viewScope}
        onViewScopeChange={setViewScope}
      />

      {/* Radar + 5 Pillar Bars + Hygiene Audit */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SurfacePanel
          title="Radar dos 5 Pilares"
          description="Comparado à média base do grid (82)."
        >
          <PillarRadar
            primary={{
              name: driver.name,
              color: teamColor || '#E11D2E',
              pace: active.pace_ovr,
              qualifying: active.quali_ovr,
              consistency: active.consistency_ovr,
              racecraft: active.racecraft_ovr,
              experience: active.experience_ovr,
            }}
            height={280}
          />
        </SurfacePanel>

        <SurfacePanel
          title="Detalhamento Ponderado"
          description="Notas convertidas de Z-scores padronizados após Bayesian Shrinkage."
        >
          <PillarBars
            pace={active.pace_ovr}
            qualifying={active.quali_ovr}
            consistency={active.consistency_ovr}
            racecraft={active.racecraft_ovr}
            experience={active.experience_ovr}
          />
        </SurfacePanel>

        <DriverHygienePanel hygieneSummary={hygiene_summary} />
      </div>

      <DriverSpecialtiesPanel
        wetOvr={active.wet_ovr}
        streetOvr={active.street_ovr}
        highSpeedOvr={active.high_speed_ovr}
        tyreMgmtOvr={active.tyre_mgmt_ovr}
      />

      <DriverProgressionChart seasons={seasons} />

      <DriverTeammatesTable
        driverName={driver.name}
        driverRef={driver.reference}
        teammates={teammates}
      />

      <DriverRecentRacesTable recentRaces={recent_races} />
    </div>
  );
}
