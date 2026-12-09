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
import {
  deriveOperatingScenarioFromState,
  resolveOperatingScenarioTransition,
  type OperatingScenarioId,
} from '../domain/operatingScenarios';
import {
  CARBON_PRODUCT_TIERS,
  DEFAULT_SIMULATOR_INPUTS,
  GRID_MIX_PRESETS,
  INDUSTRY_PRESETS,
  simulatePlant,
} from '../domain/simulatorEngine';
import type {
  GridMixPresetId,
  IndustryPresetId,
  ReactorMode,
  SimulationOutput,
  SimulatorInputs,
} from '../domain/types';
import { resolveRouteFromLocation } from './routing';
import {
  BOSCH_URL_PARAM_KEYS,
  DEFAULT_REACTOR_TEMP_C,
  clampReactorTempC,
  isDefaultBoschUrlState,
  mergeBoschUrlSearch,
  parseBoschUrlParams,
  stripBoschUrlParams,
  type BoschUrlStateSnapshot,
} from './urlConfig';
import { useWorkbench } from './WorkbenchContext';

function prefersReducedMotionInitial(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface SimulationContextValue {
  inputs: SimulatorInputs;
  output: SimulationOutput;
  reactorMode: ReactorMode;
  reactorTempC: number;
  operatingScenario: OperatingScenarioId;
  isEmergencyShutdown: boolean;
  isFlowRunning: boolean;
  applyIndustryPreset: (id: IndustryPresetId) => void;
  applyGridPreset: (id: GridMixPresetId) => void;
  setReactorMode: (mode: ReactorMode) => void;
  setReactorTempC: (tempC: number) => void;
  setFlowRunning: (running: boolean) => void;
  applyOperatingScenario: (id: OperatingScenarioId) => void;
  resetFromShutdown: () => void;
  updateInput: (patch: Partial<SimulatorInputs>) => void;
  resetToDefault: () => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const { activeRoute } = useWorkbench();

  const [initialParsed] = useState(() =>
    parseBoschUrlParams(typeof window !== 'undefined' ? window.location.search : ''),
  );

  const [inputs, setInputs] = useState<SimulatorInputs>(() => initialParsed.inputs);
  const [reactorTempC, setReactorTempCState] = useState<number>(() => initialParsed.reactorTempC);
  const [isEmergencyShutdown, setIsEmergencyShutdown] = useState<boolean>(
    () => initialParsed.isEmergencyShutdown,
  );
  const [isFlowRunning, setIsFlowRunning] = useState<boolean>(() =>
    initialParsed.isEmergencyShutdown ? false : !prefersReducedMotionInitial(),
  );
  const hasInitialUrlParamsRef = useRef<boolean>(initialParsed.hasAnyBoschParam);

  const output = useMemo(() => simulatePlant(inputs), [inputs]);

  const operatingScenario = useMemo(
    () =>
      deriveOperatingScenarioFromState({
        reactorTempC,
        isEmergencyShutdown,
      }),
    [reactorTempC, isEmergencyShutdown],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || activeRoute !== 'bosch') return;

    const snapshot: BoschUrlStateSnapshot = {
      inputs,
      reactorTempC,
      operatingScenario,
      isEmergencyShutdown,
      isFlowRunning,
    };

    const currentSearch = window.location.search;
    const isDefault = isDefaultBoschUrlState(snapshot);

    if (isDefault && !hasInitialUrlParamsRef.current) {
      const currentParams = new URLSearchParams(currentSearch);
      const hasAnyBosch = BOSCH_URL_PARAM_KEYS.some((key) => currentParams.has(key));
      if (!hasAnyBosch) return;

      const cleanedSearch = stripBoschUrlParams(currentSearch);
      const nextUrl = `${window.location.pathname}${cleanedSearch}`;
      const currentUrl = `${window.location.pathname}${currentSearch}`;
      if (currentUrl !== nextUrl) {
        window.history.replaceState({}, '', nextUrl);
      }
      return;
    }

    const nextSearch = mergeBoschUrlSearch(currentSearch, snapshot, {
      includeDefaults: hasInitialUrlParamsRef.current,
    });
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    const currentUrl = `${window.location.pathname}${currentSearch}`;
    if (currentUrl !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, [activeRoute, inputs, isEmergencyShutdown, isFlowRunning, operatingScenario, reactorTempC]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const resolved = resolveRouteFromLocation();
      if (resolved.route !== 'bosch') return;
      const parsed = parseBoschUrlParams(window.location.search);
      if (parsed.hasAnyBoschParam) {
        hasInitialUrlParamsRef.current = true;
        setInputs(parsed.inputs);
        setReactorTempCState(parsed.reactorTempC);
        setIsEmergencyShutdown(parsed.isEmergencyShutdown);
        setIsFlowRunning(parsed.isFlowRunning);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const applyIndustryPreset = useCallback((id: IndustryPresetId) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => {
      if (id === 'custom') {
        return { ...prev, presetId: 'custom' };
      }
      const preset = INDUSTRY_PRESETS[id];
      return {
        ...prev,
        presetId: id,
        annualCo2Tonnes: preset.defaultAnnualCo2Tonnes,
        captureTech: preset.recommendedCaptureTech,
        wasteHeatCoveragePct: preset.defaultWasteHeatCoveragePct,
      };
    });
  }, []);

  const applyGridPreset = useCallback((id: GridMixPresetId) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => {
      if (id === 'custom') {
        return { ...prev, gridPresetId: 'custom' };
      }
      const preset = GRID_MIX_PRESETS[id];
      return {
        ...prev,
        gridPresetId: id,
        gridIntensityGCo2PerKwh: preset.intensityGCo2PerKwh,
        electricityPriceEurPerMwh: preset.defaultPriceEurPerMwh,
      };
    });
  }, []);

  const setReactorMode = useCallback((mode: ReactorMode) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => ({
      ...prev,
      reactorMode: mode,
    }));
  }, []);

  const setReactorTempC = useCallback((tempC: number) => {
    hasInitialUrlParamsRef.current = false;
    setReactorTempCState(clampReactorTempC(tempC));
  }, []);

  const setFlowRunning = useCallback((running: boolean) => {
    setIsFlowRunning(running);
  }, []);

  const applyOperatingScenario = useCallback(
    (id: OperatingScenarioId) => {
      hasInitialUrlParamsRef.current = false;
      const transition = resolveOperatingScenarioTransition(id, {
        reactorTempC,
        reactorMode: inputs.reactorMode,
      });
      setReactorTempCState(transition.reactorTempC);
      if (transition.reactorMode !== inputs.reactorMode) {
        setInputs((prev) => ({
          ...prev,
          reactorMode: transition.reactorMode,
        }));
      }
      setIsEmergencyShutdown(transition.isEmergencyShutdown);
      setIsFlowRunning(transition.isFlowRunning);
    },
    [inputs.reactorMode, reactorTempC],
  );

  const resetFromShutdown = useCallback(() => {
    applyOperatingScenario('optimal');
  }, [applyOperatingScenario]);

  const updateInput = useCallback((patch: Partial<SimulatorInputs>) => {
    hasInitialUrlParamsRef.current = false;
    setInputs((prev) => {
      const next: SimulatorInputs = { ...prev, ...patch };
      if (
        (patch.annualCo2Tonnes !== undefined ||
          patch.captureTech !== undefined ||
          patch.wasteHeatCoveragePct !== undefined) &&
        patch.presetId === undefined
      ) {
        next.presetId = 'custom';
      }
      if (patch.gridIntensityGCo2PerKwh !== undefined && patch.gridPresetId === undefined) {
        next.gridPresetId = 'custom';
      }
      if (patch.carbonProductTier !== undefined && patch.carbonPriceEurPerTC === undefined) {
        next.carbonPriceEurPerTC =
          CARBON_PRODUCT_TIERS[patch.carbonProductTier].defaultPriceEurPerTC;
      }
      return next;
    });
  }, []);

  const resetToDefault = useCallback(() => {
    hasInitialUrlParamsRef.current = false;
    setInputs(DEFAULT_SIMULATOR_INPUTS);
    setReactorTempCState(DEFAULT_REACTOR_TEMP_C);
    setIsEmergencyShutdown(false);
    setIsFlowRunning(!prefersReducedMotionInitial());
  }, []);

  const value = useMemo<SimulationContextValue>(
    () => ({
      inputs,
      output,
      reactorMode: inputs.reactorMode,
      reactorTempC,
      operatingScenario,
      isEmergencyShutdown,
      isFlowRunning,
      applyIndustryPreset,
      applyGridPreset,
      setReactorMode,
      setReactorTempC,
      setFlowRunning,
      applyOperatingScenario,
      resetFromShutdown,
      updateInput,
      resetToDefault,
    }),
    [
      inputs,
      output,
      reactorTempC,
      operatingScenario,
      isEmergencyShutdown,
      isFlowRunning,
      applyIndustryPreset,
      applyGridPreset,
      setReactorMode,
      setReactorTempC,
      setFlowRunning,
      applyOperatingScenario,
      resetFromShutdown,
      updateInput,
      resetToDefault,
    ],
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used inside <SimulationProvider>');
  }
  return ctx;
}
