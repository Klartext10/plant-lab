import {
  Activity,
  GripHorizontal,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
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
import {
  DEFAULT_HUD_POSITION,
  clampHudPosition,
  type HudPosition,
  type Valve3DSpec,
  type ValveRuntimeStatus,
} from './plant3dLayout';

export interface Plant3DRedirectHudProps {
  containerRef: RefObject<HTMLDivElement | null>;
  reactorTempC: number;
  regime: ThermoRegimeId;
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
  valves,
  valveStates,
  selectedValveId,
  onSelectValve,
  lang,
  t,
}: Plant3DRedirectHudProps) {
  const regimeCopy = t.thermoMatrixBriefing.thermo.regimes[regime];
  const hudCopy = t.plant3d.hud;

  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<HudPosition>(DEFAULT_HUD_POSITION);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  let openCount = 0;
  let throttledCount = 0;
  let closedCount = 0;
  for (const v of valves) {
    const st = valveStates[v.id].state;
    if (st === 'open') openCount += 1;
    else if (st === 'throttled') throttledCount += 1;
    else closedCount += 1;
  }

  const clampCurrentPosition = useCallback(
    (candidate: HudPosition): HudPosition => {
      const containerRect = containerRef.current?.getBoundingClientRect();
      const panelRect = panelRef.current?.getBoundingClientRect();
      return clampHudPosition(candidate, {
        containerWidth: containerRect?.width ?? 0,
        containerHeight: containerRect?.height ?? 0,
        panelWidth: panelRect?.width ?? 0,
        panelHeight: panelRect?.height ?? 0,
        padding: 8,
      });
    },
    [containerRef],
  );

  const reclampWithinBounds = useCallback(() => {
    setPosition((prev) => {
      const next = clampCurrentPosition(prev);
      if (next.x === prev.x && next.y === prev.y) return prev;
      return next;
    });
  }, [clampCurrentPosition]);

  useEffect(() => {
    if (!isOpen) return;
    const rafId =
      typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame(() => reclampWithinBounds())
        : null;

    const handleResize = () => reclampWithinBounds();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => reclampWithinBounds());
      if (containerRef.current) observer.observe(containerRef.current);
      if (panelRef.current) observer.observe(panelRef.current);
    }

    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [isOpen, isMinimized, containerRef, reclampWithinBounds]);

  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMove = (ev: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag || !drag.active || ev.pointerId !== drag.pointerId) return;
      const dx = ev.clientX - drag.startX;
      const dy = ev.clientY - drag.startY;
      setPosition(clampCurrentPosition({ x: drag.originX + dx, y: drag.originY + dy }));
    };

    const handleGlobalEnd = (ev: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag || ev.pointerId !== drag.pointerId) return;
      dragStateRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handleGlobalMove, true);
    window.addEventListener('pointerup', handleGlobalEnd, true);
    window.addEventListener('pointercancel', handleGlobalEnd, true);
    return () => {
      window.removeEventListener('pointermove', handleGlobalMove, true);
      window.removeEventListener('pointerup', handleGlobalEnd, true);
      window.removeEventListener('pointercancel', handleGlobalEnd, true);
    };
  }, [isDragging, clampCurrentPosition]);

  const handleDragPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic pointer ids in non-browser tests
    }
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: position.x,
      originY: position.y,
    };
    setIsDragging(true);
  };

  const handleDragPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active || e.pointerId !== drag.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setPosition(clampCurrentPosition({ x: drag.originX + dx, y: drag.originY + dy }));
  };

  const handleDragPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    e.stopPropagation();
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      }
    } catch {
      // Ignore synthetic pointer ids
    }
    dragStateRef.current = null;
    setIsDragging(false);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className="plant3d-hud-reopen"
        data-testid="plant3d-hud-reopen"
        aria-label={hudCopy.reopenLabel}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onClick={() => setIsOpen(true)}
      >
        <span className={`plant3d-hud-status-dot ${getRegimeStatusClass(regime)}`} aria-hidden="true" />
        <Activity size={13} aria-hidden="true" />
        <span>{hudCopy.reopenLabel}</span>
        <span className="mono tabular-nums">{formatTemperatureC(reactorTempC, lang, 0)}</span>
      </button>
    );
  }

  return (
    <div
      ref={panelRef}
      className={`plant3d-regime-hud ${isMinimized ? 'plant3d-regime-hud--minimized' : ''}`}
      data-testid="plant3d-regime-hud"
      data-minimized={isMinimized ? 'true' : 'false'}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div className="plant3d-hud-header">
        <div
          className={`plant3d-hud-drag-handle ${isDragging ? 'is-dragging' : ''}`}
          data-testid="plant3d-hud-drag-handle"
          role="button"
          tabIndex={0}
          aria-label={hudCopy.dragHandleLabel}
          onPointerDown={handleDragPointerDown}
          onPointerMove={handleDragPointerMove}
          onPointerUp={handleDragPointerEnd}
          onPointerCancel={handleDragPointerEnd}
          onKeyDown={(e) => {
            const step = 16;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x + step, y: prev.y }));
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x - step, y: prev.y }));
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x, y: prev.y + step }));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x, y: prev.y - step }));
            }
          }}
        >
          <GripHorizontal size={14} className="plant3d-hud-grip-icon" aria-hidden="true" />
          <span
            className={`plant3d-hud-status-dot ${getRegimeStatusClass(regime)}`}
            aria-hidden="true"
          />
          {isMinimized ? (
            <span className="plant3d-hud-mini-summary mono tabular-nums">
              <span>{formatTemperatureC(reactorTempC, lang, 0)}</span>
              <span>·</span>
              <span>
                {openCount}/{valves.length} {hudCopy.openShort}
              </span>
            </span>
          ) : (
            <span className="plant3d-hud-title">{hudCopy.panelTitle}</span>
          )}
        </div>

        <div className="plant3d-hud-actions">
          <button
            type="button"
            className="plant3d-hud-icon-btn"
            data-testid="plant3d-hud-minimize"
            aria-expanded={!isMinimized}
            aria-label={isMinimized ? hudCopy.expandLabel : hudCopy.minimizeLabel}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setIsMinimized((prev) => !prev)}
          >
            {isMinimized ? (
              <Maximize2 size={13} aria-hidden="true" />
            ) : (
              <Minimize2 size={13} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="plant3d-hud-icon-btn"
            data-testid="plant3d-hud-close"
            aria-label={hudCopy.closeLabel}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setIsOpen(false)}
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="plant3d-hud-row">
            <span className="plant3d-hud-temp mono tabular-nums">
              {formatTemperatureC(reactorTempC, lang, 0)}
            </span>
            <span
              className={`badge ${getRegimeBadgeTone(regime)}`}
              data-testid="plant3d-regime-badge"
            >
              <ChemText text={regimeCopy.badge} />
            </span>
          </div>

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
        </>
      )}
    </div>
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
