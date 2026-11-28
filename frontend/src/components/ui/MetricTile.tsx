interface MetricTileProps {
  label: string;
  value: string | number;
  detail?: string;
  tone?: 'default' | 'gold' | 'teal' | 'ice' | 'signal';
  compact?: boolean;
  className?: string;
}

const TONE_VALUE_CLASS: Record<NonNullable<MetricTileProps['tone']>, string> = {
  default: 'text-[#F4F3EF]',
  gold: 'text-[#D9A74A]',
  teal: 'text-[#2DD4BF]',
  ice: 'text-[#38BDF8]',
  signal: 'text-[#FB7185]',
};

const TONE_BORDER_CLASS: Record<NonNullable<MetricTileProps['tone']>, string> = {
  default: 'border-white/[0.08] bg-[#121317]',
  gold: 'border-[#D9A74A]/30 bg-[#D9A74A]/[0.06]',
  teal: 'border-[#2DD4BF]/25 bg-[#2DD4BF]/[0.05]',
  ice: 'border-[#38BDF8]/25 bg-[#38BDF8]/[0.05]',
  signal: 'border-[#E11D2E]/30 bg-[#E11D2E]/[0.07]',
};

export function MetricTile({
  label,
  value,
  detail,
  tone = 'default',
  compact = false,
  className = '',
}: MetricTileProps) {
  return (
    <div
      className={`rounded-xl border ${TONE_BORDER_CLASS[tone]} ${
        compact ? 'px-3.5 py-2.5' : 'p-4'
      } ${className}`}
    >
      <div className="text-xs font-medium text-[#A1A3AD]">{label}</div>
      <div
        className={`mt-1 font-display font-bold tracking-tight tabular-nums leading-none ${
          compact ? 'text-2xl' : 'text-3xl'
        } ${TONE_VALUE_CLASS[tone]}`}
      >
        {value}
      </div>
      {detail && <div className="mt-1.5 text-xs text-[#A1A3AD] truncate">{detail}</div>}
    </div>
  );
}
