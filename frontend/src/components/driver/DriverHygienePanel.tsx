import { CheckCircle2, ShieldCheck, TriangleAlert, Wrench } from 'lucide-react';
import type { DriverProfileResponse } from '../../types/f1';
import { SurfacePanel } from '../ui/SurfacePanel';

interface DriverHygienePanelProps {
  hygieneSummary: DriverProfileResponse['hygiene_summary'];
}

export function DriverHygienePanel({ hygieneSummary }: DriverHygienePanelProps) {
  return (
    <SurfacePanel
      title="Higiene de Dados (Auditoria)"
      description="Separação rigorosa entre falhas mecânicas da equipe e erros próprios do piloto."
      icon={<ShieldCheck className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />}
    >
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between rounded-lg border border-[#2DD4BF]/25 bg-[#2DD4BF]/10 px-3 py-2.5">
          <span className="inline-flex items-center gap-2 font-medium text-[#2DD4BF]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Corridas Concluídas Limpas</span>
          </span>
          <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">
            {hygieneSummary.clean_finishes}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-3 py-2.5">
          <span className="inline-flex items-center gap-2 font-medium text-[#38BDF8]">
            <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>DNFs Mecânicos Excluídos (0 penalidade)</span>
          </span>
          <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">
            {hygieneSummary.mechanical_dnfs_excluded}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#E11D2E]/30 bg-[#E11D2E]/10 px-3 py-2.5">
          <span className="inline-flex items-center gap-2 font-medium text-[#FB7185]">
            <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Abandonos por Erro / Colisão</span>
          </span>
          <span className="font-mono font-bold text-[#F4F3EF] tabular-nums">
            {hygieneSummary.driver_error_dnfs}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-lg border border-white/[0.07] bg-[#0D0E12] p-3">
            <div className="text-[11px] text-[#A1A3AD]">Punições FIA (pista)</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#F4F3EF] tabular-nums">
              {hygieneSummary.fia_penalties_count}
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-[#0D0E12] p-3">
            <div className="text-[11px] text-[#A1A3AD]">Voltas em Ar Limpo</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#F4F3EF] tabular-nums">
              {hygieneSummary.clean_air_laps_total.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>
      </div>
    </SurfacePanel>
  );
}
