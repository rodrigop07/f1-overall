import type {
  AllTimeRankingsResponse,
  CompareResponse,
  DiagnosticsResponse,
  DriverProfileResponse,
  DriverSummary,
  EqualMachineryResponse,
  NetworkResponse,
  RaceXRayResponse,
  SeasonMeta,
  SeasonRacesResponse,
  SeasonRankingsResponse,
  SeatSwapResponse,
  SimulateRequestPayload,
  SimulateResponse,
  TeamLineageDetailResponse,
  TeamLineageSummary,
} from '../types/f1';

const API_BASE = '/api/v1';

export function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (typeof err === 'object' &&
      err !== null &&
      'name' in err &&
      (err as { name?: string }).name === 'AbortError')
  );
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getDriversList: (q = '', signal?: AbortSignal) =>
    fetchJson<{ drivers: DriverSummary[]; total: number }>(
      `${API_BASE}/drivers?q=${encodeURIComponent(q)}`,
      { signal }
    ),

  getSeasons: (signal?: AbortSignal) =>
    fetchJson<{ seasons: SeasonMeta[] }>(`${API_BASE}/seasons`, { signal }),

  getCurrentRankings: (signal?: AbortSignal) =>
    fetchJson<SeasonRankingsResponse>(`${API_BASE}/rankings/current`, { signal }),

  getSeasonRankings: (year: number, signal?: AbortSignal) =>
    fetchJson<SeasonRankingsResponse>(`${API_BASE}/rankings/season/${year}`, { signal }),

  getAllTimeRankings: (
    params: {
      decade?: number | null;
      min_starts?: number;
      nationality?: string;
      champions_only?: boolean;
      search?: string;
      sort_by?: string;
      limit?: number;
      offset?: number;
    },
    signal?: AbortSignal
  ) => {
    const sp = new URLSearchParams();
    if (params.decade) sp.set('decade', String(params.decade));
    if (params.min_starts !== undefined) sp.set('min_starts', String(params.min_starts));
    if (params.nationality) sp.set('nationality', params.nationality);
    if (params.champions_only) sp.set('champions_only', 'true');
    if (params.search) sp.set('search', params.search);
    if (params.sort_by) sp.set('sort_by', params.sort_by);
    if (params.limit !== undefined) sp.set('limit', String(params.limit));
    if (params.offset !== undefined) sp.set('offset', String(params.offset));
    return fetchJson<AllTimeRankingsResponse>(`${API_BASE}/rankings/alltime?${sp.toString()}`, {
      signal,
    });
  },

  getDriverProfile: (ref: string, signal?: AbortSignal) =>
    fetchJson<DriverProfileResponse>(`${API_BASE}/drivers/${encodeURIComponent(ref)}`, { signal }),

  compareDrivers: (
    driverA: string,
    driverB: string,
    mode = 'alltime',
    year?: number,
    signal?: AbortSignal
  ) => {
    const sp = new URLSearchParams({ driver_a: driverA, driver_b: driverB, mode });
    if (year) sp.set('year', String(year));
    return fetchJson<CompareResponse>(`${API_BASE}/compare?${sp.toString()}`, { signal });
  },

  getNetwork: (
    params: {
      center_driver?: string;
      decade?: number | null;
      min_shared_races?: number;
      path_from?: string;
      path_to?: string;
      max_nodes?: number;
    },
    signal?: AbortSignal
  ) => {
    const sp = new URLSearchParams();
    if (params.center_driver) sp.set('center_driver', params.center_driver);
    if (params.decade) sp.set('decade', String(params.decade));
    if (params.min_shared_races !== undefined)
      sp.set('min_shared_races', String(params.min_shared_races));
    if (params.path_from) sp.set('path_from', params.path_from);
    if (params.path_to) sp.set('path_to', params.path_to);
    if (params.max_nodes) sp.set('max_nodes', String(params.max_nodes));
    return fetchJson<NetworkResponse>(`${API_BASE}/network?${sp.toString()}`, { signal });
  },

  simulate: (payload: SimulateRequestPayload, signal?: AbortSignal) =>
    fetchJson<SimulateResponse>(`${API_BASE}/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }),

  getDiagnostics: (signal?: AbortSignal) =>
    fetchJson<DiagnosticsResponse>(`${API_BASE}/diagnostics`, { signal }),

  getSeasonRaces: (year: number, signal?: AbortSignal) =>
    fetchJson<SeasonRacesResponse>(`${API_BASE}/races/${year}`, { signal }),

  getRaceXRay: (year: number, roundNumber: number, signal?: AbortSignal) =>
    fetchJson<RaceXRayResponse>(`${API_BASE}/races/${year}/${roundNumber}`, { signal }),

  getTeamLineages: (signal?: AbortSignal) =>
    fetchJson<{ lineages: TeamLineageSummary[] }>(`${API_BASE}/teams`, { signal }),

  getTeamLineageDetail: (slug: string, signal?: AbortSignal) =>
    fetchJson<TeamLineageDetailResponse>(`${API_BASE}/teams/${encodeURIComponent(slug)}`, {
      signal,
    }),

  getEqualMachinery: (year: number, excludeMechanicalDnfs = true, signal?: AbortSignal) =>
    fetchJson<EqualMachineryResponse>(
      `${API_BASE}/counterfactual/season/${year}?exclude_mechanical_dnfs=${excludeMechanicalDnfs}`,
      { signal }
    ),

  simulateSeatSwap: (
    payload: {
      driver_ref: string;
      target_team_id: number;
      year: number;
      replace_driver_ref?: string;
      n_sims?: number;
    },
    signal?: AbortSignal
  ) =>
    fetchJson<SeatSwapResponse>(`${API_BASE}/counterfactual/seat-swap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }),

  getPortrait: (driverRef: string, signal?: AbortSignal) =>
    fetchJson<{ reference: string; thumbnail_url: string | null }>(
      `${API_BASE}/portraits/${encodeURIComponent(driverRef)}`,
      { signal }
    ),

  getPortraitsBatch: (refs: string[], signal?: AbortSignal) =>
    fetchJson<{ portraits: Record<string, string | null> }>(
      `${API_BASE}/portraits?refs=${encodeURIComponent(refs.join(','))}`,
      { signal }
    ),

  triggerSync: () =>
    fetchJson<{
      status: string;
      year: number;
      incremental: Record<string, unknown>;
      openf1: Record<string, unknown>;
      coverage: DiagnosticsResponse['coverage_stats'];
    }>(`${API_BASE}/admin/sync`, { method: 'POST' }),
};
