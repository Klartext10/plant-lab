import { Thermometer } from 'lucide-react';
import type { Language } from '../../domain/types';
import { formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import {
  THERMOGRAPHY_GRADIENT_CSS,
  THERMOGRAPHY_MAX_C,
  THERMOGRAPHY_MIN_C,
  temperatureToThermalHex,
} from './thermography3d';

export interface Plant3DThermographyLegendProps {
  reactorTempC: number;
  lang: Language;
  t: TranslationDictionary;
}

const stopCanvasEvent = (e: { stopPropagation: () => void }) => {
  e.stopPropagation();
};

export function Plant3DThermographyLegend({
  reactorTempC,
  lang,
  t,
}: Plant3DThermographyLegendProps) {
  const thermoCopy = t.plant3d.thermography;
  const clampedTemp = Math.min(
    THERMOGRAPHY_MAX_C,
    Math.max(THERMOGRAPHY_MIN_C, Math.round(reactorTempC)),
  );
  const markerPct =
    ((clampedTemp - THERMOGRAPHY_MIN_C) / (THERMOGRAPHY_MAX_C - THERMOGRAPHY_MIN_C)) * 100;
  const markerColor = temperatureToThermalHex(clampedTemp);

  return (
    <div
      className="plant3d-thermo-legend"
      data-testid="plant3d-thermography-legend"
      role="status"
      aria-label={thermoCopy.legendTitle}
      onPointerDown={stopCanvasEvent}
      onPointerMove={stopCanvasEvent}
      onWheel={stopCanvasEvent}
      onTouchStart={stopCanvasEvent}
    >
      <div className="plant3d-thermo-legend__head">
        <span className="plant3d-thermo-legend__title">
          <Thermometer size={13} aria-hidden="true" />
          <span>{thermoCopy.legendTitle}</span>
        </span>
        <span
          className="badge mono tabular-nums"
          style={{ borderColor: markerColor }}
        >
          {thermoCopy.reactorReadoutLabel}: {formatTemperatureC(clampedTemp, lang, 0)}
        </span>
      </div>

      <div
        className="plant3d-thermo-bar"
        style={{ background: THERMOGRAPHY_GRADIENT_CSS }}
        aria-hidden="true"
      >
        <span
          className="plant3d-thermo-marker"
          style={{ left: `${markerPct.toFixed(1)}%` }}
        />
      </div>

      <div className="plant3d-thermo-labels mono tabular-nums">
        <span>{thermoCopy.coldLabel}</span>
        <span>{thermoCopy.midLabel}</span>
        <span>{thermoCopy.hotLabel}</span>
      </div>
    </div>
  );
}
