import { Thermometer } from 'lucide-react';
import type { Language } from '../../domain/types';
import { formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import {
  LINDE_THERMO_GRADIENT_CSS,
  LINDE_THERMO_MAX_C,
  LINDE_THERMO_MIN_C,
  lindeTempToThermalHex,
  resolveLindeCompressorTempC,
} from './lindeThermography3d';

export interface Linde3DThermographyLegendProps {
  highPressureBar: number;
  postThrottleTempC: number;
  isBlowdown: boolean;
  lang: Language;
  t: TranslationDictionary;
}

const stopCanvasEvent = (e: { stopPropagation: () => void }) => {
  e.stopPropagation();
};

export function Linde3DThermographyLegend({
  highPressureBar,
  postThrottleTempC,
  isBlowdown,
  lang,
  t,
}: Linde3DThermographyLegendProps) {
  const thermoCopy = t.linde.plant3d.thermography;
  const compTemp = resolveLindeCompressorTempC(highPressureBar, isBlowdown);
  const coldboxTemp = Math.round(postThrottleTempC);

  const clampedCold = Math.min(
    LINDE_THERMO_MAX_C,
    Math.max(LINDE_THERMO_MIN_C, coldboxTemp),
  );
  const coldPct =
    ((clampedCold - LINDE_THERMO_MIN_C) / (LINDE_THERMO_MAX_C - LINDE_THERMO_MIN_C)) * 100;
  const compColor = lindeTempToThermalHex(compTemp);
  const coldColor = lindeTempToThermalHex(clampedCold);

  return (
    <div
      className="plant3d-thermo-legend"
      data-testid="linde3d-thermography-legend"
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
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          <span className="badge mono tabular-nums" style={{ borderColor: compColor }}>
            {thermoCopy.compressorReadoutLabel}: {formatTemperatureC(compTemp, lang, 0)}
          </span>
          <span className="badge mono tabular-nums" style={{ borderColor: coldColor }}>
            {thermoCopy.coldboxReadoutLabel}: {formatTemperatureC(clampedCold, lang, 0)}
          </span>
        </div>
      </div>

      <div
        className="plant3d-thermo-bar"
        style={{ background: LINDE_THERMO_GRADIENT_CSS }}
        aria-hidden="true"
      >
        <span
          className="plant3d-thermo-marker"
          style={{ left: `${coldPct.toFixed(1)}%` }}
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
