import { Search } from 'lucide-react';
import type { DriverSummary } from '../../types/f1';

interface DriverPickerProps {
  id: string;
  label: string;
  accentColor?: string;
  query: string;
  onQueryChange: (q: string) => void;
  queryPlaceholder?: string;
  value: string;
  onChange: (ref: string) => void;
  drivers: DriverSummary[];
  className?: string;
}

export function DriverPicker({
  id,
  label,
  accentColor,
  query,
  onQueryChange,
  queryPlaceholder = 'Filtrar piloto...',
  value,
  onChange,
  drivers,
  className = '',
}: DriverPickerProps) {
  const filterId = `${id}-filter`;

  return (
    <div
      className={`rounded-xl border border-white/[0.08] bg-[#121317] p-3.5 space-y-2 ${className}`}
    >
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]"
      >
        {accentColor && (
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        )}
        <span>{label}</span>
      </label>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#828594]"
          aria-hidden="true"
        />
        <input
          id={filterId}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={queryPlaceholder}
          aria-label={`Filtrar lista para ${label}`}
          className="focus-ring w-full rounded-lg border border-white/[0.09] bg-[#0A0A0C] py-1.5 pl-8 pr-3 text-xs text-[#F4F3EF] placeholder:text-[#828594]"
        />
      </div>

      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="focus-ring w-full rounded-lg border border-white/[0.12] bg-[#191B21] px-3 py-2 text-xs sm:text-sm font-semibold text-[#F4F3EF]"
      >
        {drivers.length === 0 ? (
          <option value={value}>Nenhum piloto encontrado</option>
        ) : (
          drivers.map((d) => (
            <option key={d.driver_id} value={d.reference}>
              {d.name} ({d.first_year}–{d.last_year}) · OVR {d.overall}
            </option>
          ))
        )}
      </select>
    </div>
  );
}
