import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { TumCarbonTabId } from '../domain/tumCarbonModel';
import type { TumCarbonTeamId } from '../domain/tumCarbonTeams';
import type { Language, ThemeMode, WorkbenchTabId } from '../domain/types';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import type { TranslationDictionary } from '../i18n/types';
import {
  buildBoschTabPath,
  buildLindeTabPath,
  buildTumCarbonHubPath,
  buildTumCarbonTabPath,
  buildTumCarbonTeamPath,
  coerceLindeTab,
  resolveInitialTab,
  resolveRouteFromLocation,
  type AppRouteId,
  type LindeTabId,
  type TumCarbonRouteTabId,
} from './routing';
import { LINDE_URL_PARAM_KEYS } from './lindeUrlConfig';
import { BOSCH_URL_PARAM_KEYS } from './urlConfig';

export { resolveInitialTab };

const LANG_STORAGE_KEY = 'carbolith.lang';
const THEME_STORAGE_KEY = 'carbolith.theme';

function safeGetStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function resolveInitialLang(): Language {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param === 'de' || param === 'en') return param;
  }
  const stored = safeGetStorage(LANG_STORAGE_KEY);
  if (stored === 'de' || stored === 'en') return stored;
  return 'de';
}

function resolveInitialTheme(): ThemeMode {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('theme');
    if (param === 'dark' || param === 'light') return param;
  }
  const stored = safeGetStorage(THEME_STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  return 'dark';
}

function buildUrlWithPreservedParams(targetPath: string): string {
  if (typeof window === 'undefined') return targetPath;
  const params = new URLSearchParams(window.location.search);
  params.delete('tab');
  if (targetPath === '/' || targetPath.startsWith('/tum-carbon')) {
    for (const key of BOSCH_URL_PARAM_KEYS) {
      params.delete(key);
    }
    for (const key of LINDE_URL_PARAM_KEYS) {
      params.delete(key);
    }
  } else if (targetPath.startsWith('/bosch')) {
    for (const key of LINDE_URL_PARAM_KEYS) {
      params.delete(key);
    }
  } else if (targetPath.startsWith('/linde')) {
    for (const key of BOSCH_URL_PARAM_KEYS) {
      params.delete(key);
    }
  }
  const qs = params.toString();
  return qs ? `${targetPath}?${qs}` : targetPath;
}

function pushAppUrl(targetPath: string): void {
  if (typeof window === 'undefined') return;
  const nextUrl = buildUrlWithPreservedParams(targetPath);
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (currentUrl !== nextUrl) {
    window.history.pushState({}, '', nextUrl);
  }
}

