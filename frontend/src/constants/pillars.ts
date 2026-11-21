import { CloudRain, Compass, Flag, Flame, Gauge } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface PillarDefinition {
  key: 'pace' | 'qualifying' | 'consistency' | 'racecraft' | 'experience';
  abbr: string;
  label: string;
  shortLabel: string;
  weight: string;
  color: string;
}

export const PILLARS: readonly PillarDefinition[] = [
  {
    key: 'pace',
    abbr: 'RIT',
    label: 'Ritmo de Corrida',
    shortLabel: 'Ritmo',
    weight: '35%',
    color: '#E11D2E',
  },
  {
    key: 'qualifying',
    abbr: 'CLA',
    label: 'Classificação',
    shortLabel: 'Classif.',
    weight: '25%',
    color: '#38BDF8',
  },
  {
    key: 'consistency',
    abbr: 'CON',
    label: 'Consistência',
    shortLabel: 'Consist.',
    weight: '20%',
    color: '#2DD4BF',
  },
  {
    key: 'racecraft',
    abbr: 'CMB',
    label: 'Combate',
    shortLabel: 'Combate',
    weight: '15%',
    color: '#D9A74A',
  },
  {
    key: 'experience',
    abbr: 'EXP',
    label: 'Experiência',
    shortLabel: 'Experiência',
    weight: '5%',
    color: '#A78BFA',
  },
] as const;

export interface SpecialtyDefinition {
  key: 'wet' | 'street' | 'high_speed' | 'tyre_mgmt';
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  textColorClass: string;
  barColor: string;
}

export const SPECIALTIES: readonly SpecialtyDefinition[] = [
  {
    key: 'wet',
    label: 'Especialista em Chuva',
    shortLabel: 'Chuva',
    icon: CloudRain,
    textColorClass: 'text-[#38BDF8]',
    barColor: '#38BDF8',
  },
  {
    key: 'street',
    label: 'Circuitos de Rua',
    shortLabel: 'Circuitos de Rua',
    icon: Compass,
    textColorClass: 'text-[#D9A74A]',
    barColor: '#D9A74A',
  },
  {
    key: 'high_speed',
    label: 'Alta Velocidade',
    shortLabel: 'Alta Velocidade',
    icon: Gauge,
    textColorClass: 'text-[#E11D2E]',
    barColor: '#E11D2E',
  },
  {
    key: 'tyre_mgmt',
    label: 'Gestão de Pneus',
    shortLabel: 'Gestão de Pneus',
    icon: Flame,
    textColorClass: 'text-[#2DD4BF]',
    barColor: '#2DD4BF',
  },
] as const;

export function dataTierLabel(tier: string): string {
  switch (tier) {
    case 'TELEMETRY_COMPOUND':
      return 'Telemetria + Compostos';
    case 'LAP_BY_LAP':
      return 'Volta a Volta (Clean Air)';
    default:
      return 'Histórico Clássico';
  }
}

export function hygieneStatusMeta(status: string, detailed = false) {
  switch (status) {
    case 'CLEAN_FINISH':
      return {
        label: 'Limpa',
        className: 'border-[#2DD4BF]/25 bg-[#2DD4BF]/12 text-[#2DD4BF]',
      };
    case 'MECHANICAL_DNF':
      return {
        label: detailed ? 'Mecânico (Ignorado)' : 'Mecânico',
        className: 'border-[#38BDF8]/25 bg-[#38BDF8]/12 text-[#38BDF8]',
      };
    case 'DRIVER_ERROR':
      return {
        label: 'Erro Piloto',
        className: 'border-[#E11D2E]/35 bg-[#E11D2E]/15 text-[#FB7185]',
      };
    default:
      return {
        label: 'DNS',
        className: 'border-white/[0.12] bg-white/[0.06] text-[#A1A3AD]',
      };
  }
}

export function circuitTypeMeta(ct: string): {
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  className: string;
} {
  switch (ct) {
    case 'STREET':
      return {
        label: 'Circuito de Rua',
        shortLabel: 'Rua',
        icon: Compass,
        className: 'border-[#D9A74A]/30 bg-[#D9A74A]/12 text-[#D9A74A]',
      };
    case 'HIGH_SPEED':
      return {
        label: 'Alta Velocidade',
        shortLabel: 'Alta Vel.',
        icon: Gauge,
        className: 'border-[#E11D2E]/35 bg-[#E11D2E]/15 text-[#FB7185]',
      };
    default:
      return {
        label: 'Técnico / Misto',
        shortLabel: 'Técnico',
        icon: Flag,
        className: 'border-white/[0.14] bg-white/[0.05] text-[#D4D6DF]',
      };
  }
}

export function compoundColor(compound: string): { bg: string; text: string; short: string } {
  const c = compound.toUpperCase();
  if (c.includes('SOFT') || c === 'C4' || c === 'C5') {
    return { bg: '#E11D2E', text: '#FFFFFF', short: 'S' };
  }
  if (c.includes('MED')) return { bg: '#EAB308', text: '#0A0A0C', short: 'M' };
  if (c.includes('HARD')) return { bg: '#E5E7EB', text: '#0A0A0C', short: 'H' };
  if (c.includes('INTER')) return { bg: '#22C55E', text: '#0A0A0C', short: 'I' };
  if (c.includes('WET')) return { bg: '#38BDF8', text: '#0A0A0C', short: 'W' };
  return { bg: '#525666', text: '#FFFFFF', short: c.slice(0, 1) || '?' };
}
