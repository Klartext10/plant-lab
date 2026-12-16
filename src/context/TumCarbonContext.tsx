import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { TumCarbonStageId } from '../domain/tumCarbonModel';
import {
  DEFAULT_TUM_CARBON_INPUTS,
  TUM_CARBON_GRID_PRESETS,
  TUM_CARBON_PRESETS,
  clampTumCarbonInputs,
  simulateTumCarbonProcess,
  type TumCarbonGridPresetId,
  type TumCarbonPresetId,
  type TumCarbonSimulationOutput,
  type TumCarbonSimulatorInputs,
  type TumCarbonStreamId,
} from '../domain/tumCarbonPhysics';

function prefersReducedMotionInitial(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface TumCarbonContextValue {
  inputs: TumCarbonSimulatorInputs;
  output: TumCarbonSimulationOutput;
  selectedStageId: TumCarbonStageId;
  highlightedStreamId: TumCarbonStreamId | null;
  isFlowRunning: boolean;
  applyPreset: (id: Exclude<TumCarbonPresetId, 'custom'>) => void;
  applyGridPreset: (id: Exclude<TumCarbonGridPresetId, 'custom'>) => void;
  updateInput: (patch: Partial<TumCarbonSimulatorInputs>) => void;
  resetToDefault: () => void;
  setSelectedStageId: (id: TumCarbonStageId) => void;
  toggleStreamHighlight: (id: TumCarbonStreamId | null) => void;
  setFlowRunning: (running: boolean) => void;
}

const TumCarbonContext = createContext<TumCarbonContextValue | null>(null);

export function TumCarbonProvider({ children }: { children: ReactNode }) {
  const [inputs, setInputs] = useState<TumCarbonSimulatorInputs>(() => ({
    ...DEFAULT_TUM_CARBON_INPUTS,
  }));
  const [selectedStageId, setSelectedStageId] = useState<TumCarbonStageId>('dac-intake');
  const [highlightedStreamId, setHighlightedStreamId] = useState<TumCarbonStreamId | null>(null);
  const [isFlowRunning, setFlowRunning] = useState<boolean>(() => !prefersReducedMotionInitial());

  const output = useMemo(() => simulateTumCarbonProcess(inputs), [inputs]);

  const applyPreset = useCallback((id: Exclude<TumCarbonPresetId, 'custom'>) => {
    const preset = TUM_CARBON_PRESETS.find((item) => item.id === id);
    if (!preset) return;
    setInputs((prev) =>
      clampTumCarbonInputs({
        ...prev,
        ...preset.inputs,
        presetId: id,
      }),
    );
  }, []);

  const applyGridPreset = useCallback((id: Exclude<TumCarbonGridPresetId, 'custom'>) => {
    const grid = TUM_CARBON_GRID_PRESETS.find((item) => item.id === id);
    if (!grid) return;
    setInputs((prev) =>
      clampTumCarbonInputs({
        ...prev,
        gridPresetId: id,
        gridIntensityGCo2PerKwh: grid.intensityGCo2PerKwh,
      }),
    );
  }, []);

  const updateInput = useCallback((patch: Partial<TumCarbonSimulatorInputs>) => {
    setInputs((prev) => {
      const hasCustomProcessEdit = Object.keys(patch).some(
        (key) => key !== 'presetId' && key !== 'gridPresetId' && key !== 'gridIntensityGCo2PerKwh',
      );
      const nextGridPreset =
        patch.gridIntensityGCo2PerKwh !== undefined && patch.gridPresetId === undefined
          ? 'custom'
          : (patch.gridPresetId ?? prev.gridPresetId);

      return clampTumCarbonInputs({
        ...prev,
        ...patch,
        presetId: patch.presetId ?? (hasCustomProcessEdit ? 'custom' : prev.presetId),
        gridPresetId: nextGridPreset,
      });
    });
  }, []);

  const resetToDefault = useCallback(() => {
    setInputs({ ...DEFAULT_TUM_CARBON_INPUTS });
  }, []);

  const toggleStreamHighlight = useCallback((id: TumCarbonStreamId | null) => {
    if (id === null) {
      setHighlightedStreamId(null);
      return;
    }
    setHighlightedStreamId((prev) => (prev === id ? null : id));
  }, []);

  const value = useMemo<TumCarbonContextValue>(
    () => ({
      inputs,
      output,
      selectedStageId,
      highlightedStreamId,
      isFlowRunning,
      applyPreset,
      applyGridPreset,
      updateInput,
      resetToDefault,
      setSelectedStageId,
      toggleStreamHighlight,
      setFlowRunning,
    }),
    [
      inputs,
      output,
      selectedStageId,
      highlightedStreamId,
      isFlowRunning,
      applyPreset,
      applyGridPreset,
      updateInput,
      resetToDefault,
      toggleStreamHighlight,
    ],
  );

  return <TumCarbonContext.Provider value={value}>{children}</TumCarbonContext.Provider>;
}

export function useTumCarbon(): TumCarbonContextValue {
  const ctx = useContext(TumCarbonContext);
  if (!ctx) {
    throw new Error('useTumCarbon must be used inside <TumCarbonProvider>');
  }
  return ctx;
}
