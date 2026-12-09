import { RotateCcw } from 'lucide-react';
import type { RefObject } from 'react';
import type { Language, ValveState } from '../../domain/types';
import {
  formatEnergyMwhYr,
  formatInteger,
  formatMassFlowKgH,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatPowerMw,
  formatTemperatureC,
} from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import type {
  LindeOperatingScenarioId,
  LindeProcessMode,
  LindeSimulationOutput,
} from '../../utils/lindePhysics';
import { ChemText } from '../common/ChemText';
import { FloatingHudPanel } from '../shared/FloatingHudPanel';
import {
  LINDE_VALVES_3D,
  type LindeValve3DId,
  type LindeValveRuntimeStatus,
} from './linde3dLayout';

export interface Linde3DRegimeHudProps {
  containerRef: RefObject<HTMLDivElement | null>;
  mode: LindeProcessMode;
  highPressureBar: number;
  precoolTempC: number;
  output: LindeSimulationOutput;
  operatingScenario: LindeOperatingScenarioId;
  onResetFromShutdown: () => void;
  valveStates: Readonly<Record<LindeValve3DId, LindeValveRuntimeStatus>>;
  selectedValveId: LindeValve3DId | null;
  onSelectValve: (id: LindeValve3DId) => void;
  lang: Language;
  t: TranslationDictionary;
}

export interface Linde3DBalanceHudProps {
  mode: LindeProcessMode;
  highPressureBar: number;
  precoolTempC: number;
  output: LindeSimulationOutput;
  lang: Language;
  t: TranslationDictionary;
}

function getScenarioBadgeTone(scenario: LindeOperatingScenarioId): string {
  if (scenario === 'optimal') return 'badge--hydrogen';
  if (scenario === 'low-pressure') return 'badge--thermal';
  return 'badge--danger';
}

function getScenarioDotClass(scenario: LindeOperatingScenarioId): string {
  if (scenario === 'optimal') return 'is-bosch';
  if (scenario === 'low-pressure') return 'is-sabatier';
  return 'is-shutdown';
}

function getValveStateClass(state: ValveState): string {
  if (state === 'open') return 'is-open';
  if (state === 'throttled') return 'is-throttled';
  return 'is-closed';
}

