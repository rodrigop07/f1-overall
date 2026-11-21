import type { CSSProperties } from 'react';
import { RotateCcw } from 'lucide-react';
import { SegmentedControl } from '../ui/SegmentedControl';
import { SurfacePanel } from '../ui/SurfacePanel';

export interface WeightsPctState {
  pace: number;
  qualifying: number;
  consistency: number;
  racecraft: number;
  experience: number;
}

const WEIGHT_FIELDS = [
  ['pace', 'Ritmo de Corrida', '#E11D2E'],
  ['qualifying', 'Classificação', '#38BDF8'],
  ['consistency', 'Consistência / Consciência', '#2DD4BF'],
  ['racecraft', 'Combate / Racecraft', '#D9A74A'],
  ['experience', 'Experiência', '#A78BFA'],
] as const;

interface SandboxControlsProps {
  scope: 'current' | 'season' | 'alltime';
  onScopeChange: (scope: 'current' | 'season' | 'alltime') => void;
  year: number;
  onYearChange: (year: number) => void;
  weightsPct: WeightsPctState;
  onWeightChange: (key: keyof WeightsPctState, value: number) => void;
  totalPct: number;
  onNormalizeWeights: () => void;
  shrinkageM: number;
  onShrinkageChange: (value: number) => void;
  halfLife: number;
  onHalfLifeChange: (value: number) => void;
  baseOvr: number;
  onBaseOvrChange: (value: number) => void;
  scaleFactor: number;
  onScaleFactorChange: (value: number) => void;
  onResetDefaults: () => void;
}

export function SandboxControls({
  scope,
  onScopeChange,
  year,
  onYearChange,
  weightsPct,
  onWeightChange,
  totalPct,
  onNormalizeWeights,
  shrinkageM,
  onShrinkageChange,
  halfLife,
  onHalfLifeChange,
  baseOvr,
  onBaseOvrChange,
  scaleFactor,
  onScaleFactorChange,
  onResetDefaults,
}: SandboxControlsProps) {
  return (
    <SurfacePanel
      as="aside"
      className="lg:col-span-4 h-fit space-y-5"
      title="Parâmetros do Pipeline"
      headerRight={
        <button
          type="button"
          onClick={onResetDefaults}
          className="focus-ring inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#191B21] px-2.5 py-1 text-xs font-semibold text-[#D4D6DF] transition-colors hover:bg-white/[0.08] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Padrão</span>
        </button>
      }
    >
      <SegmentedControl
        ariaLabel="Escopo do simulador"
        size="sm"
        fullWidth
        value={scope}
        onChange={onScopeChange}
        options={[
          { value: 'current', label: 'Atual' },
          { value: 'season', label: 'Temporada' },
          { value: 'alltime', label: 'All-Time' },
        ]}
      />

      {scope === 'season' && (
        <div className="space-y-1.5">
          <label htmlFor="sandbox-year" className="text-xs font-semibold text-[#D4D6DF]">
            Ano da Temporada
          </label>
          <input
            id="sandbox-year"
            type="number"
            min={1950}
            max={2026}
            value={year}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="focus-ring w-full rounded-lg border border-white/[0.1] bg-[#0A0A0C] px-3 py-1.5 font-mono text-sm text-[#F4F3EF]"
          />
        </div>
      )}

      {/* Pillar Weight Sliders */}
      <div className="space-y-3.5 border-t border-white/[0.08] pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#F4F3EF]">Pesos dos 5 Pilares</span>
          <span
            className={`font-mono font-bold tabular-nums ${
              totalPct === 100 ? 'text-[#2DD4BF]' : 'text-[#D9A74A]'
            }`}
          >
            Soma: {totalPct}%
          </span>
        </div>

        {WEIGHT_FIELDS.map(([k, label, accent]) => {
          const inputId = `weight-${k}`;
          return (
            <div key={k} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor={inputId} className="text-[#D4D6DF]">
                  {label}
                </label>
                <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">
                  {weightsPct[k]}%
                </span>
              </div>
              <input
                id={inputId}
                type="range"
                min={0}
                max={70}
                value={weightsPct[k]}
                onChange={(e) => onWeightChange(k, Number(e.target.value))}
                className="telemetry-range"
                style={{ '--range-accent': accent } as CSSProperties}
              />
            </div>
          );
        })}

        {totalPct !== 100 && (
          <button
            type="button"
            onClick={onNormalizeWeights}
            className="focus-ring w-full rounded-lg border border-[#D9A74A]/35 bg-[#D9A74A]/12 py-1.5 text-xs font-semibold text-[#E5C07B] transition-colors hover:bg-[#D9A74A]/20 cursor-pointer"
          >
            Normalizar Soma para 100%
          </button>
        )}
      </div>

      {/* Mathematical Hyperparameters */}
      <div className="space-y-3.5 border-t border-white/[0.08] pt-4">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="sandbox-shrinkage" className="text-[#D4D6DF]">
              Bayesian Shrinkage (m GPs)
            </label>
            <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">{shrinkageM}</span>
          </div>
          <input
            id="sandbox-shrinkage"
            type="range"
            min={0}
            max={30}
            value={shrinkageM}
            onChange={(e) => onShrinkageChange(Number(e.target.value))}
            className="telemetry-range"
            style={{ '--range-accent': '#38BDF8' } as CSSProperties}
          />
        </div>

        {scope !== 'alltime' && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="sandbox-halflife" className="text-[#D4D6DF]">
                Meia-vida Exponencial (H GPs)
              </label>
              <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">{halfLife}</span>
            </div>
            <input
              id="sandbox-halflife"
              type="range"
              min={4}
              max={48}
              value={halfLife}
              onChange={(e) => onHalfLifeChange(Number(e.target.value))}
              className="telemetry-range"
              style={{ '--range-accent': '#2DD4BF' } as CSSProperties}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-[#A1A3AD]">
              <label htmlFor="sandbox-base-ovr">Média Base</label>
              <span className="font-mono text-[#F4F3EF] tabular-nums">{baseOvr}</span>
            </div>
            <input
              id="sandbox-base-ovr"
              type="range"
              min={76}
              max={86}
              value={baseOvr}
              onChange={(e) => onBaseOvrChange(Number(e.target.value))}
              className="telemetry-range"
              style={{ '--range-accent': '#A78BFA' } as CSSProperties}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-[#A1A3AD]">
              <label htmlFor="sandbox-scale-factor">Fator Z (σ)</label>
              <span className="font-mono text-[#F4F3EF] tabular-nums">{scaleFactor}</span>
            </div>
            <input
              id="sandbox-scale-factor"
              type="range"
              min={3}
              max={9}
              step={0.5}
              value={scaleFactor}
              onChange={(e) => onScaleFactorChange(Number(e.target.value))}
              className="telemetry-range"
              style={{ '--range-accent': '#A78BFA' } as CSSProperties}
            />
          </div>
        </div>
      </div>
    </SurfacePanel>
  );
}
