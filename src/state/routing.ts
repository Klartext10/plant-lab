import type { WorkbenchTabId } from '../domain/types';

export type AppRouteId = 'portal' | 'bosch';

export interface ResolvedAppRoute {
  route: AppRouteId;
  tab: WorkbenchTabId;
}

const BOSCH_TAB_SUBPATHS: Record<WorkbenchTabId, string> = {
  'plant-explorer': '/bosch',
  'plant-3d': '/bosch/3d-simulation',
  simulator: '/bosch/simulator',
  thermodynamics: '/bosch/thermodynamics',
  comparison: '/bosch/comparison',
  briefing: '/bosch/briefing',
};

export function buildBoschTabPath(tab: WorkbenchTabId): string {
  return BOSCH_TAB_SUBPATHS[tab];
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
    normalizedPath === '/bosch/plant-3d'
  ) {
    return 'plant-3d';
  }
  if (normalizedPath === '/bosch/simulator') {
    return 'simulator';
  }
  if (normalizedPath === '/bosch/thermodynamics') {
    return 'thermodynamics';
  }
  if (normalizedPath === '/bosch/comparison') {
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