export function Linde3DRegimeHud({
  containerRef,
  mode,
  highPressureBar,
  precoolTempC,
  output,
  operatingScenario,
  onResetFromShutdown,
  valveStates,
  selectedValveId,
  onSelectValve,
  lang,
  t,
}: Linde3DRegimeHudProps) {
  const hudCopy = t.linde.plant3d.hud;
  const scenarioCopy = t.linde.plant3d.scenarios;
  const kpiCopy = t.linde.kpi;
  const isBlowdown = operatingScenario === 'blowdown';

  let openCount = 0;
  let throttledCount = 0;
  let closedCount = 0;
  for (const v of LINDE_VALVES_3D) {
    const st = valveStates[v.id].state;
    if (st === 'open') openCount += 1;
    else if (st === 'throttled') throttledCount += 1;
    else closedCount += 1;
  }

  const statusLabel =
    operatingScenario === 'blowdown'
      ? kpiCopy.statusBlowdown
      : operatingScenario === 'molsieb-icing'
        ? kpiCopy.statusIcing
        : operatingScenario === 'low-pressure'
          ? kpiCopy.statusLowPressure
          : kpiCopy.statusOptimal;

  const productShort =
    mode === 'double-linde'
      ? `LOX ${formatInteger(output.annual.loxTonnesYr, lang)} · LIN ${formatInteger(output.annual.linTonnesYr, lang)} t/a`
      : `${kpiCopy.liquidAirSubLabel} ${formatInteger(output.annual.liquidAirTonnesYr, lang)} t/a`;

  return (
    <FloatingHudPanel
      containerRef={containerRef}
      className="plant3d-regime-hud"
      title={hudCopy.panelTitle}
      statusDotClassName={getScenarioDotClass(operatingScenario)}
      isAlert={isBlowdown || operatingScenario === 'molsieb-icing'}
      testIds={{
        panel: 'linde3d-regime-hud',
        dragHandle: 'linde3d-hud-drag-handle',
        minimize: 'linde3d-hud-minimize',
        close: 'linde3d-hud-close',
        reopen: 'linde3d-hud-reopen',
      }}
      labels={{
        dragHandleLabel: hudCopy.dragHandleLabel,
        minimizeLabel: hudCopy.minimizeLabel,
        expandLabel: hudCopy.expandLabel,
        closeLabel: hudCopy.closeLabel,
        reopenLabel: hudCopy.reopenLabel,
      }}
      minimizedSummary={
        isBlowdown ? (
          <>
            <span>{scenarioCopy.blowdownMiniLabel}</span>
            <span>·</span>
            <span>
              {openCount}/{LINDE_VALVES_3D.length} {hudCopy.openShort}
            </span>
          </>
        ) : (
          <>
            <span>{formatInteger(highPressureBar, lang)} bar</span>
            <span>·</span>
            <span>{formatTemperatureC(precoolTempC, lang, 0)}</span>
            <span>·</span>
            <span>{formatPercent(output.thermodynamics.liquidYieldPct, lang, 1)}</span>
          </>
        )
      }
      reopenContent={
        isBlowdown ? (
          <>
            <span>{hudCopy.reopenLabel}</span>
            <span className="mono">{scenarioCopy.blowdownMiniLabel}</span>
          </>
        ) : (
          <>
            <span>{hudCopy.reopenLabel}</span>
            <span className="mono tabular-nums">{formatInteger(highPressureBar, lang)} bar</span>
          </>
        )
      }
    >
      <div className="plant3d-hud-row">
        <span className="plant3d-hud-temp mono tabular-nums">
          {formatInteger(highPressureBar, lang)} bar · {formatTemperatureC(precoolTempC, lang, 0)}
        </span>
        <span
          className={`badge ${getScenarioBadgeTone(operatingScenario)}`}
          data-testid="linde3d-regime-badge"
        >
          <ChemText text={isBlowdown ? scenarioCopy.blowdownBadge : statusLabel} />
        </span>
      </div>

      <div className="plant3d-hud-row" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
        <span className="mono tabular-nums">
          y_L = {formatPercent(output.thermodynamics.liquidYieldPct, lang, 1)}
        </span>
        <span className="mono tabular-nums">
          <ChemText text={productShort} />
        </span>
      </div>

      {isBlowdown ? (
        <div
          className="plant3d-hud-shutdown-alert"
          data-testid="linde3d-shutdown-alert"
          role="alert"
        >
          <p className="plant3d-hud-shutdown-text">
            <ChemText text={scenarioCopy.items.blowdown.hudWarning} />
          </p>
          <button
            type="button"
            className="btn plant3d-hud-reset-btn"
            data-testid="linde3d-shutdown-reset"
            onClick={onResetFromShutdown}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{scenarioCopy.resetToOptimalLabel}</span>
          </button>
        </div>
      ) : (
        operatingScenario !== 'optimal' && (
          <p
            className="plant3d-hud-warning"
            data-testid="linde3d-scenario-warning"
            role="status"
          >
            <ChemText text={scenarioCopy.items[operatingScenario].hudWarning} />
          </p>
        )
      )}

      <div className="plant3d-valve-strip" data-testid="linde3d-valve-status">
        <span className="plant3d-valve-summary mono tabular-nums">
          {hudCopy.valvesLabel}: {openCount} {hudCopy.openShort} · {throttledCount}{' '}
          {hudCopy.throttledShort} · {closedCount} {hudCopy.closedShort}
        </span>
        <div className="plant3d-valve-chips">
          {LINDE_VALVES_3D.map((v) => {
            const runtime = valveStates[v.id];
            const isSelected = selectedValveId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                data-testid={`linde3d-valve-chip-${v.id}`}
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

export function Linde3DBalanceHud({
  mode,
  highPressureBar,
  precoolTempC,
  output,
  lang,
  t,
}: Linde3DBalanceHudProps) {
  const hudCopy = t.linde.plant3d.hud;

  return (
    <div className="plant3d-balance-hud" data-testid="linde3d-balance-hud">
      <div className="plant3d-hud-metric" data-testid="linde3d-hud-air">
        <span className="plant3d-hud-metric__label">{hudCopy.airLabel}</span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatMassTonnesYr(output.annual.airFeedTonnesYr, lang, 0)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatMassFlowKgH(output.annual.airFeedKgPerHr, lang, 0)}
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="linde3d-hud-jt">
        <span className="plant3d-hud-metric__label">{hudCopy.jtLabel}</span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatInteger(highPressureBar, lang)} bar
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          ΔT {formatNumber(output.thermodynamics.jtDeltaTK, lang, 1)} K ·{' '}
          {formatTemperatureC(precoolTempC, lang, 0)}
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="linde3d-hud-yield">
        <span className="plant3d-hud-metric__label">{hudCopy.yieldLabel}</span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatPercent(output.thermodynamics.liquidYieldPct, lang, 1)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          μ_JT {formatNumber(output.thermodynamics.jtCoeffKPerBar, lang, 2)} K/bar
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="linde3d-hud-products">
        <span className="plant3d-hud-metric__label">
          <ChemText text={hudCopy.productsLabel} />
        </span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {mode === 'double-linde'
            ? `${formatInteger(output.annual.loxTonnesYr, lang)} / ${formatInteger(output.annual.linTonnesYr, lang)} t/a`
            : formatMassTonnesYr(output.annual.liquidAirTonnesYr, lang, 0)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {mode === 'double-linde'
            ? `Ar ${formatMassTonnesYr(output.annual.arTonnesYr, lang, 0)}`
            : t.linde.kpi.liquidAirSubLabel}
        </span>
      </div>

      <div className="plant3d-hud-metric" data-testid="linde3d-hud-power">
        <span className="plant3d-hud-metric__label">{hudCopy.powerLabel}</span>
        <span className="plant3d-hud-metric__val mono tabular-nums">
          {formatEnergyMwhYr(output.energy.totalElecMwhYr, lang, 0)}
        </span>
        <span className="plant3d-hud-metric__sub mono tabular-nums">
          {formatPowerMw(output.energy.avgElecPowerMw, lang, 2)} ·{' '}
          {formatNumber(output.energy.specificEnergyKwhPerKgProduct, lang, 2)} kWh/kg
        </span>
      </div>
    </div>
  );
}