export interface WorkbenchContextValue {
  activeRoute: AppRouteId;
  activeTab: WorkbenchTabId;
  activeTumCarbonTab: TumCarbonRouteTabId;
  activeTumCarbonTeam: TumCarbonTeamId | null;
  setActiveTab: (tab: WorkbenchTabId) => void;
  setActiveTumCarbonTab: (tab: TumCarbonTabId) => void;
  navigateToPortal: () => void;
  navigateToBosch: (tab?: WorkbenchTabId) => void;
  navigateToLinde: (tab?: LindeTabId) => void;
  navigateToTumCarbon: (tab?: TumCarbonRouteTabId) => void;
  navigateToTumCarbonHub: () => void;
  navigateToTumCarbonTeam: (teamId: TumCarbonTeamId) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: TranslationDictionary;
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

export function WorkbenchProvider({ children }: { children: ReactNode }) {
  const [initialResolved] = useState(() => resolveRouteFromLocation());
  const [activeRoute, setActiveRoute] = useState<AppRouteId>(initialResolved.route);
  const [activeTab, setActiveTabState] = useState<WorkbenchTabId>(initialResolved.tab);
  const [activeTumCarbonTab, setActiveTumCarbonTabState] = useState<TumCarbonRouteTabId>(
    initialResolved.tumCarbonTab ?? 'hub',
  );
  const [activeTumCarbonTeam, setActiveTumCarbonTeamState] = useState<TumCarbonTeamId | null>(
    initialResolved.tumCarbonTeam ?? null,
  );
  const [lang, setLang] = useState<Language>(() => resolveInitialLang());
  const [theme, setTheme] = useState<ThemeMode>(() => resolveInitialTheme());

  const t = lang === 'de' ? de : en;

  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveRouteFromLocation();
      setActiveRoute(resolved.route);
      setActiveTabState(resolved.tab);
      setActiveTumCarbonTabState(resolved.tumCarbonTab ?? 'hub');
      setActiveTumCarbonTeamState(resolved.tumCarbonTeam ?? null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      activeRoute === 'portal'
        ? t.shell.portal.htmlTitle
        : activeRoute === 'linde'
          ? t.linde.meta.htmlTitle
          : activeRoute === 'tum-carbon'
            ? t.tumCarbon.meta.htmlTitle
            : t.shell.meta.htmlTitle;
    safeSetStorage(LANG_STORAGE_KEY, lang);
  }, [
    activeRoute,
    lang,
    t.linde.meta.htmlTitle,
    t.shell.meta.htmlTitle,
    t.shell.portal.htmlTitle,
    t.tumCarbon.meta.htmlTitle,
  ]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    safeSetStorage(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const setActiveTab = useCallback(
    (tab: WorkbenchTabId) => {
      if (activeRoute === 'linde') {
        const nextTab = coerceLindeTab(tab);
        setActiveRoute('linde');
        setActiveTabState(nextTab);
        pushAppUrl(buildLindeTabPath(nextTab));
        return;
      }
      setActiveRoute('bosch');
      setActiveTabState(tab);
      pushAppUrl(buildBoschTabPath(tab));
    },
    [activeRoute],
  );

  const setActiveTumCarbonTab = useCallback((tab: TumCarbonTabId) => {
    setActiveRoute('tum-carbon');
    setActiveTumCarbonTeamState(null);
    setActiveTumCarbonTabState(tab);
    pushAppUrl(buildTumCarbonTabPath(tab));
  }, []);

  const navigateToPortal = useCallback(() => {
    setActiveRoute('portal');
    pushAppUrl('/');
  }, []);

  const navigateToBosch = useCallback((tab: WorkbenchTabId = 'plant-explorer') => {
    setActiveRoute('bosch');
    setActiveTabState(tab);
    pushAppUrl(buildBoschTabPath(tab));
  }, []);

  const navigateToLinde = useCallback((tab: LindeTabId = 'plant-explorer') => {
    const nextTab = coerceLindeTab(tab);
    setActiveRoute('linde');
    setActiveTabState(nextTab);
    pushAppUrl(buildLindeTabPath(nextTab));
  }, []);

  const navigateToTumCarbonHub = useCallback(() => {
    setActiveRoute('tum-carbon');
    setActiveTumCarbonTeamState(null);
    setActiveTumCarbonTabState('hub');
    pushAppUrl(buildTumCarbonHubPath());
  }, []);

  const navigateToTumCarbonTeam = useCallback((teamId: TumCarbonTeamId) => {
    setActiveRoute('tum-carbon');
    setActiveTumCarbonTeamState(teamId);
    setActiveTumCarbonTabState('overview');
    pushAppUrl(buildTumCarbonTeamPath(teamId));
  }, []);

  const navigateToTumCarbon = useCallback((tab: TumCarbonRouteTabId = 'hub') => {
    setActiveRoute('tum-carbon');
    setActiveTumCarbonTeamState(null);
    setActiveTumCarbonTabState(tab);
    pushAppUrl(buildTumCarbonTabPath(tab));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo<WorkbenchContextValue>(
    () => ({
      activeRoute,
      activeTab,
      activeTumCarbonTab,
      activeTumCarbonTeam,
      setActiveTab,
      setActiveTumCarbonTab,
      navigateToPortal,
      navigateToBosch,
      navigateToLinde,
      navigateToTumCarbon,
      navigateToTumCarbonHub,
      navigateToTumCarbonTeam,
      lang,
      setLang,
      theme,
      setTheme,
      toggleTheme,
      t,
    }),
    [
      activeRoute,
      activeTab,
      activeTumCarbonTab,
      activeTumCarbonTeam,
      setActiveTab,
      setActiveTumCarbonTab,
      navigateToPortal,
      navigateToBosch,
      navigateToLinde,
      navigateToTumCarbon,
      navigateToTumCarbonHub,
      navigateToTumCarbonTeam,
      lang,
      theme,
      toggleTheme,
      t,
    ],
  );

  return <WorkbenchContext.Provider value={value}>{children}</WorkbenchContext.Provider>;
}

export function useWorkbench(): WorkbenchContextValue {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) {
    throw new Error('useWorkbench must be used inside <WorkbenchProvider>');
  }
  return ctx;
}

