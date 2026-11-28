import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRightLeft, Scale } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { EqualMachineryView } from '../components/what-if/EqualMachineryView';
import { SeatSwapView } from '../components/what-if/SeatSwapView';
import type {
  CarSeasonRating,
  DriverSummary,
  EqualMachineryResponse,
  SeasonMeta,
  SeatSwapResponse,
} from '../types/f1';

export function WhatIfPage() {
  const [searchParams] = useSearchParams();
  const yrParam = Number(searchParams.get('year'));
  const initYear = yrParam && !Number.isNaN(yrParam) ? yrParam : 2021;

  const [tab, setTab] = useState<'equal' | 'swap'>('equal');
  const [seasons, setSeasons] = useState<SeasonMeta[]>([]);
  const [allDrivers, setAllDrivers] = useState<DriverSummary[]>([]);

  // Tab 1: Equal Machinery
  const [equalYear, setEqualYear] = useState<number>(initYear);
  const [excludeMechDnf, setExcludeMechDnf] = useState(true);
  const [equalData, setEqualData] = useState<EqualMachineryResponse | null>(null);
  const [equalLoading, setEqualLoading] = useState(false);

  // Tab 2: Seat Swap Monte Carlo
  const [swapYear, setSwapYear] = useState<number>(initYear);
  const [swapDriverRef, setSwapDriverRef] = useState<string>('alonso');
  const [driverQuery, setDriverQuery] = useState('');
  const [seasonCars, setSeasonCars] = useState<CarSeasonRating[]>([]);
  const [targetTeamId, setTargetTeamId] = useState<number>(0);
  const [nSims, setNSims] = useState<number>(500);
  const [swapData, setSwapData] = useState<SeatSwapResponse | null>(null);
  const [swapLoading, setSwapLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const swapControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .getSeasons(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setSeasons(res.seasons);
      })
      .catch(() => {});
    api
      .getDriversList('', controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setAllDrivers(res.drivers);
      })
      .catch(() => {});

    return () => {
      controller.abort();
      swapControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (tab !== 'equal') return;
    const controller = new AbortController();
    setEqualLoading(true);
    setError(null);
    api
      .getEqualMachinery(equalYear, excludeMechDnf, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setEqualData(res);
      })
      .catch((err) => {
        if (!controller.signal.aborted && !isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Erro ao simular temporada');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setEqualLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [tab, equalYear, excludeMechDnf]);

  useEffect(() => {
    const controller = new AbortController();
    api
      .getSeasonRankings(swapYear, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setSeasonCars(res.cars);
        if (res.cars.length > 0) {
          setTargetTeamId((prev) =>
            res.cars.some((c) => c.team_id === prev) ? prev : res.cars[0].team_id
          );
        }
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, [swapYear]);

  const filteredDrivers = useMemo(() => {
    const q = driverQuery.trim().toLowerCase();
    const list = q
      ? allDrivers.filter((d) => d.name.toLowerCase().includes(q) || d.reference.includes(q))
      : allDrivers;
    return list.slice(0, 60);
  }, [allDrivers, driverQuery]);

  const runSeatSwap = () => {
    if (!targetTeamId || !swapDriverRef) return;
    swapControllerRef.current?.abort();
    const controller = new AbortController();
    swapControllerRef.current = controller;

    setSwapLoading(true);
    setError(null);
    api
      .simulateSeatSwap(
        {
          driver_ref: swapDriverRef,
          target_team_id: targetTeamId,
          year: swapYear,
          n_sims: nSims,
        },
        controller.signal
      )
      .then((res) => {
        if (!controller.signal.aborted) setSwapData(res);
      })
      .catch((err) => {
        if (!controller.signal.aborted && !isAbortError(err)) {
          setError(err instanceof Error ? err.message : 'Erro ao simular troca de assento');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSwapLoading(false);
      });
  };

  return (
    <div className="page-enter space-y-10">
      <PageHeader
        context="Laboratório Contrafactual"
        accentColor="#D9A74A"
        title={'Simulador "E se...?" (Carros Iguais e Troca de Assento)'}
        description="Recalcule campeonatos mundiais removendo a diferença entre carros ou simule temporadas em Monte Carlo colocando qualquer piloto em outro carro."
        actions={
          <SegmentedControl
            ariaLabel="Modo do simulador contrafactual"
            value={tab}
            onChange={setTab}
            options={[
              {
                value: 'equal',
                label: 'Carros Iguais',
                icon: <Scale className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'swap',
                label: 'Troca de Assento (Monte Carlo)',
                icon: <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />,
              },
            ]}
          />
        }
      />

      {error && <ErrorBanner message={error} />}

      {tab === 'equal' && (
        <EqualMachineryView
          seasons={seasons}
          equalYear={equalYear}
          onEqualYearChange={setEqualYear}
          excludeMechDnf={excludeMechDnf}
          onExcludeMechDnfChange={setExcludeMechDnf}
          equalLoading={equalLoading}
          equalData={equalData}
        />
      )}

      {tab === 'swap' && (
        <SeatSwapView
          seasons={seasons}
          filteredDrivers={filteredDrivers}
          driverQuery={driverQuery}
          onDriverQueryChange={setDriverQuery}
          swapDriverRef={swapDriverRef}
          onSwapDriverRefChange={setSwapDriverRef}
          swapYear={swapYear}
          onSwapYearChange={setSwapYear}
          seasonCars={seasonCars}
          targetTeamId={targetTeamId}
          onTargetTeamIdChange={setTargetTeamId}
          nSims={nSims}
          onNSimsChange={setNSims}
          swapLoading={swapLoading}
          onRunSeatSwap={runSeatSwap}
          swapData={swapData}
        />
      )}
    </div>
  );
}
