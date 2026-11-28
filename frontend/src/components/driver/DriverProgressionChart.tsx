import { useMemo } from 'react';
import {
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
import type { SeasonDriverRating } from '../../types/f1';
import { SurfacePanel } from '../ui/SurfacePanel';

interface DriverProgressionChartProps {
  seasons: SeasonDriverRating[];
}

export function DriverProgressionChart({ seasons }: DriverProgressionChartProps) {
  const progressionData = useMemo(
    () =>
      seasons.map((s) => ({
        year: s.year,
        piloto: Number(s.overall_raw.toFixed(1)),
        carro: Number(s.car_rating.toFixed(1)),
        equipe: s.team_name,
      })),
    [seasons]
  );

  if (progressionData.length === 0) return null;

  return (
    <SurfacePanel
      title="Evolução na Carreira: Habilidade do Piloto vs. Performance do Carro"
      description="Quando a linha do piloto fica acima da linha do carro, o piloto superou o equipamento entregue pela equipe."
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={progressionData}>
            <CartesianGrid stroke={CHART_GRID_STROKE} strokeDasharray="3 3" />
            <XAxis dataKey="year" stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
            <YAxis domain={[60, 99]} stroke={CHART_AXIS_STROKE} tick={CHART_TICK} />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              itemStyle={CHART_TOOLTIP_ITEM_STYLE}
              labelStyle={CHART_TOOLTIP_LABEL_STYLE}
            />
            <Legend wrapperStyle={CHART_LEGEND_STYLE} />
            <Line
              type="monotone"
              dataKey="piloto"
              name="Overall do Piloto"
              stroke="#E11D2E"
              strokeWidth={3}
              dot={{ r: 3.5 }}
            />
            <Line
              type="monotone"
              dataKey="carro"
              name="Performance do Carro"
              stroke="#38BDF8"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={{ r: 2.5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </SurfacePanel>
  );
}
