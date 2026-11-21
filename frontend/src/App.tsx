import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PageSkeleton } from './components/ui/SkeletonBlock';

const SeasonRankingsPage = lazy(() =>
  import('./pages/SeasonRankingsPage').then((m) => ({ default: m.SeasonRankingsPage }))
);
const AllTimeRankingsPage = lazy(() =>
  import('./pages/AllTimeRankingsPage').then((m) => ({ default: m.AllTimeRankingsPage }))
);
const DriverProfilePage = lazy(() =>
  import('./pages/DriverProfilePage').then((m) => ({ default: m.DriverProfilePage }))
);
const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const NetworkPage = lazy(() =>
  import('./pages/NetworkPage').then((m) => ({ default: m.NetworkPage }))
);
const SandboxPage = lazy(() =>
  import('./pages/SandboxPage').then((m) => ({ default: m.SandboxPage }))
);
const RaceExplorerPage = lazy(() =>
  import('./pages/RaceExplorerPage').then((m) => ({ default: m.RaceExplorerPage }))
);
const TeamsLineagePage = lazy(() =>
  import('./pages/TeamsLineagePage').then((m) => ({ default: m.TeamsLineagePage }))
);
const WhatIfPage = lazy(() =>
  import('./pages/WhatIfPage').then((m) => ({ default: m.WhatIfPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);

export function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  const handleOpenSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  const handleCloseSearch = useCallback(() => {
    setSearchOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#0A0A0C] text-[#F4F3EF]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#E11D2E] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none"
        >
          Pular para o conteúdo principal
        </a>
        <Navbar onOpenSearch={handleOpenSearch} />
        <CommandPalette open={searchOpen} onClose={handleCloseSearch} />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
        >
          <ErrorBoundary>
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<SeasonRankingsPage />} />
                <Route path="/all-time" element={<AllTimeRankingsPage />} />
                <Route path="/drivers/:driverRef" element={<DriverProfilePage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/network" element={<NetworkPage />} />
                <Route path="/sandbox" element={<SandboxPage />} />
                <Route path="/races" element={<RaceExplorerPage />} />
                <Route path="/races/:year/:roundNumber" element={<RaceExplorerPage />} />
                <Route path="/teams" element={<TeamsLineagePage />} />
                <Route path="/teams/:slug" element={<TeamsLineagePage />} />
                <Route path="/what-if" element={<WhatIfPage />} />
                <Route path="/sobre" element={<AboutPage />} />
                <Route path="/about" element={<AboutPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
