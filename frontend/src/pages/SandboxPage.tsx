import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { api, isAbortError } from '../api/client';
import { ModelDiagnosticsSection } from '../components/sandbox/ModelDiagnosticsSection';
import { SandboxControls } from '../components/sandbox/SandboxControls';
import type { WeightsPctState } from '../components/sandbox/SandboxControls';
import { SandboxResultsTable } from '../components/sandbox/SandboxResultsTable';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { PageHeader } from '../components/ui/PageHeader';
import type { DiagnosticsResponse, SimulateResponse } from '../types/f1';

const DEFAULT_WEIGHTS: WeightsPctState = {
  pace: 35,
  qualifying: 25,
  consistency: 20,
  racecraft: 15,
  experience: 5,
};

export function SandboxPage() {
  const [scope, setScope] = useState<'current' | 'season' | 'alltime'>('current');
  const [year, setYear] = useState<number>(2026);
  const [weightsPct, setWeightsPct] = useState<WeightsPctState>(DEFAULT_WEIGHTS);
  const [shrinkageM, setShrinkageM] = useState(10);
  const [halfLife, setHalfLife] = useState(16);
  const [baseOvr, setBaseOvr] = useState(82);
  const [scaleFactor, setScaleFactor] = useState(6);

  const [simData, setSimData] = useState<SimulateResponse | null>(null);
  const [simLoading, setSimLoading] = useState(true);
  const [simError, setSimError] = useState<string | null>(null);
  const [diag, setDiag] = useState<DiagnosticsResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .getDiagnostics(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setDiag(res);
      })
      .catch(() => {});
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setSimLoading(true);
    setSimError(null);

    const timer = window.setTimeout(() => {
      const sum =
        weightsPct.pace +
          weightsPct.qualifying +
          weightsPct.consistency +
          weightsPct.racecraft +
          weightsPct.experience || 1;
      api
        .simulate(
          {
            scope,
            year: scope === 'season' ? year : null,
            weights: {
              pace: weightsPct.pace / sum,
              qualifying: weightsPct.qualifying / sum,
              consistency: weightsPct.consistency / sum,
              racecraft: weightsPct.racecraft / sum,
              experience: weightsPct.experience / sum,
            },
            shrinkage_m: shrinkageM,
            half_life_races: halfLife,
            base_ovr: baseOvr,
            scale_factor: scaleFactor,
            min_starts: scope === 'alltime' ? 10 : 0,
            limit: 30,
          },
          controller.signal
        )
        .then((res) => {
          if (!controller.signal.aborted) setSimData(res);
        })
        .catch((err) => {
          if (!controller.signal.aborted && !isAbortError(err)) {
            setSimError(err instanceof Error ? err.message : 'Erro ao simular parâmetros');
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setSimLoading(false);
        });
    }, 60);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [scope, year, weightsPct, shrinkageM, halfLife, baseOvr, scaleFactor]);

  const totalPct =
    weightsPct.pace +
    weightsPct.qualifying +
    weightsPct.consistency +
    weightsPct.racecraft +
    weightsPct.experience;

  const normalizeWeights = () => {
    if (totalPct <= 0) return;
    setWeightsPct({
      pace: Math.round((weightsPct.pace / totalPct) * 100),
      qualifying: Math.round((weightsPct.qualifying / totalPct) * 100),
      consistency: Math.round((weightsPct.consistency / totalPct) * 100),
      racecraft: Math.round((weightsPct.racecraft / totalPct) * 100),
      experience: Math.round((weightsPct.experience / totalPct) * 100),
    });
  };

  const resetDefaults = () => {
    setWeightsPct(DEFAULT_WEIGHTS);
    setShrinkageM(10);
    setHalfLife(scope === 'current' ? 16 : 14);
    setBaseOvr(82);
    setScaleFactor(6);
  };

  return (
    <div className="page-enter space-y-10 sm:space-y-12">
      <PageHeader
        context="Simulação Estatística em Tempo Real"
        accentColor="#2DD4BF"
        title="Sandbox de Metodologia e Auditoria do Modelo"
        description="Ajuste pesos dos 5 pilares, fator de Bayesian Shrinkage (m), decaimento exponencial (H) e escala 0–99 para observar o impacto imediato no ranking."
        actions={
          simData ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 px-3.5 py-2 font-mono text-xs font-bold text-[#2DD4BF] tabular-nums">
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>Recalculado em {simData.elapsed_ms.toFixed(1)} ms</span>
            </div>
          ) : undefined
        }
      />

      {simError && <ErrorBanner message={simError} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SandboxControls
          scope={scope}
          onScopeChange={setScope}
          year={year}
          onYearChange={setYear}
          weightsPct={weightsPct}
          onWeightChange={(key, value) =>
            setWeightsPct((prev) => ({ ...prev, [key]: value }))
          }
          totalPct={totalPct}
          onNormalizeWeights={normalizeWeights}
          shrinkageM={shrinkageM}
          onShrinkageChange={setShrinkageM}
          halfLife={halfLife}
          onHalfLifeChange={setHalfLife}
          baseOvr={baseOvr}
          onBaseOvrChange={setBaseOvr}
          scaleFactor={scaleFactor}
          onScaleFactorChange={setScaleFactor}
          onResetDefaults={resetDefaults}
        />

        <SandboxResultsTable results={simData?.results} loading={simLoading} />
      </div>

      {diag && <ModelDiagnosticsSection diag={diag} />}
    </div>
  );
}
