import { RotateCcw } from 'lucide-react';
import { GRID_MIX_PRESETS, INDUSTRY_PRESETS } from '../../domain/simulatorEngine';
import type { GridMixPresetId, IndustryPresetId } from '../../domain/types';
import {
  formatCurrencyEurPerMwh,
  formatGridIntensity,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatSpecificEnergyKwhKg,
} from '../../i18n/formatters';
import { useSimulation } from '../../state/SimulationContext';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';

const PRESET_IDS: readonly Exclude<IndustryPresetId, 'custom'>[] = [
  'cement',
  'steel',
  'biogas',
  'sme-chp',
];

const GRID_PRESET_IDS: readonly Exclude<GridMixPresetId, 'custom'>[] = [
  'wind-solar',
  'eu-mix',
  'de-grid',
  'coal-heavy',
];

export function SimulatorControls() {
  const { lang, t } = useWorkbench();
  const {
    inputs,
    reactorMode,
    applyIndustryPreset,
    applyGridPreset,
    setReactorMode,
    updateInput,
    resetToDefault,
  } = useSimulation();

  const simCopy = t.plantSimulator.simulator;
  const controlsCopy = simCopy.controls;

  return (
    <div className="simulator-controls">
      {/* Industry Site Presets */}
      <div className="panel">
        <div className="simulator-section-head">
          <h2 className="simulator-section-title">{simCopy.presetsTitle}</h2>
          <button type="button" className="btn" onClick={resetToDefault}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>{controlsCopy.resetLabel}</span>
          </button>
        </div>

        <div className="simulator-presets-grid">
          {PRESET_IDS.map((id) => {
            const presetMeta = INDUSTRY_PRESETS[id];
            const presetText = simCopy.presets[id];
            return (
              <button
                key={id}
                type="button"
                data-testid={`preset-${id}`}
                className="preset-card"
                aria-pressed={inputs.presetId === id}
                onClick={() => applyIndustryPreset(id)}
              >
                <span className="preset-card__name">
                  <ChemText text={presetText.shortName} />
                </span>
                <span className="preset-card__meta">
                  {formatMassTonnesYr(presetMeta.defaultAnnualCo2Tonnes, lang, 0)} ·{' '}
                  <ChemText text={presetText.flueCo2Pct} />
                </span>
                <span className="preset-card__impurities">
                  <ChemText text={presetText.typicalImpurities} />
                </span>
              </button>
            );
          })}
        </div>

        <p className="control-group__help" style={{ marginTop: '10px' }}>
          <ChemText text={simCopy.presets[inputs.presetId].note} />
        </p>
      </div>

      {/* Process & Energy Sliders */}
      <div className="panel">
        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-annual-co2" className="control-group__label">
              <ChemText text={controlsCopy.annualCo2Label} />
            </label>
            <span className="control-group__value">
              {formatMassTonnesYr(inputs.annualCo2Tonnes, lang, 0)}
            </span>
          </div>
          <input
            id="sim-annual-co2"
            data-testid="input-annual-co2"
            type="range"
            min={500}
            max={50000}
            step={100}
            value={inputs.annualCo2Tonnes}
            onChange={(e) => updateInput({ annualCo2Tonnes: Number(e.target.value) })}
          />
          <p className="control-group__help">
            <ChemText text={controlsCopy.annualCo2Help} />
          </p>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-electrolyzer-kwh" className="control-group__label">
              <ChemText text={controlsCopy.electrolyzerLabel} />
            </label>
            <span className="control-group__value">
              <ChemText text={`${formatSpecificEnergyKwhKg(inputs.electrolyzerKwhPerKgH2, lang, 1)} H₂`} />
            </span>
          </div>
          <input
            id="sim-electrolyzer-kwh"
            data-testid="input-electrolyzer-kwh"
            type="range"
            min={50}
            max={55}
            step={0.5}
            value={inputs.electrolyzerKwhPerKgH2}
            onChange={(e) => updateInput({ electrolyzerKwhPerKgH2: Number(e.target.value) })}
          />
          <p className="control-group__help">
            <ChemText text={controlsCopy.electrolyzerHelp} />
          </p>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <span className="control-group__label">
              <ChemText text={controlsCopy.captureTechLabel} />
            </span>
          </div>
          <div className="segmented-group" role="group" aria-label={controlsCopy.captureTechLabel}>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={inputs.captureTech === 'amine'}
              onClick={() => updateInput({ captureTech: 'amine' })}
            >
              <ChemText text={controlsCopy.captureAmineLabel} />
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={inputs.captureTech === 'psa-membrane'}
              onClick={() => updateInput({ captureTech: 'psa-membrane' })}
            >
              <ChemText text={controlsCopy.capturePsaLabel} />
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <span className="control-group__label">{controlsCopy.reactorModeLabel}</span>
          </div>
          <div className="segmented-group" role="group" aria-label={controlsCopy.reactorModeLabel}>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={reactorMode === 'single-stage'}
              onClick={() => setReactorMode('single-stage')}
            >
              {t.shell.common.singleStage}
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={reactorMode === 's-bosch'}
              onClick={() => setReactorMode('s-bosch')}
            >
              {t.shell.common.sBoschTwoStage}
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-waste-heat" className="control-group__label">
              {controlsCopy.wasteHeatLabel}
            </label>
            <span className="control-group__value">
              {formatPercent(inputs.wasteHeatCoveragePct, lang, 0)}
            </span>
          </div>
          <input
            id="sim-waste-heat"
            type="range"
            min={0}
            max={100}
            step={5}
            value={inputs.wasteHeatCoveragePct}
            disabled={inputs.captureTech !== 'amine'}
            onChange={(e) => updateInput({ wasteHeatCoveragePct: Number(e.target.value) })}
          />
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-water-recovery" className="control-group__label">
              <ChemText text={controlsCopy.waterRecoveryLabel} />
            </label>
            <span className="control-group__value">
              {formatPercent(inputs.waterRecoveryPct, lang, 0)}
            </span>
          </div>
          <input
            id="sim-water-recovery"
            type="range"
            min={80}
            max={100}
            step={1}
            value={inputs.waterRecoveryPct}
            onChange={(e) => updateInput({ waterRecoveryPct: Number(e.target.value) })}
          />
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-bulk-density" className="control-group__label">
              <ChemText text={controlsCopy.bulkDensityLabel} />
            </label>
            <span className="control-group__value">
              {formatNumber(inputs.bulkDensityKgM3, lang, 0)} kg/m³
            </span>
          </div>
          <input
            id="sim-bulk-density"
            type="range"
            min={300}
            max={600}
            step={25}
            value={inputs.bulkDensityKgM3}
            onChange={(e) => updateInput({ bulkDensityKgM3: Number(e.target.value) })}
          />
        </div>
      </div>

      {/* Electricity Price & Grid Carbon Intensity */}
      <div className="panel">
        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-elec-price" className="control-group__label">
              {controlsCopy.elecPriceLabel}
            </label>
            <span className="control-group__value">
              {formatCurrencyEurPerMwh(inputs.electricityPriceEurPerMwh, lang, 0)}
            </span>
          </div>
          <input
            id="sim-elec-price"
            data-testid="input-elec-price"
            type="range"
            min={10}
            max={200}
            step={5}
            value={inputs.electricityPriceEurPerMwh}
            onChange={(e) => updateInput({ electricityPriceEurPerMwh: Number(e.target.value) })}
          />
        </div>

        <div className="control-group">
          <span className="control-group__label">{controlsCopy.gridMixLabel}</span>
          <div className="grid-mix-buttons">
            {GRID_PRESET_IDS.map((gridId) => {
              const gridCopy = simCopy.gridPresets[gridId];
              const gridMeta = GRID_MIX_PRESETS[gridId];
              return (
                <button
                  key={gridId}
                  type="button"
                  className="grid-mix-btn"
                  aria-pressed={inputs.gridPresetId === gridId}
                  onClick={() => applyGridPreset(gridId)}
                >
                  <span className="grid-mix-btn__title">{gridCopy.name}</span>
                  <span className="grid-mix-btn__hint">
                    <ChemText text={gridCopy.factorHint} />
                  </span>
                  <span className="grid-mix-btn__hint">
                    {formatCurrencyEurPerMwh(gridMeta.defaultPriceEurPerMwh, lang, 0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="sim-grid-intensity" className="control-group__label">
              <ChemText text={controlsCopy.gridIntensityLabel} />
            </label>
            <span className="control-group__value">
              <ChemText text={formatGridIntensity(inputs.gridIntensityGCo2PerKwh, lang, 1)} />
            </span>
          </div>
          <input
            id="sim-grid-intensity"
            data-testid="input-grid-intensity"
            type="range"
            min={0}
            max={850}
            step={0.5}
            value={inputs.gridIntensityGCo2PerKwh}
            onChange={(e) => updateInput({ gridIntensityGCo2PerKwh: Number(e.target.value) })}
          />
        </div>
      </div>
    </div>
  );
}
