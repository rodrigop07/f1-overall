import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

interface SortableThProps {
  label: string;
  active: boolean;
  asc: boolean;
  onClick: () => void;
  align?: 'left' | 'right';
  className?: string;
}

export function SortableTh({
  label,
  active,
  asc,
  onClick,
  align = 'left',
  className = '',
}: SortableThProps) {
  const ariaSort = active ? (asc ? 'ascending' : 'descending') : 'none';

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={`px-3 py-3 font-semibold ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}
    >
      <button
        type="button"
        onClick={onClick}
        className={`focus-ring inline-flex items-center gap-1 rounded px-1 py-0.5 text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
          active ? 'text-[#F4F3EF]' : 'text-[#A1A3AD] hover:text-[#F4F3EF]'
        }`}
      >
        <span>{label}</span>
        {active ? (
          asc ? (
            <ArrowUp className="h-3 w-3 text-[#E11D2E]" aria-hidden="true" />
          ) : (
            <ArrowDown className="h-3 w-3 text-[#E11D2E]" aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
        )}
      </button>
    </th>
  );
}
