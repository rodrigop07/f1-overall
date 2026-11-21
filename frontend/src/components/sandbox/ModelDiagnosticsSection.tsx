import { Activity, Scale } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHART_AXIS_STROKE,
  CHART_GRID_STROKE,
  CHART_LEGEND_STYLE,
  CHART_TICK,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from '../../constants/chartTheme';
import type { DiagnosticsResponse } from '../../types/f1';
import { MetricTile } from '../ui/MetricTile';
import { SurfacePanel } from '../ui/SurfacePanel';

interface ModelDiagnosticsSectionProps {
  diag: DiagnosticsResponse;
}

export function ModelDiagnosticsSection({ diag }: ModelDiagnosticsSectionProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2.5 text-[#F4F3EF]">
        <Scale className="h-5 w-5 text-[#E11D2E]" aria-hidden="true" />
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Diagnósticos Empíricos do Modelo (1950–2026)
        </h2>
      </div>

      {/* Variance Decomposition + Coverage KPIs */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <SurfacePanel
          title="Isolamento Empírico: Carro vs. Piloto (Modelo LMM)"
          description="Fração da variância bruta explicada pela equipe/temporada versus habilidade individual estimada na rede."
        >
          <div className="space-y-5">
            {(
              [
                ['Ritmo de Corrida (Ar Limpo)', diag.variance_decomposition.race_pace],
                ['Classificação (Última Sessão Igual)', diag.variance_decomposition.qualifying],
              ] as const
            ).map(([title, stats]) => (
              <div key={title} className="space-y-2">
                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#F4F3EF]">{title}</span>
                  <span className="font-mono text-[#D4D6DF] tabular-nums">
                    Carro <strong className="text-[#38BDF8]">{stats.car_share_pct}%</strong> · Piloto{' '}
                    <strong className="text-[#FB7185]">{stats.driver_share_pct}%</strong>
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#23262F]">
                  <div className="bg-[#38BDF8]" style={{ width: `${stats.car_share_pct}%` }} />
                  <div className="bg-[#E11D2E]" style={{ width: `${stats.driver_share_pct}%` }} />
                </div>
                <div className="font-mono text-[11px] text-[#A1A3AD] tabular-nums">
                  R² global: {(stats.total_explained_r2 * 100).toFixed(1)}% ·{' '}
                  {stats.n_session_obs.toLocaleString('pt-BR')} sessões ·{' '}
                  {stats.n_pair_obs.toLocaleString('pt-BR')} duelos diretos
                </div>
              </div>
            ))}
          </div>
        </SurfacePanel>

        <SurfacePanel
          title="Cobertura da Base Processada"
          icon={<Activity className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />}
        >
          <div className="grid grid-cols-2 gap-3">
            <MetricTile
              compact
              label="Pilotos Avaliados"
              value={diag.coverage_stats.total_drivers_rated}
            />
            <MetricTile
              compact
              label="GPs Analisados"
              value={diag.coverage_stats.total_rounds_analyzed}
            />
            <MetricTile
              compact
              tone="teal"
              label="Voltas em Ar Limpo"
              value={diag.coverage_stats.total_clean_air_laps.toLocaleString('pt-BR')}
            />
            <MetricTile
              compact
              tone="ice"
              label="DNFs Mecânicos Filtrados"
              value={diag.coverage_stats.total_mechanical_dnfs_excluded.toLocaleString('pt-BR')}
            />
          </div>
        </SurfacePanel>
      </div>

      {/* Age Curve & Lap 1 Grid Curve */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SurfacePanel
          title="Curva de Idade Estimada no LMM (18–45 anos)"
          description="Efeito médio de maturação e declínio físico em ritmo e classificação (âncora = 27 anos)."
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={diag.age_curve}>
                <CartesianGrid stroke={CHART_GRID_STROKE} strokeDasharray="3 3" />
                <XAxis dataKey="age" stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
                <YAxis stroke={CHART_AXIS_STROKE} tick={CHART_TICK} unit="%" />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                />
                <Legend wrapperStyle={CHART_LEGEND_STYLE} />
                <Line
                  type="monotone"
                  dataKey="pace_delta_pct"
                  name="Ritmo Corrida (%)"
                  stroke="#E11D2E"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="quali_delta_pct"
                  name="Classificação (%)"
                  stroke="#38BDF8"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SurfacePanel>

        <SurfacePanel
          title="Expectativa Empírica de Posições na Volta 1 por Slot do Grid"
          description="Base usada para neutralizar o viés natural de largar na frente (menos espaço para ganhar) vs. fundo do pelotão."
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diag.lap1_grid_curve}>
                <CartesianGrid stroke={CHART_GRID_STROKE} strokeDasharray="3 3" />
                <XAxis dataKey="grid" stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
                <YAxis stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                />
                <Bar
                  dataKey="expected_gain"
                  name="Saldo Médio Esperado (Volta 1)"
                  fill="#D9A74A"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SurfacePanel>
      </div>
    </section>
  );
}
