import { RotateCcw } from 'lucide-react';
import { useLindePlant } from '../../context/LindePlantContext';
import {
  formatInteger,
  formatMassFlowKgH,
  formatMassTonnesYr,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import {
  LINDE_AIR_MAX,
  LINDE_AIR_MIN,
  LINDE_INDUSTRY_PRESETS,
  LINDE_PRECOOL_MAX,
  LINDE_PRECOOL_MIN,
  LINDE_PRESSURE_MAX,
  LINDE_PRESSURE_MIN,
  type LindeIndustryPresetId,
  type LindeOperatingScenarioId,
} from '../../utils/lindePhysics';
import { ChemText } from '../common/ChemText';

const LINDE_PRESET_IDS: readonly Exclude<LindeIndustryPresetId, 'custom'>[] = [
  'steel-oxyfuel',
  'hospital-o2',
  'chemical-n2',
  'semiconductor-n2',
];

const LINDE_SCENARIO_IDS: readonly LindeOperatingScenarioId[] = [
  'optimal',
  'low-pressure',
  'molsieb-icing',
  'blowdown',
];

export function LindeSimulatorControls() {
  const { lang, t } = useWorkbench();
  const {
    inputs,
    output,
    operatingScenario,
    applyIndustryPreset,
    setProcessMode,
    setAnnualAirTonnes,
    setHighPressureBar,
    setPrecoolTempC,
    applyOperatingScenario,
    resetToDefault,
  } = useLindePlant();

  const simCopy = t.linde.simulator;
  const ctrlCopy = simCopy.controls;

  return (
    <div className="simulator-controls">
      {/* Industry Site Presets */}
      <div className="panel">
        <div className="simulator-section-head">
          <h2 className="simulator-section-title">{simCopy.presetsTitle}</h2>
          <button
            type="button"
            className="btn"
            data-testid="linde-sim-reset"
            onClick={resetToDefault}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{ctrlCopy.resetLabel}</span>
          </button>
        </div>

        <div className="simulator-presets-grid">
          {LINDE_PRESET_IDS.map((id) => {
            const presetMeta = LINDE_INDUSTRY_PRESETS[id];
            const presetText = simCopy.presets[id];
            return (
              <button
                key={id}
                type="button"
                data-testid={`linde-preset-${id}`}
                className="preset-card"
                aria-pressed={inputs.presetId === id}
                onClick={() => applyIndustryPreset(id)}
              >
                <span className="preset-card__name">
                  <ChemText text={presetText.shortName} />
                </span>
                <span className="preset-card__meta">
                  {formatMassTonnesYr(presetMeta.defaultAnnualAirTonnes, lang, 0)} ·{' '}
                  {presetMeta.defaultHighPressureBar} bar
                </span>
                <span className="preset-card__impurities">
                  <ChemText text={presetText.purityNote} />
                </span>
              </button>
            );
          })}
        </div>

        <p className="control-group__help" style={{ marginTop: '10px' }}>
          <ChemText text={simCopy.presets[inputs.presetId].note} />
        </p>
      </div>

      {/* Process Parameters */}
      <div className="panel">
        <div className="control-group">
          <div className="control-group__head">
            <span className="control-group__label">{ctrlCopy.modeLabel}</span>
          </div>
          <div className="segmented-group" role="group" aria-label={ctrlCopy.modeLabel}>
            <button
              type="button"
              data-testid="linde-sim-mode-simple"
              className="segmented-btn"
              aria-pressed={inputs.mode === 'simple-linde'}
              onClick={() => setProcessMode('simple-linde')}
            >
              <ChemText text={t.linde.header.simpleShort} />
            </button>
            <button
              type="button"
              data-testid="linde-sim-mode-double"
              className="segmented-btn"
              aria-pressed={inputs.mode === 'double-linde'}
              onClick={() => setProcessMode('double-linde')}
            >
              <ChemText text={t.linde.header.doubleShort} />
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="linde-sim-air" className="control-group__label">
              <ChemText text={ctrlCopy.annualAirLabel} />
            </label>
            <span className="control-group__value">
              {formatMassTonnesYr(inputs.annualAirTonnes, lang, 0)} (
              {formatMassFlowKgH(output.annual.airFeedKgPerHr, lang, 0)})
            </span>
          </div>
          <input
            id="linde-sim-air"
            data-testid="linde-input-air"
            type="range"
            min={LINDE_AIR_MIN}
            max={LINDE_AIR_MAX}
            step={2000}
            value={inputs.annualAirTonnes}
            onChange={(e) => setAnnualAirTonnes(Number(e.target.value))}
          />
          <p className="control-group__help">
            <ChemText text={ctrlCopy.annualAirHelp} />
          </p>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="linde-sim-pressure" className="control-group__label">
              <ChemText text={ctrlCopy.highPressureLabel} />
            </label>
            <span className="control-group__value">
              {formatInteger(inputs.highPressureBar, lang)} bar
            </span>
          </div>
          <input
            id="linde-sim-pressure"
            data-testid="linde-input-pressure"
            type="range"
            min={LINDE_PRESSURE_MIN}
            max={LINDE_PRESSURE_MAX}
            step={5}
            value={inputs.highPressureBar}
            onChange={(e) => setHighPressureBar(Number(e.target.value))}
          />
          <p className="control-group__help">
            <ChemText text={ctrlCopy.highPressureHelp} />
          </p>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <label htmlFor="linde-sim-precool" className="control-group__label">
              <ChemText text={ctrlCopy.precoolTempLabel} />
            </label>
            <span className="control-group__value">
              {formatTemperatureC(inputs.precoolTempC, lang, 0)}
            </span>
          </div>
          <input
            id="linde-sim-precool"
            data-testid="linde-input-precool"
            type="range"
            min={LINDE_PRECOOL_MIN}
            max={LINDE_PRECOOL_MAX}
            step={1}
            value={inputs.precoolTempC}
            onChange={(e) => setPrecoolTempC(Number(e.target.value))}
          />
          <p className="control-group__help">
            <ChemText text={ctrlCopy.precoolTempHelp} />
          </p>
        </div>

        <div className="control-group">
          <div className="control-group__head">
            <span className="control-group__label">{ctrlCopy.scenariosLabel}</span>
          </div>
          <div className="grid-mix-buttons">
            {LINDE_SCENARIO_IDS.map((scId) => {
              const scCopy = t.linde.scenarios[scId];
              return (
                <button
                  key={scId}
                  type="button"
                  data-testid={`linde-sim-scenario-${scId}`}
                  className="grid-mix-btn"
                  aria-pressed={operatingScenario === scId}
                  onClick={() => applyOperatingScenario(scId)}
                >
                  <span className="grid-mix-btn__title">
                    <ChemText text={scCopy.shortLabel} />
                  </span>
                  <span className="grid-mix-btn__hint">
                    <ChemText text={scCopy.description} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
