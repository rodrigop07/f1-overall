import type { CSSProperties } from 'react';

export const CHART_GRID_STROKE = '#22242D';
export const CHART_AXIS_STROKE = '#5A5E6B';
export const CHART_TICK = { fill: '#A1A3AD', fontSize: 11 };

export const CHART_TOOLTIP_STYLE: CSSProperties = {
  backgroundColor: '#16181F',
  borderColor: 'rgba(255, 255, 255, 0.14)',
  borderRadius: '0.625rem',
  fontSize: '12px',
  color: '#F4F3EF',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
};

export const CHART_TOOLTIP_ITEM_STYLE: CSSProperties = {
  color: '#F4F3EF',
};

export const CHART_TOOLTIP_LABEL_STYLE: CSSProperties = {
  color: '#A1A3AD',
  fontWeight: 600,
  marginBottom: '2px',
};

export const CHART_LEGEND_STYLE: CSSProperties = {
  fontSize: '12px',
  color: '#A1A3AD',
};
