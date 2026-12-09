import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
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

export interface SimulationContextValue {
  inputs: SimulatorInputs;
  output: SimulationOutput;
  reactorMode: ReactorMode;
  applyIndustryPreset: (id: IndustryPresetId) => void;
  applyGridPreset: (id: GridMixPresetId) => void;
  setReactorMode: (mode: ReactorMode) => void;
  updateInput: (patch: Partial<SimulatorInputs>) => void;
  resetToDefault: () => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [inputs, setInputs] = useState<SimulatorInputs>(DEFAULT_SIMULATOR_INPUTS);

  const output = useMemo(() => simulatePlant(inputs), [inputs]);

  const applyIndustryPreset = useCallback((id: IndustryPresetId) => {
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
    setInputs((prev) => ({
      ...prev,
      reactorMode: mode,
    }));
  }, []);

  const updateInput = useCallback((patch: Partial<SimulatorInputs>) => {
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
    setInputs(DEFAULT_SIMULATOR_INPUTS);
  }, []);

  const value = useMemo<SimulationContextValue>(
    () => ({
      inputs,
      output,
      reactorMode: inputs.reactorMode,
      applyIndustryPreset,
      applyGridPreset,
      setReactorMode,
      updateInput,
      resetToDefault,
    }),
    [
      inputs,
      output,
      applyIndustryPreset,
      applyGridPreset,
      setReactorMode,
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
