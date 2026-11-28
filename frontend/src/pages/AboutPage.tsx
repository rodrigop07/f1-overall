import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Cpu,
  Database,
  ExternalLink,
  FolderGit2,
  GitBranch,
  GraduationCap,
  Layers,
  MapPin,
  Terminal,
} from 'lucide-react';
import { CountryFlag } from '../components/CountryFlag';
import { GitHubIcon } from '../components/GitHubIcon';
import { MetricTile } from '../components/ui/MetricTile';
import { SurfacePanel } from '../components/ui/SurfacePanel';
import { AUTHOR_PROFILE } from '../constants/author';

interface GitHubPublicStats {
  publicRepos: number;
  followers: number;
}

const EXPLORE_LINKS = [
  { to: '/', label: 'Grid Atual & Temporadas' },
  { to: '/all-time', label: 'Ranking Histórico' },
  { to: '/what-if', label: 'Simulador E se...?' },
  { to: '/compare', label: 'Comparador H2H' },
  { to: '/network', label: 'Rede de Companheiros' },
  { to: '/sandbox', label: 'Sandbox & Metodologia' },
];

export function AboutPage() {
  const [avatarError, setAvatarError] = useState(false);
  const [githubStats, setGithubStats] = useState<GitHubPublicStats>({
    publicRepos: AUTHOR_PROFILE.defaultPublicRepos,
    followers: AUTHOR_PROFILE.defaultFollowers,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetch(AUTHOR_PROFILE.githubApiUrl, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || typeof data !== 'object' || controller.signal.aborted) return;
        setGithubStats((prev) => ({
          publicRepos: typeof data.public_repos === 'number' ? data.public_repos : prev.publicRepos,
          followers: typeof data.followers === 'number' ? data.followers : prev.followers,
        }));
      })
      .catch(() => {
        // Fallback silencioso para os valores padrão públicos em AUTHOR_PROFILE.
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="page-enter space-y-10 sm:space-y-12">
      {/* Seção 1: Hero Card — Criador & Engenheiro Responsável */}
      <section className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#121317] p-6 pl-7 sm:p-8 sm:pl-9">
        <div
          className="absolute inset-y-0 left-0 w-1 bg-[#E11D2E]"
          aria-hidden="true"
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {!avatarError ? (
              <img
                src={AUTHOR_PROFILE.avatarUrl}
                alt={AUTHOR_PROFILE.name}
                onError={() => setAvatarError(true)}
                className="h-[88px] w-[88px] shrink-0 rounded-xl object-cover ring-2 ring-[#E11D2E]/50"
              />
            ) : (
              <div className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-xl bg-[#E11D2E]/15 font-display text-3xl font-bold text-[#E11D2E] ring-2 ring-[#E11D2E]/50">
                {AUTHOR_PROFILE.initials}
              </div>
            )}

            <div className="space-y-3">
              {/* Chips de contexto */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-[#E11D2E]/35 bg-[#E11D2E]/12 px-2.5 py-0.5 text-xs font-semibold text-[#FECDD3]">
                  Criador e mantenedor
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#191B21] px-2.5 py-0.5 text-xs font-medium text-[#F4F3EF]">
                  <CountryFlag countryCode={AUTHOR_PROFILE.countryCode} size="xs" />
                  <span>{AUTHOR_PROFILE.location}</span>
                </span>
                <span className="rounded-md border border-white/[0.1] bg-[#191B21] px-2.5 py-0.5 font-mono text-xs font-bold text-[#D4D6DF]">
                  {AUTHOR_PROFILE.institutionShort}
                </span>
              </div>

              {/* Título & handle */}
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F3EF] sm:text-4xl">
                  {AUTHOR_PROFILE.name}
                </h1>
                <span className="rounded-md border border-white/[0.1] bg-[#0A0A0C] px-2.5 py-1 font-mono text-xs font-bold text-[#D4D6DF]">
                  @{AUTHOR_PROFILE.handle}
                </span>
              </div>

              {/* Instituição e Localização */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[#D4D6DF]">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-[#E11D2E]" aria-hidden="true" />
                  <span>{AUTHOR_PROFILE.institution}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#A1A3AD]">
                  <MapPin className="h-4 w-4 text-[#A1A3AD]" aria-hidden="true" />
                  <span>{AUTHOR_PROFILE.location}</span>
                </span>
              </div>

              {/* Bloco estilo terminal */}
              <div className="rounded-lg border border-white/[0.08] bg-[#0A0A0C] p-3.5 font-mono text-xs">
                <div className="mb-1.5 flex items-center gap-2 text-[11px] text-[#2DD4BF]">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{AUTHOR_PROFILE.handle}@github ~ $ ./maintainer.sh</span>
                </div>
                <p className="font-sans text-xs italic leading-relaxed text-[#D4D6DF]">
                  &ldquo;{AUTHOR_PROFILE.tagline}&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:min-w-[240px]">
            <a
              href={AUTHOR_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-[#E11D2E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#c81827]"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>Seguir @{AUTHOR_PROFILE.handle} no GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={AUTHOR_PROFILE.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-[#191B21] px-4 py-2.5 text-xs font-semibold text-[#F4F3EF] transition-colors hover:bg-white/[0.08]"
            >
              <FolderGit2 className="h-4 w-4 text-[#D4D6DF]" aria-hidden="true" />
              <span>Ver Código-Fonte (f1-overall)</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#A1A3AD]" aria-hidden="true" />
            </a>

            <a
              href={AUTHOR_PROFILE.issuesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#0D0E12] px-4 py-2.5 text-xs font-semibold text-[#D4D6DF] transition-colors hover:bg-[#191B21] hover:text-[#F4F3EF]"
            >
              <GitBranch className="h-4 w-4 text-[#A1A3AD]" aria-hidden="true" />
              <span>Abrir Issue / Contribuir</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#A1A3AD]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Mini-métricas em 4 cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricTile
            compact
            label="Repositórios Públicos"
            value={githubStats.publicRepos}
            detail={`${githubStats.followers} seguidores`}
          />
          <MetricTile
            compact
            label="Comunidade Open Source"
            value={`Desde ${AUTHOR_PROFILE.memberSince}`}
            detail="Contribuições contínuas"
          />
          <MetricTile
            compact
            label="Instituição"
            value={AUTHOR_PROFILE.institutionShort}
            detail={AUTHOR_PROFILE.location}
          />
          <MetricTile
            compact
            label="Escopo do F1 Overall"
            value="1950–2026"
            detail="820+ pilotos avaliados"
          />
        </div>
      </section>

      {/* Seção 2: Grid 2 Colunas — Engenharia + Stack & Filosofia */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SurfacePanel
          className="lg:col-span-7 space-y-5"
          title="Engenharia do F1 Overall"
          description="Arquitetura completa projetada para isolar o desempenho individual do piloto da performance do equipamento."
        >
          <div className="space-y-3.5">
            <div className="flex items-start gap-3.5 rounded-lg border border-white/[0.07] bg-[#0D0E12] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E11D2E]/15 text-[#E11D2E]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#F4F3EF]">
                  Motor Matemático de Isolamento Piloto vs. Carro
                </h3>
                <p className="text-xs leading-relaxed text-[#A1A3AD]">
                  Calibração em rede global de companheiros de equipe via regressão linear regularizada (Ridge/LMM), padronização em Z-Score por era, Bayesian shrinkage para amostras pequenas, decaimento exponencial e síntese dos 5 pilares na escala 0–99.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-lg border border-white/[0.07] bg-[#0D0E12] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2DD4BF]/15 text-[#2DD4BF]">
                <Database className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#F4F3EF]">
                  Pipeline Híbrido FastF1 + Jolpica-F1 em FastAPI/SQLite
                </h3>
                <p className="text-xs leading-relaxed text-[#A1A3AD]">
                  Ingestão contínua de voltas limpas, compostos de pneu e status de pista via FastF1 (2018+) combinada ao histórico completo desde 1950 via Jolpica-F1, servida por API FastAPI com persistência otimizada em SQLite.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-lg border border-white/[0.07] bg-[#0D0E12] p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#38BDF8]/15 text-[#38BDF8]">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#F4F3EF]">
                  Frontend Interativo React 19 + Recharts + Deploy Cloud
                </h3>
                <p className="text-xs leading-relaxed text-[#A1A3AD]">
                  Interface responsiva com gráficos de telemetria e radar, comparador H2H, simulador de mundo contrafactual, sandbox de pesos ao vivo e empacotamento em Docker com deploy integrado na Vercel e no Railway.
                </p>
              </div>
            </div>
          </div>
        </SurfacePanel>

        <SurfacePanel
          className="lg:col-span-5 flex flex-col justify-between space-y-6"
          title="Stack e Filosofia Open Source"
          description={`Desenvolvido por ${AUTHOR_PROFILE.name} na ${AUTHOR_PROFILE.institution} com foco em engenharia limpa, reprodutibilidade científica e construção em público — combinando análise estatística em Python/TypeScript com base sólida em linguagens de baixo nível.`}
        >
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#A1A3AD]">Tecnologias e linguagens</h3>
            <div className="flex flex-wrap gap-2">
              {AUTHOR_PROFILE.coreStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-white/[0.09] bg-[#0D0E12] px-2.5 py-1 font-mono text-xs font-semibold text-[#F4F3EF]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/[0.08] pt-5">
            <h3 className="text-xs font-semibold text-[#A1A3AD]">Explorar a plataforma</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {EXPLORE_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="focus-ring inline-flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0D0E12] px-3 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-white/[0.18] hover:bg-[#191B21]"
                >
                  <span className="truncate">{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#A1A3AD]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </SurfacePanel>
      </div>
    </div>
  );
}
