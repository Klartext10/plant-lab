import type { TumCarbonTabId } from '../domain/tumCarbonModel';
import type { WorkbenchTabId } from '../domain/types';

export type AppRouteId = 'portal' | 'bosch' | 'linde' | 'tum-carbon';
export type LindeTabId = Exclude<WorkbenchTabId, 'briefing'>;

export interface ResolvedAppRoute {
  route: AppRouteId;
  tab: WorkbenchTabId;
  tumCarbonTab?: TumCarbonTabId;
}

const BOSCH_TAB_SUBPATHS: Record<WorkbenchTabId, string> = {
  'plant-explorer': '/bosch',
  'plant-3d': '/bosch/3d-simulation',
  simulator: '/bosch/simulator',
  thermodynamics: '/bosch/thermodynamics',
  comparison: '/bosch/comparison',
  briefing: '/bosch/briefing',
};

const LINDE_TAB_SUBPATHS: Record<LindeTabId, string> = {
  'plant-explorer': '/linde',
  'plant-3d': '/linde/3d-simulation',
  simulator: '/linde/simulator',
  thermodynamics: '/linde/thermodynamics',
  comparison: '/linde/comparison',
};

const TUM_CARBON_TAB_SUBPATHS: Record<TumCarbonTabId, string> = {
  overview: '/tum-carbon',
  pathway: '/tum-carbon/pathway',
  simulator: '/tum-carbon/simulator',
  thermodynamics: '/tum-carbon/thermodynamics',
  subteams: '/tum-carbon/subteams',
};

export function buildBoschTabPath(tab: WorkbenchTabId): string {
  return BOSCH_TAB_SUBPATHS[tab];
}

export function buildLindeTabPath(tab: WorkbenchTabId): string {
  if (tab === 'briefing') {
    return LINDE_TAB_SUBPATHS['plant-explorer'];
  }
  return LINDE_TAB_SUBPATHS[tab];
}

export function buildTumCarbonTabPath(tab: TumCarbonTabId): string {
  return TUM_CARBON_TAB_SUBPATHS[tab];
}

export function coerceLindeTab(tab: WorkbenchTabId): LindeTabId {
  return tab === 'briefing' ? 'plant-explorer' : tab;
}

export function resolveTumCarbonTab(pathname?: string, search?: string): TumCarbonTabId {
  const rawPath = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const rawSearch = search ?? (typeof window !== 'undefined' ? window.location.search : '');

  const normalizedPath = rawPath.trim().replace(/\/+$/, '').toLowerCase() || '/';
  const tabParam = new URLSearchParams(rawSearch).get('tab')?.trim().toLowerCase();

  if (
    tabParam === 'overview' ||
    tabParam === 'pathway' ||
    tabParam === 'simulator' ||
    tabParam === 'thermodynamics' ||
    tabParam === 'subteams'
  ) {
    return tabParam;
  }
  if (normalizedPath === '/tum-carbon/pathway') {
    return 'pathway';
  }
  if (normalizedPath === '/tum-carbon/simulator') {
    return 'simulator';
  }
  if (normalizedPath === '/tum-carbon/thermodynamics') {
    return 'thermodynamics';
  }
  if (normalizedPath === '/tum-carbon/subteams') {
    return 'subteams';
  }
  return 'overview';
}

export function resolveInitialTab(pathname?: string, search?: string): WorkbenchTabId {
  const rawPath = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const rawSearch = search ?? (typeof window !== 'undefined' ? window.location.search : '');

  const normalizedPath = rawPath.trim().replace(/\/+$/, '').toLowerCase() || '/';
  const tabParam = new URLSearchParams(rawSearch).get('tab')?.trim().toLowerCase();

  if (tabParam === 'plant-3d' || tabParam === '3d-simulation') {
    return 'plant-3d';
  }
  if (
    tabParam === 'plant-explorer' ||
    tabParam === 'simulator' ||
    tabParam === 'thermodynamics' ||
    tabParam === 'comparison' ||
    tabParam === 'briefing'
  ) {
    return tabParam;
  }
  if (
    normalizedPath === '/3d-simulation' ||
    normalizedPath === '/plant-3d' ||
    normalizedPath === '/bosch/3d-simulation' ||
    normalizedPath === '/bosch/plant-3d' ||
    normalizedPath === '/linde/3d-simulation' ||
    normalizedPath === '/linde/plant-3d'
  ) {
    return 'plant-3d';
  }
  if (normalizedPath === '/bosch/simulator' || normalizedPath === '/linde/simulator') {
    return 'simulator';
  }
  if (normalizedPath === '/bosch/thermodynamics' || normalizedPath === '/linde/thermodynamics') {
    return 'thermodynamics';
  }
  if (normalizedPath === '/bosch/comparison' || normalizedPath === '/linde/comparison') {
    return 'comparison';
  }
  if (normalizedPath === '/bosch/briefing') {
    return 'briefing';
  }
  return 'plant-explorer';
}

export function resolveRouteFromLocation(pathname?: string, search?: string): ResolvedAppRoute {
  const rawPath = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const rawSearch = search ?? (typeof window !== 'undefined' ? window.location.search : '');

  const normalizedPath = rawPath.trim().replace(/\/+$/, '').toLowerCase() || '/';
  const tabParam = new URLSearchParams(rawSearch).get('tab')?.trim().toLowerCase();

  if (normalizedPath === '/tum-carbon' || normalizedPath.startsWith('/tum-carbon/')) {
    return {
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: resolveTumCarbonTab(pathname, search),
    };
  }

  if (normalizedPath === '/linde' || normalizedPath.startsWith('/linde/')) {
    return {
      route: 'linde',
      tab: coerceLindeTab(resolveInitialTab(pathname, search)),
    };
  }

  if (
    tabParam === 'plant-3d' ||
    tabParam === '3d-simulation' ||
    tabParam === 'plant-explorer' ||
    tabParam === 'simulator' ||
    tabParam === 'thermodynamics' ||
    tabParam === 'comparison' ||
    tabParam === 'briefing'
  ) {
    return {
      route: 'bosch',
      tab: resolveInitialTab(pathname, search),
    };
  }

  if (
    normalizedPath === '/bosch' ||
    normalizedPath.startsWith('/bosch/') ||
    normalizedPath === '/3d-simulation' ||
    normalizedPath === '/plant-3d'
  ) {
    return {
      route: 'bosch',
      tab: resolveInitialTab(pathname, search),
    };
  }

  return {
    route: 'portal',
    tab: 'plant-explorer',
  };
}
