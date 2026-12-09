import { RotateCcw } from 'lucide-react';
import type { RefObject } from 'react';
import type { OperatingScenarioId } from '../../domain/operatingScenarios';
import type {
  Language,
  SimulationOutput,
  ThermoRegimeId,
  Valve3DId,
  ValveState,
} from '../../domain/types';
import {
  formatEnergyMwhYr,
  formatMassKg,
  formatMassTonnesYr,
  formatPowerMw,
  formatTemperatureC,
} from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';
import { FloatingHudPanel } from '../shared/FloatingHudPanel';
import type { Valve3DSpec, ValveRuntimeStatus } from './plant3dLayout';

export interface Plant3DRedirectHudProps {
  containerRef: RefObject<HTMLDivElement | null>;
  reactorTempC: number;
  regime: ThermoRegimeId;
  operatingScenario: OperatingScenarioId;
  isEmergencyShutdown: boolean;
  onResetFromShutdown: () => void;
  valves: readonly Valve3DSpec[];
  valveStates: Readonly<Record<Valve3DId, ValveRuntimeStatus>>;
  selectedValveId: Valve3DId | null;
  onSelectValve: (id: Valve3DId) => void;
  lang: Language;
  t: TranslationDictionary;
}

export interface Plant3DBalanceHudProps {
  output: SimulationOutput;
  lang: Language;
  t: TranslationDictionary;
}

function getRegimeBadgeTone(regime: ThermoRegimeId): string {
  if (regime === 'bosch-window') return 'badge--hydrogen';
  if (regime === 'sabatier-kinetic-limit') return 'badge--thermal';
  return 'badge--syngas';
}

function getRegimeStatusClass(regime: ThermoRegimeId): string {
  if (regime === 'bosch-window') return 'is-bosch';
  if (regime === 'sabatier-kinetic-limit') return 'is-sabatier';
  return 'is-rwgs';
}

function getValveStateClass(state: ValveState): string {
  if (state === 'open') return 'is-open';
  if (state === 'throttled') return 'is-throttled';
  return 'is-closed';
}

