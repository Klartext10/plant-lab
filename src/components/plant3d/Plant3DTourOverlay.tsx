import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';
import type { ProcessTourStation } from './plant3dTour';

export interface Plant3DTourOverlayProps {
  stationIndex: number;
  totalStations: number;
  station: ProcessTourStation;
  isAutoPlay: boolean;
  manualPaused: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectStep: (index: number) => void;
  onToggleAutoPlay: () => void;
  onClose: () => void;
  t: TranslationDictionary;
}

const stopCanvasEvent = (e: { stopPropagation: () => void }) => {
  e.stopPropagation();
};

export function Plant3DTourOverlay({
  stationIndex,
  totalStations,
  station,
  isAutoPlay,
  manualPaused,
  onPrev,
  onNext,
  onSelectStep,
  onToggleAutoPlay,
  onClose,
  t,
}: Plant3DTourOverlayProps) {
  const tourCopy = t.plant3d.tour;
  const stationCopy = tourCopy.stations[station.moduleId];
  const stepLabel = `${stationIndex + 1}/${totalStations}`;

  return (
    <section
      className="plant3d-tour-card"
      data-testid="plant3d-tour-card"
      role="region"
      aria-label={tourCopy.ariaLabel}
      onPointerDown={stopCanvasEvent}
      onPointerMove={stopCanvasEvent}
      onWheel={stopCanvasEvent}
      onTouchStart={stopCanvasEvent}
    >
      <div className="plant3d-tour-card__head">
        <div className="plant3d-tour-card__badges">
          <span
            className="badge badge--hydrogen mono tabular-nums"
            data-testid="plant3d-tour-step"
          >
            {tourCopy.stepPrefix} {stepLabel}
          </span>
          <span className="badge mono">{station.tag}</span>
        </div>

        <button
          type="button"
          className="shared-hud-icon-btn"
          data-testid="plant3d-tour-close"
          aria-label={tourCopy.exitLabel}
          title={tourCopy.exitLabel}
          onClick={onClose}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <h3 className="plant3d-tour-card__title">
        <ChemText text={stationCopy.title} />
      </h3>

      <ul className="plant3d-tour-card__facts">
        {stationCopy.facts.map((fact, idx) => (
          <li key={idx}>
            <ChemText text={fact} />
          </li>
        ))}
      </ul>

      {manualPaused && (
        <p className="plant3d-tour-card__hint" data-testid="plant3d-tour-manual-hint">
          {tourCopy.manualPausedHint}
        </p>
      )}

      <div className="plant3d-tour-dots" role="tablist" aria-label={tourCopy.ariaLabel}>
        {Array.from({ length: totalStations }, (_, idx) => {
          const active = idx === stationIndex;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`plant3d-tour-dot-${idx}`}
              className="plant3d-tour-dot"
              aria-label={`${tourCopy.stepPrefix} ${idx + 1}/${totalStations}`}
              onClick={() => onSelectStep(idx)}
            />
          );
        })}
      </div>

      <div className="plant3d-tour-footer">
        <button
          type="button"
          className="btn plant3d-tour-btn"
          data-testid="plant3d-tour-prev"
          disabled={stationIndex <= 0}
          onClick={onPrev}
        >
          <ChevronLeft size={14} aria-hidden="true" />
          <span>{tourCopy.prevLabel}</span>
        </button>

        <button
          type="button"
          className="btn plant3d-tour-btn"
          data-testid="plant3d-tour-autoplay"
          aria-pressed={isAutoPlay}
          onClick={onToggleAutoPlay}
        >
          {isAutoPlay ? (
            <Pause size={13} aria-hidden="true" />
          ) : (
            <Play size={13} aria-hidden="true" />
          )}
          <span>{isAutoPlay ? tourCopy.autoPlayOnLabel : tourCopy.autoPlayOffLabel}</span>
        </button>

        <button
          type="button"
          className="btn btn--primary plant3d-tour-btn"
          data-testid="plant3d-tour-next"
          disabled={stationIndex >= totalStations - 1}
          onClick={onNext}
        >
          <span>{tourCopy.nextLabel}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
