import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Flag,
  GitCompareArrows,
  Menu,
  Network,
  RefreshCw,
  Search,
  Shield,
  Sliders,
  Sparkles,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { AUTHOR_PROFILE } from '../constants/author';
import { GitHubIcon } from './GitHubIcon';

const PRIMARY_NAV_ITEMS = [
  { to: '/', label: 'Grid', icon: Users },
  { to: '/all-time', label: 'Histórico', icon: Trophy },
  { to: '/races', label: 'Raio-X GPs', icon: Flag },
  { to: '/teams', label: 'Equipes', icon: Shield },
  { to: '/what-if', label: 'E se...?', icon: Sparkles },
  { to: '/compare', label: 'H2H', icon: GitCompareArrows },
] as const;

const SECONDARY_NAV_ITEMS = [
  { to: '/network', label: 'Rede', icon: Network, desc: 'Grafo de companheiros' },
  { to: '/sandbox', label: 'Sandbox', icon: Sliders, desc: 'Pesos & diagnósticos' },
  { to: '/sobre', label: 'Sobre', icon: User, desc: 'Autor & arquitetura' },
] as const;

const ALL_NAV_ITEMS = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS];

interface NavbarProps {
  onOpenSearch?: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const location = useLocation();
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{ text: string; isError: boolean } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const syncTimerRef = useRef<number | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const isSecondaryActive = SECONDARY_NAV_ITEMS.some(
    (item) =>
      location.pathname === item.to ||
      (item.to === '/sobre' && location.pathname === '/about')
  );

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!moreOpen && !mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (moreOpen && moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [moreOpen, mobileOpen]);

  const handleSync = async () => {
    if (syncing) return;
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    setSyncing(true);
    setSyncNotice(null);
    try {
      const res = await api.triggerSync();
      setSyncNotice({
        text: `Base ${res.year} atualizada (${res.coverage.total_rounds_analyzed} GPs).`,
        isError: false,
      });
      syncTimerRef.current = window.setTimeout(() => {
        setSyncNotice(null);
        syncTimerRef.current = null;
      }, 5000);
    } catch {
      setSyncNotice({ text: 'Falha ao sincronizar agora.', isError: true });
      syncTimerRef.current = window.setTimeout(() => {
        setSyncNotice(null);
        syncTimerRef.current = null;
      }, 4000);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0A0A0C]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="focus-ring flex items-center gap-2.5 rounded-md py-1 shrink-0"
        >
          <span className="h-6 w-1 rounded-full bg-[#E11D2E]" aria-hidden="true" />
          <span className="font-display text-xl font-bold tracking-tight text-[#F4F3EF]">
            F1 OVERALL
          </span>
          <span className="hidden sm:inline-block rounded border border-white/[0.1] bg-[#121317] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#A1A3AD]">
            1950–2026
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-1">
          {PRIMARY_NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `focus-ring relative inline-flex items-center whitespace-nowrap rounded-md px-3 py-2 text-[13px] font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'text-[#F4F3EF]'
                    : 'text-[#A1A3AD] hover:bg-white/[0.04] hover:text-[#F4F3EF]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{label}</span>
                  {isActive && (
                    <span
                      className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-[#E11D2E]"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`focus-ring relative inline-flex items-center gap-1 rounded-md px-3 py-2 text-[13px] font-semibold transition-colors duration-150 cursor-pointer ${
                isSecondaryActive || moreOpen
                  ? 'text-[#F4F3EF]'
                  : 'text-[#A1A3AD] hover:bg-white/[0.04] hover:text-[#F4F3EF]'
              }`}
            >
              <span>Mais</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  moreOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {isSecondaryActive && (
                <span
                  className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-[#E11D2E]"
                  aria-hidden="true"
                />
              )}
            </button>

            {moreOpen && (
              <div
                role="menu"
                aria-label="Mais seções"
                className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-white/[0.12] bg-[#16181F] p-1.5 shadow-2xl"
              >
                {SECONDARY_NAV_ITEMS.map(({ to, label, icon: Icon, desc }) => (
                  <NavLink
                    key={to}
                    to={to}
                    role="menuitem"
                    className={({ isActive }) =>
                      `focus-ring flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                        isActive
                          ? 'bg-[#E11D2E]/15 text-[#F4F3EF]'
                          : 'text-[#D4D6DF] hover:bg-white/[0.05] hover:text-[#F4F3EF]'
                      }`
                    }
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A3AD]" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold">{label}</div>
                      <div className="text-[11px] text-[#A1A3AD]">{desc}</div>
                    </div>
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={AUTHOR_PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${AUTHOR_PROFILE.name} (@${AUTHOR_PROFILE.handle}) no GitHub`}
            title={`${AUTHOR_PROFILE.name} (@${AUTHOR_PROFILE.handle}) no GitHub`}
            className="focus-ring hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#121317] px-2.5 py-1.5 text-xs font-medium text-[#D4D6DF] transition-colors hover:border-white/[0.18] hover:bg-[#191B21] hover:text-[#F4F3EF]"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">@{AUTHOR_PROFILE.handle}</span>
          </a>

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Busca rápida (Ctrl+K)"
              title="Busca rápida (Ctrl+K)"
              className="focus-ring inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#121317] px-2.5 py-1.5 text-xs font-medium text-[#D4D6DF] transition-colors hover:border-white/[0.18] hover:bg-[#191B21] hover:text-[#F4F3EF] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-[#A1A3AD]" aria-hidden="true" />
              <span className="hidden sm:inline">Buscar</span>
              <kbd className="hidden md:inline rounded border border-white/[0.1] bg-[#0A0A0C] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A3AD]">
                Ctrl+K
              </kbd>
            </button>
          )}

          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            aria-label="Sincronizar últimos GPs e recomputar"
            title="Sincronizar últimos GPs e recomputar"
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#121317] px-2.5 py-1.5 text-xs font-semibold text-[#D4D6DF] transition-colors hover:border-white/[0.18] hover:bg-[#191B21] hover:text-[#F4F3EF] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                syncing ? 'animate-spin text-[#E11D2E]' : 'text-[#2DD4BF]'
              }`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{syncing ? 'Sincronizando...' : 'Sincronizar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="focus-ring inline-flex items-center justify-center rounded-lg border border-white/[0.1] bg-[#121317] p-1.5 text-[#D4D6DF] hover:bg-[#191B21] hover:text-[#F4F3EF] lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-white/[0.08] bg-[#0F1014] px-4 py-4 lg:hidden"
        >
          <nav aria-label="Navegação mobile" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {ALL_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `focus-ring flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-[#E11D2E]/40 bg-[#E11D2E]/15 text-[#F4F3EF]'
                      : 'border-white/[0.06] bg-[#121317] text-[#A1A3AD] hover:border-white/[0.14] hover:text-[#F4F3EF]'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 sm:hidden">
            <a
              href={AUTHOR_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-[#A1A3AD] hover:text-[#F4F3EF]"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>@{AUTHOR_PROFILE.handle} no GitHub</span>
            </a>
          </div>
        </div>
      )}

      {syncNotice && (
        <div
          role="status"
          aria-live="polite"
          className={`border-t px-4 py-1.5 text-center text-xs font-medium ${
            syncNotice.isError
              ? 'border-[#E11D2E]/30 bg-[#E11D2E]/10 text-[#FECDD3]'
              : 'border-[#2DD4BF]/25 bg-[#2DD4BF]/10 text-[#2DD4BF]'
          }`}
        >
          {syncNotice.text}
        </div>
      )}
    </header>
  );
}
