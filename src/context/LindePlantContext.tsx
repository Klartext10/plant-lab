import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { resolveRouteFromLocation } from '../state/routing';
import {
  LINDE_URL_PARAM_KEYS,
  buildShareableLindeUrl,
  clampLindeAirTonnes,
  clampLindePrecoolTempC,
  clampLindePressureBar,
  isDefaultLindeUrlState,
  mergeLindeUrlSearch,
  parseLindeUrlParams,
  stripLindeUrlParams,
  type LindeUrlStateSnapshot,
} from '../state/lindeUrlConfig';
import { useWorkbench } from '../state/WorkbenchContext';
import {
  DEFAULT_LINDE_INPUTS,
  LINDE_INDUSTRY_PRESETS,
  deriveLindeOperatingScenario,
  resolveLindeScenarioTransition,
  simulateLindePlant,
  type LindeIndustryPresetId,
  type LindeOperatingScenarioId,
  type LindeProcessMode,
  type LindeSimulationOutput,
  type LindeSimulatorInputs,
} from '../utils/lindePhysics';

function prefersReducedMotionInitial(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface LindePlantContextValue {
  inputs: LindeSimulatorInputs;
  output: LindeSimulationOutput;
  operatingScenario: LindeOperatingScenarioId;
  isMolsiebIcing: boolean;
  isBlowdown: boolean;
  isFlowRunning: boolean;
  applyIndustryPreset: (id: LindeIndustryPresetId) => void;
  setProcessMode: (mode: LindeProcessMode) => void;
  setHighPressureBar: (pressureBar: number) => void;
  setPrecoolTempC: (precoolTempC: number) => void;
  setAnnualAirTonnes: (airTonnes: number) => void;
  setFlowRunning: (running: boolean) => void;
  applyOperatingScenario: (id: LindeOperatingScenarioId) => void;
  resetFromFault: () => void;
  updateInput: (patch: Partial<LindeSimulatorInputs>) => void;
  resetToDefault: () => void;
  getShareableUrl: () => string;
}

const LindePlantContext = createContext<LindePlantContextValue | null>(null);

export function LindePlantProvider({ children }: { children: ReactNode }) {
  const { activeRoute } = useWorkbench();

  const [initialParsed] = useState(() =>
    parseLindeUrlParams(typeof window !== 'undefined' ? window.location.search : ''),
  );

  const [inputs, setInputs] = useState<LindeSimulatorInputs>(() => initialParsed.inputs);
  const [isMolsiebIcing, setIsMolsiebIcing] = useState<boolean>(
    () => initialParsed.isMolsiebIcing,
  );
  const [isBlowdown, setIsBlowdown] = useState<boolean>(() => initialParsed.isBlowdown);
  const [isFlowRunning, setIsFlowRunning] = useState<boolean>(() =>
    initialParsed.isBlowdown ? false : !prefersReducedMotionInitial(),
  );
  const hasInitialUrlParamsRef = useRef<boolean>(initialParsed.hasAnyLindeParam);

  const output = useMemo(() => simulateLindePlant(inputs), [inputs]);

  const operatingScenario = useMemo(
    () =>
      deriveLindeOperatingScenario({
        highPressureBar: inputs.highPressureBar,
        isMolsiebIcing,
        isBlowdown,
      }),
    [inputs.highPressureBar, isBlowdown, isMolsiebIcing],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || activeRoute !== 'linde') return;

    const snapshot: LindeUrlStateSnapshot = {
      inputs,
      operatingScenario,
      isMolsiebIcing,
      isBlowdown,
      isFlowRunning,
    };

    const currentSearch = window.location.search;
    const isDefault = isDefaultLindeUrlState(snapshot);

    if (isDefault && !hasInitialUrlParamsRef.current) {
      const currentParams = new URLSearchParams(currentSearch);
      const hasAnyLinde = LINDE_URL_PARAM_KEYS.some((key) => currentParams.has(key));
      if (!hasAnyLinde) return;

      const cleanedSearch = stripLindeUrlParams(currentSearch);
      const nextUrl = `${window.location.pathname}${cleanedSearch}`;
      const currentUrl = `${window.location.pathname}${currentSearch}`;
      if (currentUrl !== nextUrl) {
        window.history.replaceState({}, '', nextUrl);
      }
      return;
    }

    const nextSearch = mergeLindeUrlSearch(currentSearch, snapshot, {
      includeDefaults: hasInitialUrlParamsRef.current,
    });
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    const currentUrl = `${window.location.pathname}${currentSearch}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, [activeRoute, inputs, isBlowdown, isFlowRunning, isMolsiebIcing, operatingScenario]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const resolved = resolveRouteFromLocation();
      if (resolved.route !== 'linde') return;
      const parsed = parseLindeUrlParams(window.location.search);
      if (parsed.hasAnyLindeParam) {
        hasInitialUrlParamsRef.current = true;
        setInputs(parsed.inputs);
        setIsMolsiebIcing(parsed.isMolsiebIcing);
        setIsBlowdown(parsed.isBlowdown);
        setIsFlowRunning(parsed.isFlowRunning);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const applyIndustryPreset = useCallback((id: LindeIndustryPresetId) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => {
      if (id === 'custom') {
        return { ...prev, presetId: 'custom' };
      }
      const preset = LINDE_INDUSTRY_PRESETS[id];
      return {
        ...prev,
        presetId: id,
        annualAirTonnes: preset.defaultAnnualAirTonnes,
        highPressureBar: preset.defaultHighPressureBar,
        precoolTempC: preset.defaultPrecoolTempC,
        mode: preset.recommendedMode,
      };
    });
    setIsMolsiebIcing(false);
    setIsBlowdown(false);
  }, []);

  const setProcessMode = useCallback((mode: LindeProcessMode) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => ({
      ...prev,
      mode,
    }));
  }, []);

  const setHighPressureBar = useCallback((pressureBar: number) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => ({
      ...prev,
      highPressureBar: clampLindePressureBar(pressureBar),
      presetId: 'custom',
    }));
  }, []);

  const setPrecoolTempC = useCallback((precoolTempC: number) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => ({
      ...prev,
      precoolTempC: clampLindePrecoolTempC(precoolTempC),
      presetId: 'custom',
    }));
  }, []);

  const setAnnualAirTonnes = useCallback((airTonnes: number) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => ({
      ...prev,
      annualAirTonnes: clampLindeAirTonnes(airTonnes),
      presetId: 'custom',
    }));
  }, []);

  const setFlowRunning = useCallback((running: boolean) => {
    setIsFlowRunning(running);
  }, []);

  const applyOperatingScenario = useCallback(
    (id: LindeOperatingScenarioId) => {
      hasInitialUrlParamsRef.current = false;
      const transition = resolveLindeScenarioTransition(id, {
        highPressureBar: inputs.highPressureBar,
        precoolTempC: inputs.precoolTempC,
        mode: inputs.mode,
      });
      setInputs((prev) => ({
        ...prev,
        highPressureBar: transition.highPressureBar,
        precoolTempC: transition.precoolTempC,
        mode: transition.mode,
        presetId:
          id === 'optimal' &&
          transition.highPressureBar === DEFAULT_LINDE_INPUTS.highPressureBar &&
          transition.precoolTempC === DEFAULT_LINDE_INPUTS.precoolTempC &&
          prev.annualAirTonnes === DEFAULT_LINDE_INPUTS.annualAirTonnes
            ? DEFAULT_LINDE_INPUTS.presetId
            : prev.presetId,
      }));
      setIsMolsiebIcing(transition.isMolsiebIcing);
      setIsBlowdown(transition.isBlowdown);
      setIsFlowRunning(transition.isFlowRunning);
    },
    [inputs.highPressureBar, inputs.mode, inputs.precoolTempC],
  );

  const resetFromFault = useCallback(() => {
    applyOperatingScenario('optimal');
  }, [applyOperatingScenario]);

  const updateInput = useCallback((patch: Partial<LindeSimulatorInputs>) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => {
      const next: LindeSimulatorInputs = {
        ...prev,
        ...patch,
      };
      if (patch.annualAirTonnes !== undefined) {
        next.annualAirTonnes = clampLindeAirTonnes(patch.annualAirTonnes);
      }
      if (patch.highPressureBar !== undefined) {
        next.highPressureBar = clampLindePressureBar(patch.highPressureBar);
      }
      if (patch.precoolTempC !== undefined) {
        next.precoolTempC = clampLindePrecoolTempC(patch.precoolTempC);
      }
      if (
        (patch.annualAirTonnes !== undefined ||
          patch.highPressureBar !== undefined ||
          patch.precoolTempC !== undefined) &&
        patch.presetId === undefined
      ) {
        next.presetId = 'custom';
      }
      return next;
    });
  }, []);

  const resetToDefault = useCallback(() => {
    hasInitialUrlParamsRef.current = false;
    setInputs(DEFAULT_LINDE_INPUTS);
    setIsMolsiebIcing(false);
    setIsBlowdown(false);
    setIsFlowRunning(!prefersReducedMotionInitial());
  }, []);

  const getShareableUrl = useCallback(() => {
    const snapshot: LindeUrlStateSnapshot = {
      inputs,
      operatingScenario,
      isMolsiebIcing,
      isBlowdown,
      isFlowRunning,
    };
    return typeof window !== 'undefined'
      ? buildShareableLindeUrl(
          window.location.pathname,
          snapshot,
          window.location.search,
          window.location.origin,
        )
      : buildShareableLindeUrl('/linde', snapshot);
  }, [inputs, isBlowdown, isFlowRunning, isMolsiebIcing, operatingScenario]);

  const value = useMemo<LindePlantContextValue>(
    () => ({
      inputs,
      output,
      operatingScenario,
      isMolsiebIcing,
      isBlowdown,
      isFlowRunning,
      applyIndustryPreset,
      setProcessMode,
      setHighPressureBar,
      setPrecoolTempC,
      setAnnualAirTonnes,
      setFlowRunning,
      applyOperatingScenario,
      resetFromFault,
      updateInput,
      resetToDefault,
      getShareableUrl,
    }),
    [
      inputs,
      output,
      operatingScenario,
      isMolsiebIcing,
      isBlowdown,
      isFlowRunning,
      applyIndustryPreset,
      setProcessMode,
      setHighPressureBar,
      setPrecoolTempC,
      setAnnualAirTonnes,
      setFlowRunning,
      applyOperatingScenario,
      resetFromFault,
      updateInput,
      resetToDefault,
      getShareableUrl,
    ],
  );

  return <LindePlantContext.Provider value={value}>{children}</LindePlantContext.Provider>;
}

export function useLindePlant(): LindePlantContextValue {
  const ctx = useContext(LindePlantContext);
  if (!ctx) {
    throw new Error('useLindePlant must be used inside <LindePlantProvider>');
  }
  return ctx;
}
