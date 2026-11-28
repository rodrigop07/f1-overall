import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  renderCompareCardCanvas,
  renderDriverCardCanvas,
} from '../utils/exportCanvas';
import type { CompareExportData, DriverExportData } from '../utils/exportCanvas';

export type { CompareExportData, DriverExportData };

type ExportCardProps =
  | { data: DriverExportData; label?: string }
  | { data: CompareExportData; label?: string };

export function ExportCardButton({ data, label = 'Baixar Card PNG' }: ExportCardProps) {
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleExport = () => {
    if (busy) return;
    setBusy(true);
    try {
      const dataUrl =
        data.mode === 'driver' ? renderDriverCardCanvas(data) : renderCompareCardCanvas(data);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download =
        data.mode === 'driver'
          ? `${data.reference}-f1-overall.png`
          : `h2h-${data.driverA.name.toLowerCase().replace(/\s+/g, '-')}-vs-${data.driverB.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      a.click();
    } finally {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setBusy(false);
        timerRef.current = null;
      }, 300);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={busy}
      className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#191B21] px-3.5 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-white/[0.2] hover:bg-[#22252D] cursor-pointer disabled:opacity-50"
    >
      <Download className="h-3.5 w-3.5 text-[#E11D2E]" aria-hidden="true" />
      <span>{busy ? 'Gerando PNG...' : label}</span>
    </button>
  );
}
