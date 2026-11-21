export interface DriverExportData {
  mode: 'driver';
  name: string;
  reference: string;
  teamName: string;
  teamColor: string;
  nationality?: string | null;
  overall: number;
  overallRaw?: number;
  overallCi?: number;
  subtitle: string;
  pillars: {
    pace: number;
    qualifying: number;
    consistency: number;
    racecraft: number;
    experience: number;
  };
  specialties?: {
    wet: number;
    street: number;
    highSpeed: number;
    tyre: number;
  };
  badges?: string[];
  stats?: Array<{ label: string; value: string }>;
}

export interface CompareExportData {
  mode: 'compare';
  subtitle: string;
  driverA: {
    name: string;
    teamName: string;
    teamColor: string;
    overall: number;
    pace: number;
    qualifying: number;
    consistency: number;
    racecraft: number;
    experience: number;
  };
  driverB: {
    name: string;
    teamName: string;
    teamColor: string;
    overall: number;
    pace: number;
    qualifying: number;
    consistency: number;
    racecraft: number;
    experience: number;
  };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function getScoreHex(score: number): string {
  if (score >= 93) return '#D9A74A';
  if (score >= 88) return '#2DD4BF';
  if (score >= 83) return '#38BDF8';
  if (score >= 78) return '#D4D6DF';
  return '#A1A3AD';
}

export function renderDriverCardCanvas(d: DriverExportData): string {
  const W = 1200;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0A0A0C');
  bg.addColorStop(1, '#121317');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = d.teamColor || '#E11D2E';
  ctx.fillRect(0, 0, W, 8);

  // Header brand
  ctx.fillStyle = '#E11D2E';
  roundRect(ctx, 52, 42, 40, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#F4F3EF';
  ctx.font = '800 18px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('F1', 64, 68);

  ctx.fillStyle = '#F4F3EF';
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('F1 OVERALL · Isolamento Piloto vs. Carro', 108, 61);
  ctx.fillStyle = '#A1A3AD';
  ctx.font = '500 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(d.subtitle, 108, 83);

  // Driver Name
  ctx.fillStyle = '#F4F3EF';
  ctx.font = '800 56px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(d.name, 52, 174);

  ctx.fillStyle = d.teamColor || '#A1A3AD';
  ctx.beginPath();
  ctx.arc(60, 206, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D4D6DF';
  ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${d.teamName}${d.nationality ? ` · ${d.nationality}` : ''}`, 76, 212);

  // Big Overall Box
  const ovrColor = getScoreHex(d.overall);
  ctx.fillStyle = '#191B21';
  roundRect(ctx, 900, 56, 248, 176, 14);
  ctx.fill();
  ctx.strokeStyle = ovrColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#A1A3AD';
  ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('OVERALL (0–99)', 962, 92);

  ctx.fillStyle = ovrColor;
  ctx.font = '800 92px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(String(d.overall), 986, 178);

  if (d.overallRaw !== undefined) {
    ctx.fillStyle = '#A1A3AD';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    const ciTxt = d.overallCi ? ` ± ${d.overallCi.toFixed(1)}` : '';
    ctx.fillText(`${d.overallRaw.toFixed(2)}${ciTxt}`, 965, 212);
  }

  // Pillars Card
  ctx.fillStyle = '#121317';
  roundRect(ctx, 52, 255, 650, 285, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const pillarRows = [
    { label: 'Ritmo de Corrida (35%)', val: d.pillars.pace, color: '#E11D2E' },
    { label: 'Classificação (25%)', val: d.pillars.qualifying, color: '#38BDF8' },
    { label: 'Consistência (20%)', val: d.pillars.consistency, color: '#2DD4BF' },
    { label: 'Combate / Racecraft (15%)', val: d.pillars.racecraft, color: '#D9A74A' },
    { label: 'Experiência (5%)', val: d.pillars.experience, color: '#A78BFA' },
  ];

  pillarRows.forEach((p, idx) => {
    const y = 298 + idx * 50;
    ctx.fillStyle = '#D4D6DF';
    ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(p.label, 78, y);

    ctx.fillStyle = '#F4F3EF';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(p.val.toFixed(1), 626, y);

    ctx.fillStyle = '#23262F';
    roundRect(ctx, 320, y - 13, 285, 12, 6);
    ctx.fill();

    const pct = Math.max(0.05, Math.min(1, (p.val - 55) / 44));
    ctx.fillStyle = p.color;
    roundRect(ctx, 320, y - 13, Math.max(16, 285 * pct), 12, 6);
    ctx.fill();
  });

  // Right column: Specialties & Stats
  ctx.fillStyle = '#121317';
  roundRect(ctx, 730, 255, 418, 285, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.stroke();

  ctx.fillStyle = '#A1A3AD';
  ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Especialidades e telemetria', 756, 290);

  if (d.specialties) {
    const specs = [
      { label: 'Chuva', val: d.specialties.wet },
      { label: 'Circuitos de Rua', val: d.specialties.street },
      { label: 'Alta Velocidade', val: d.specialties.highSpeed },
      { label: 'Gestão de Pneus', val: d.specialties.tyre },
    ];
    specs.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 756 + col * 190;
      const sy = 312 + row * 70;
      ctx.fillStyle = '#191B21';
      roundRect(ctx, sx, sy, 174, 56, 10);
      ctx.fill();
      ctx.fillStyle = '#A1A3AD';
      ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(s.label, sx + 12, sy + 22);
      ctx.fillStyle = getScoreHex(s.val);
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(s.val.toFixed(1), sx + 12, sy + 46);
    });
  }

  if (d.stats && d.stats.length > 0) {
    d.stats.slice(0, 3).forEach((st, idx) => {
      const sx = 756 + idx * 128;
      const sy = 468;
      ctx.fillStyle = '#A1A3AD';
      ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(st.label, sx, sy);
      ctx.fillStyle = '#F4F3EF';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(st.value, sx, sy + 26);
    });
  }

  if (d.badges && d.badges.length > 0) {
    let bx = 52;
    ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
    d.badges.slice(0, 4).forEach((badge) => {
      const bw = ctx.measureText(badge).width + 26;
      ctx.fillStyle = 'rgba(217, 167, 74, 0.14)';
      roundRect(ctx, bx, 566, bw, 32, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(217, 167, 74, 0.42)';
      ctx.stroke();
      ctx.fillStyle = '#D9A74A';
      ctx.fillText(badge, bx + 13, 587);
      bx += bw + 12;
    });
  }

  ctx.fillStyle = '#828594';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('f1-overall · Ridge LMM + Clean Air + FastF1/Jolpica', 725, 588);

  return canvas.toDataURL('image/png');
}

export function renderCompareCardCanvas(c: CompareExportData): string {
  const W = 1200;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0A0A0C');
  bg.addColorStop(1, '#121317');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = c.driverA.teamColor || '#E11D2E';
  ctx.fillRect(0, 0, W / 2, 8);
  ctx.fillStyle = c.driverB.teamColor || '#38BDF8';
  ctx.fillRect(W / 2, 0, W / 2, 8);

  ctx.fillStyle = '#F4F3EF';
  ctx.font = '800 26px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('COMPARADOR HEAD-TO-HEAD · F1 OVERALL', 52, 62);
  ctx.fillStyle = '#A1A3AD';
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.subtitle, 52, 86);

  // Driver A header
  ctx.fillStyle = '#F4F3EF';
  ctx.font = '800 36px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.driverA.name, 52, 155);
  ctx.fillStyle = '#A1A3AD';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.driverA.teamName, 52, 182);
  ctx.fillStyle = getScoreHex(c.driverA.overall);
  ctx.font = '800 68px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(String(c.driverA.overall), 445, 174);

  // VS divider
  ctx.fillStyle = '#E11D2E';
  ctx.font = '800 22px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('VS', 584, 165);

  // Driver B header
  ctx.fillStyle = getScoreHex(c.driverB.overall);
  ctx.font = '800 68px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(String(c.driverB.overall), 665, 174);
  ctx.fillStyle = '#F4F3EF';
  ctx.font = '800 36px "Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.driverB.name, 770, 155);
  ctx.fillStyle = '#A1A3AD';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.driverB.teamName, 770, 182);

  // Comparison bars
  ctx.fillStyle = '#121317';
  roundRect(ctx, 52, 225, 1096, 350, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.stroke();

  const metrics: Array<{ label: string; a: number; b: number }> = [
    { label: 'Ritmo de Corrida (35%)', a: c.driverA.pace, b: c.driverB.pace },
    { label: 'Classificação (25%)', a: c.driverA.qualifying, b: c.driverB.qualifying },
    { label: 'Consistência (20%)', a: c.driverA.consistency, b: c.driverB.consistency },
    { label: 'Combate / Racecraft (15%)', a: c.driverA.racecraft, b: c.driverB.racecraft },
    { label: 'Experiência (5%)', a: c.driverA.experience, b: c.driverB.experience },
  ];

  metrics.forEach((m, idx) => {
    const y = 278 + idx * 62;
    ctx.fillStyle = '#A1A3AD';
    ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.label, 495, y);

    ctx.fillStyle = m.a >= m.b ? '#F4F3EF' : '#828594';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(m.a.toFixed(1), 85, y + 4);

    ctx.fillStyle = m.b >= m.a ? '#F4F3EF' : '#828594';
    ctx.fillText(m.b.toFixed(1), 1045, y + 4);

    const aPct = Math.max(0.06, Math.min(1, (m.a - 55) / 44));
    const bPct = Math.max(0.06, Math.min(1, (m.b - 55) / 44));
    ctx.fillStyle = '#23262F';
    roundRect(ctx, 165, y - 12, 290, 12, 6);
    ctx.fill();
    roundRect(ctx, 725, y - 12, 290, 12, 6);
    ctx.fill();

    ctx.fillStyle = c.driverA.teamColor || '#E11D2E';
    const aw = 290 * aPct;
    roundRect(ctx, 165 + (290 - aw), y - 12, aw, 12, 6);
    ctx.fill();

    ctx.fillStyle = c.driverB.teamColor || '#38BDF8';
    roundRect(ctx, 725, y - 12, 290 * bPct, 12, 6);
    ctx.fill();
  });

  ctx.fillStyle = '#828594';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('f1-overall · Isolamento Estatístico Piloto vs. Carro (1950–2026)', 52, 608);

  return canvas.toDataURL('image/png');
}
