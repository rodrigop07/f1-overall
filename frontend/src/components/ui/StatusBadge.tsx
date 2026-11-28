import { CloudRain } from 'lucide-react';
import { circuitTypeMeta, hygieneStatusMeta } from '../../constants/pillars';

export function HygieneStatusBadge({
  status,
  detailed = false,
}: {
  status: string;
  detailed?: boolean;
}) {
  const meta = hygieneStatusMeta(status, detailed);
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function CircuitTypeBadge({
  circuitType,
  compact = false,
}: {
  circuitType: string;
  compact?: boolean;
}) {
  const meta = circuitTypeMeta(circuitType);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

export function WetBadge({ label = 'Chuva' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-[#38BDF8]/30 bg-[#38BDF8]/12 px-2 py-0.5 text-[11px] font-semibold text-[#38BDF8]">
      <CloudRain className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