export function Plant3DRegimeHud({
  containerRef,
  reactorTempC,
  regime,
  operatingScenario,
  isEmergencyShutdown,
  onResetFromShutdown,
  valves,
  valveStates,
  selectedValveId,
  onSelectValve,
  lang,
  t,
}: Plant3DRedirectHudProps) {
  const regimeCopy = t.thermoMatrixBriefing.thermo.regimes[regime];
  const scenarioCopy = t.plant3d.scenarios;
  const hudCopy = t.plant3d.hud;

  let openCount = 0;
  let throttledCount = 0;
  let closedCount = 0;
  for (const v of valves) {
    const st = valveStates[v.id].state;
    if (st === 'open') openCount += 1;
    else if (st === 'throttled') throttledCount += 1;
    else closedCount += 1;
  }

  return (
    <FloatingHudPanel
      containerRef={containerRef}
      className="plant3d-regime-hud"
      title={hudCopy.panelTitle}
      statusDotClassName={
        isEmergencyShutdown ? 'is-shutdown' : getRegimeStatusClass(regime)
      }
      isAlert={isEmergencyShutdown}
      labels={{
        dragHandleLabel: hudCopy.dragHandleLabel,
        minimizeLabel: hudCopy.minimizeLabel,
        expandLabel: hudCopy.expandLabel,
        closeLabel: hudCopy.closeLabel,
        reopenLabel: hudCopy.reopenLabel,
      }}
      minimizedSummary={
        isEmergencyShutdown ? (
          <>
            <span>{scenarioCopy.shutdownMiniLabel}</span>
            <span>·</span>
            <span>
              {openCount}/{valves.length} {hudCopy.openShort}
            </span>
          </>
        ) : (
          <>
            <span>{formatTemperatureC(reactorTempC, lang, 0)}</span>
            <span>·</span>
            <span>
              {openCount}/{valves.length} {hudCopy.openShort}
            </span>
          </>
        )
      }
      reopenContent={
        isEmergencyShutdown ? (
          <>
            <span>{hudCopy.reopenLabel}</span>
            <span className="mono">{scenarioCopy.shutdownMiniLabel}</span>
          </>
        ) : (
          <>
            <span>{hudCopy.reopenLabel}</span>
            <span className="mono tabular-nums">{formatTemperatureC(reactorTempC, lang, 0)}</span>
          </>
        )
      }
    >
      <div className="plant3d-hud-row">
        <span className="plant3d-hud-temp mono tabular-nums">
          {formatTemperatureC(reactorTempC, lang, 0)}
        </span>
        <span
          className={`badge ${isEmergencyShutdown ? 'badge--danger' : getRegimeBadgeTone(regime)}`}
          data-testid="plant3d-regime-badge"
        >
          <ChemText text={isEmergencyShutdown ? scenarioCopy.shutdownBadge : regimeCopy.badge} />
        </span>
      </div>

      {isEmergencyShutdown ? (
        <div
          className="plant3d-hud-shutdown-alert"
          data-testid="plant3d-shutdown-alert"
          role="alert"
        >
          <p className="plant3d-hud-shutdown-text">
            <ChemText text={scenarioCopy.items['emergency-shutdown'].hudWarning} />
          </p>
          <button
            type="button"
            className="btn plant3d-hud-reset-btn"
            data-testid="plant3d-shutdown-reset"
            onClick={onResetFromShutdown}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{scenarioCopy.resetToOptimalLabel}</span>
          </button>
        </div>
      ) : (
        (operatingScenario === 'cold-sabatier' || operatingScenario === 'hot-rwgs') && (
          <p
            className="plant3d-hud-warning"
            data-testid="plant3d-scenario-warning"
            role="status"
          >
            <ChemText text={scenarioCopy.items[operatingScenario].hudWarning} />
          </p>
        )
      )}

      <div className="plant3d-valve-strip" data-testid="plant3d-valve-status">
        <span className="plant3d-valve-summary mono tabular-nums">
          {hudCopy.valvesLabel}: {openCount} {hudCopy.openShort} · {throttledCount}{' '}
          {hudCopy.throttledShort} · {closedCount} {hudCopy.closedShort}
        </span>
        <div className="plant3d-valve-chips">
          {valves.map((v) => {
            const runtime = valveStates[v.id];
            const isSelected = selectedValveId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                data-testid={`plant3d-valve-chip-${v.id}`}
                className={`plant3d-valve-chip ${getValveStateClass(runtime.state)}`}
                aria-pressed={isSelected}
                onClick={() => onSelectValve(v.id)}
              >
                <span className="plant3d-valve-dot" aria-hidden="true" />
                <span className="mono">{v.tag}</span>
              </button>
            );
          })}
        </div>
      </div>
    </FloatingHudPanel>
  );
}

export function Plant3DBalanceHud({ output, lang, t }: Plant3DBalanceHudProps) {
  const hudCopy = t.plant3d.hud;

  return (
    <div className="plant3d-balance-hud" data-testid="plant3d-balance-hud">
      <div className="plant3d-hud-metric" data-testid="plant3d-hud-co2">
        <span className="plant3d-hud-metric__label">
          <ChemText text={hudCopy.co2Label} />
        </span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatMassTonnesYr(output.annual.co2InputTonnes, lang, 0)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatMassKg(output.perTonneCo2Kg.co2In, lang, 0)} / t <ChemText text="CO₂" />
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="plant3d-hud-h2">
        <span className="plant3d-hud-metric__label">
          <ChemText text={hudCopy.h2Label} />
        </span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatMassTonnesYr(output.annual.h2InputTonnes, lang, 1)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatMassKg(output.perTonneCo2Kg.h2In, lang, 1)} / t <ChemText text="CO₂" />
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="plant3d-hud-carbon">
        <span className="plant3d-hud-metric__label">
          <ChemText text={hudCopy.carbonLabel} />
        </span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatMassTonnesYr(output.annual.carbonOutputTonnes, lang, 1)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatMassKg(output.perTonneCo2Kg.cOut, lang, 1)} / t <ChemText text="CO₂" />
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="plant3d-hud-h2o">
        <span className="plant3d-hud-metric__label">
          <ChemText text={hudCopy.h2oLabel} />
        </span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatMassTonnesYr(output.annual.h2oLoopTonnes, lang, 1)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatMassKg(output.perTonneCo2Kg.h2oOut, lang, 1)} / t <ChemText text="CO₂" />
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="plant3d-hud-power">
        <span className="plant3d-hud-metric__label">{hudCopy.powerLabel}</span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatEnergyMwhYr(output.energy.totalElecMwhYr, lang, 0)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatPowerMw(output.energy.electrolyzerMw, lang, 2)} PEM
        </span>
      </div>
    </div>
  );
}
