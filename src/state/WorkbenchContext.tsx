import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Language, ThemeMode, WorkbenchTabId } from '../domain/types';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import type { TranslationDictionary } from '../i18n/types';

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
  if (normalizedPath === '/3d-simulation' || normalizedPath === '/plant-3d') {
    return 'plant-3d';
  }
  return 'plant-explorer';
}

export interface WorkbenchContextValue {
  activeTab: WorkbenchTabId;
  setActiveTab: (tab: WorkbenchTabId) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: TranslationDictionary;
}

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

export function WorkbenchProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<WorkbenchTabId>(() => resolveInitialTab());
  const [lang, setLang] = useState<Language>(() => resolveInitialLang());
  const [theme, setTheme] = useState<ThemeMode>(() => resolveInitialTheme());

  const t = lang === 'de' ? de : en;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.shell.meta.htmlTitle;
    safeSetStorage(LANG_STORAGE_KEY, lang);
  }, [lang, t.shell.meta.htmlTitle]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    safeSetStorage(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo<WorkbenchContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      lang,
      setLang,
      theme,
      setTheme,
      toggleTheme,
      t,
    }),
    [activeTab, lang, theme, toggleTheme, t],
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
