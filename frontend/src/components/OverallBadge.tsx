interface OverallBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTier?: boolean;
}

export function getTierMeta(score: number) {
  if (score >= 93) {
    return {
      label: 'Lendário',
      textClass: 'text-[#D9A74A]',
      borderClass: 'border-[#D9A74A]/45',
      bgClass: 'bg-[#D9A74A]/10',
      accentHex: '#D9A74A',
    };
  }
  if (score >= 88) {
    return {
      label: 'Super Elite',
      textClass: 'text-[#2DD4BF]',
      borderClass: 'border-[#2DD4BF]/40',
      bgClass: 'bg-[#2DD4BF]/10',
      accentHex: '#2DD4BF',
    };
  }
  if (score >= 83) {
    return {
      label: 'Elite Grid',
      textClass: 'text-[#38BDF8]',
      borderClass: 'border-[#38BDF8]/35',
      bgClass: 'bg-[#38BDF8]/10',
      accentHex: '#38BDF8',
    };
  }
  if (score >= 78) {
    return {
      label: 'Titular',
      textClass: 'text-[#F4F3EF]',
      borderClass: 'border-white/[0.16]',
      bgClass: 'bg-white/[0.05]',
      accentHex: '#D4D6DF',
    };
  }
  return {
    label: 'Em desenvolvimento',
    textClass: 'text-[#A1A3AD]',
    borderClass: 'border-white/[0.12]',
    bgClass: 'bg-white/[0.03]',
    accentHex: '#A1A3AD',
  };
}

export function OverallBadge({ score, size = 'md', showTier = false }: OverallBadgeProps) {
  const tier = getTierMeta(score);
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-mono font-bold rounded-md min-w-[2.1rem]',
    md: 'px-2.5 py-1 text-xl font-display font-bold rounded-lg min-w-[2.75rem]',
    lg: 'px-3 py-1 text-3xl font-display font-bold rounded-lg min-w-[3.4rem]',
    xl: 'px-4 py-1.5 text-5xl font-display font-bold rounded-xl min-w-[4.75rem]',
  }[size];

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div
        className={`inline-flex items-center justify-center border tracking-tight tabular-nums leading-none ${sizeStyles} ${tier.textClass} ${tier.borderClass} ${tier.bgClass}`}
      >
        {Math.round(score)}
      </div>
      {showTier && (
        <span className={`text-[11px] font-semibold ${tier.textClass}`}>
          {tier.label}
        </span>
      )}
    </div>
  );
}
