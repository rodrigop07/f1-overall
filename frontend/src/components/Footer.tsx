import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FolderGit2 } from 'lucide-react';
import { AUTHOR_PROFILE } from '../constants/author';
import { CountryFlag } from './CountryFlag';
import { GitHubIcon } from './GitHubIcon';

const QUICK_LINKS = [
  { to: '/', label: 'Grid & Temporadas' },
  { to: '/all-time', label: 'Ranking Histórico' },
  { to: '/what-if', label: 'Simulador E se...?' },
  { to: '/sandbox', label: 'Sandbox & Metodologia' },
  { to: '/sobre', label: 'Sobre o Autor' },
];

export function Footer() {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <footer className="border-t border-white/[0.08] bg-[#08080A] text-[#D4D6DF]">
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Coluna 1: Autor / Criador */}
          <div className="md:col-span-5 space-y-3.5">
            <h2 className="text-xs font-semibold text-[#A1A3AD]">
              Criador e mantenedor
            </h2>
            <div className="flex items-start gap-3.5">
              {!avatarError ? (
                <img
                  src={AUTHOR_PROFILE.avatarUrl}
                  alt={AUTHOR_PROFILE.name}
                  loading="lazy"
                  onError={() => setAvatarError(true)}
                  className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-white/[0.15]"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E11D2E]/15 font-mono text-sm font-bold text-[#E11D2E] ring-1 ring-[#E11D2E]/35">
                  {AUTHOR_PROFILE.initials}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#F4F3EF]">
                    {AUTHOR_PROFILE.name}
                  </span>
                  <span className="rounded-md border border-white/[0.1] bg-[#121317] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#D4D6DF]">
                    @{AUTHOR_PROFILE.handle}
                  </span>
                  <CountryFlag countryCode={AUTHOR_PROFILE.countryCode} size="xs" />
                </div>
                <p className="text-xs text-[#A1A3AD]">
                  {AUTHOR_PROFILE.institution} — {AUTHOR_PROFILE.location}
                </p>
                <Link
                  to="/sobre"
                  className="focus-ring inline-flex items-center gap-1 rounded py-0.5 text-xs font-semibold text-[#FB7185] transition-colors hover:text-[#F4F3EF]"
                >
                  <span>Conhecer o autor e arquitetura</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Coluna 2: Navegação Rápida */}
          <div className="md:col-span-3 space-y-3.5">
            <h2 className="text-xs font-semibold text-[#A1A3AD]">
              Navegação rápida
            </h2>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="focus-ring rounded text-xs font-medium text-[#A1A3AD] transition-colors hover:text-[#F4F3EF]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 3: Código Aberto & Fontes */}
          <div className="md:col-span-4 space-y-3.5">
            <h2 className="text-xs font-semibold text-[#A1A3AD]">
              Código aberto e fontes
            </h2>
            <div className="space-y-2">
              <a
                href={AUTHOR_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#121317] px-3 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-white/[0.18] hover:bg-[#191B21]"
              >
                <span className="flex items-center gap-2 truncate">
                  <GitHubIcon className="h-4 w-4 shrink-0 text-[#F4F3EF]" />
                  <span className="truncate">Perfil no GitHub (@{AUTHOR_PROFILE.handle})</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A1A3AD]" aria-hidden="true" />
              </a>

              <a
                href={AUTHOR_PROFILE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#121317] px-3 py-2 text-xs font-semibold text-[#F4F3EF] transition-colors hover:border-white/[0.18] hover:bg-[#191B21]"
              >
                <span className="flex items-center gap-2 truncate">
                  <FolderGit2 className="h-4 w-4 shrink-0 text-[#E11D2E]" aria-hidden="true" />
                  <span className="truncate">Repositório {AUTHOR_PROFILE.repoName}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A1A3AD]" aria-hidden="true" />
              </a>
            </div>
            <p className="text-xs leading-relaxed text-[#A1A3AD]">
              Telemetria e resultados históricos via FastF1 e Jolpica-F1 API (1950–2026).
            </p>
          </div>
        </div>

        {/* Faixa inferior */}
        <div className="mt-10 flex flex-col gap-2 border-t border-white/[0.08] pt-6 text-xs text-[#A1A3AD] sm:flex-row sm:items-center sm:justify-between">
          <div>
            © 2026 {AUTHOR_PROFILE.name} (@{AUTHOR_PROFILE.handle}) — {AUTHOR_PROFILE.institutionShort},{' '}
            {AUTHOR_PROFILE.location}
          </div>
          <div>
            Projeto independente de engenharia e estatística aplicada à F1, sem vínculo comercial oficial com a Formula 1.
          </div>
        </div>
      </div>
    </footer>
  );
}
