import { useMemo } from 'react';
import {
  TUM_CARBON_CO2_CONSTANTS,
  buildDesublimationYieldCurve,
  buildSublimationCurvePoints,
  buildVaporCurvePoints,
} from '../../domain/tumCarbonPhysics';
import type { Language } from '../../domain/types';
import { formatNumber, formatPercent, formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';

export type TumCarbonThermoPlotMode = 'phase-diagram' | 'desublimation-yield';

export interface TumCarbonPhaseSvgProps {
  plotMode: TumCarbonThermoPlotMode;
  cryoTempC: number;
  cryoPressureBar: number;
  dryIceYieldPct: number;
  lang: Language;
  t: TranslationDictionary;
}

const X_LEFT = 80;
const X_RIGHT = 860;
const Y_TOP = 64;
const Y_BOTTOM = 376;

function buildPolyline(points: ReadonlyArray<{ x: number; y: number }>): string {
  return points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
}

export function TumCarbonPhaseSvg({
  plotMode,
  cryoTempC,
  cryoPressureBar,
  dryIceYieldPct,
  lang,
  t,
}: TumCarbonPhaseSvgProps) {
  const chartCopy = t.tumCarbon.thermo.chart;
  const subCurve = useMemo(() => buildSublimationCurvePoints(2), []);
  const vapCurve = useMemo(() => buildVaporCurvePoints(2), []);
  const yieldCurve = useMemo(
    () => buildDesublimationYieldCurve(cryoPressureBar, 2),
    [cryoPressureBar],
  );

  if (plotMode === 'desublimation-yield') {
    const tMin = -120;
    const tMax = -56;
    const mapX = (tempC: number) =>
      X_LEFT + ((tempC - tMin) / (tMax - tMin)) * (X_RIGHT - X_LEFT);
    const mapY = (pct: number) =>
      Y_BOTTOM - (Math.max(0, Math.min(100, pct)) / 100) * (Y_BOTTOM - Y_TOP);

    const eqPolyline = buildPolyline(
      yieldCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapY(pt.equilibriumYieldPct) })),
    );
    const pracPolyline = buildPolyline(
      yieldCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapY(pt.practicalYieldPct) })),
    );
    const tempTicks = [-120, -110, -100, -90, -78.5, -65, -56.6];
    const yTicks = [0, 25, 50, 75, 100];

    const clampedMarkerT = Math.max(tMin, Math.min(tMax, cryoTempC));
    const markerX = mapX(clampedMarkerT);
    const markerY = mapY(dryIceYieldPct);

    return (
      <svg
        viewBox="0 0 940 440"
        className="thermo-chart-svg"
        data-testid="tum-carbon-thermo-svg"
        role="img"
        aria-label={chartCopy.ariaLabel}
      >
        <rect x="0" y="0" width="940" height="440" fill="var(--bg-canvas)" />
        <text x={X_LEFT} y="28" fill="var(--text-primary)" fontSize="13" fontWeight="700">
          {chartCopy.yieldTitle}
        </text>
        <text x={X_LEFT} y="46" fill="var(--text-muted)" fontSize="11">
          {chartCopy.yieldSubtitle}
        </text>

        {yTicks.map((pct) => {
          const y = mapY(pct);
          return (
            <g key={pct}>
              <line
                x1={X_LEFT}
                y1={y}
                x2={X_RIGHT}
                y2={y}
                stroke="var(--border-subtle)"
                strokeDasharray="3 4"
              />
              <text
                x={X_LEFT - 10}
                y={y + 4}
                textAnchor="end"
                fill="var(--text-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="11"
              >
                {formatPercent(pct, lang, 0)}
              </text>
            </g>
          );
        })}

        {tempTicks.map((tk) => {
          const x = mapX(tk);
          return (
            <g key={tk}>
              <line
                x1={x}
                y1={Y_TOP}
                x2={x}
                y2={Y_BOTTOM}
                stroke="var(--border-subtle)"
                strokeDasharray="3 4"
              />
              <text
                x={x}
                y={Y_BOTTOM + 20}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="10.5"
              >
                {formatTemperatureC(tk, lang, Number.isInteger(tk) ? 0 : 1)}
              </text>
            </g>
          );
        })}

        <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT} y2={Y_BOTTOM} stroke="var(--border-strong)" />
        <line x1={X_LEFT} y1={Y_TOP} x2={X_LEFT} y2={Y_BOTTOM} stroke="var(--border-strong)" />

        <polyline
          points={eqPolyline}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <polyline
          points={pracPolyline}
          fill="none"
          stroke="var(--accent-syngas)"
          strokeWidth="3"
        />

        <line
          x1={markerX}
          y1={Y_TOP}
          x2={markerX}
          y2={Y_BOTTOM}
          stroke="var(--accent-thermal)"
          strokeDasharray="4 4"
        />
        <circle
          cx={markerX}
          cy={markerY}
          r="7"
          fill="var(--accent-thermal)"
          stroke="var(--bg-canvas)"
          strokeWidth="2"
        />
        <text
          x={Math.min(X_RIGHT - 135, Math.max(X_LEFT + 8, markerX + 12))}
          y={Math.max(Y_TOP + 18, markerY - 12)}
          fill="var(--accent-thermal)"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
        >
          {`${formatTemperatureC(cryoTempC, lang, 1)} · ${formatPercent(dryIceYieldPct, lang, 1)}`}
        </text>

        {/* Legend */}
        <line
          x1={X_LEFT + 12}
          y1={Y_TOP + 16}
          x2={X_LEFT + 36}
          y2={Y_TOP + 16}
          stroke="var(--accent-primary)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text x={X_LEFT + 42} y={Y_TOP + 20} fill="var(--text-secondary)" fontSize="11">
          {chartCopy.legendEquilibrium}
        </text>
        <line
          x1={X_LEFT + 12}
          y1={Y_TOP + 34}
          x2={X_LEFT + 36}
          y2={Y_TOP + 34}
          stroke="var(--accent-syngas)"
          strokeWidth="3"
        />
        <text x={X_LEFT + 42} y={Y_TOP + 38} fill="var(--text-secondary)" fontSize="11">
          {chartCopy.legendPractical}
        </text>

        <text
          x={(X_LEFT + X_RIGHT) / 2}
          y="424"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
        >
          {chartCopy.axisTempLabel}
        </text>
      </svg>
    );
  }

  // p-T Phase Diagram (log pressure vs linear temperature)
  const tMin = -125;
  const tMax = 45;
  const pMinLog = Math.log10(0.05);
  const pMaxLog = Math.log10(150);

  const mapX = (tempC: number) =>
    X_LEFT + ((tempC - tMin) / (tMax - tMin)) * (X_RIGHT - X_LEFT);
  const mapY = (pBar: number) => {
    const logP = Math.log10(Math.max(0.05, Math.min(150, pBar)));
    return Y_BOTTOM - ((logP - pMinLog) / (pMaxLog - pMinLog)) * (Y_BOTTOM - Y_TOP);
  };

  const subPoints = subCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapY(pt.pressureBar) }));
  const vapPoints = vapCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapY(pt.pressureBar) }));
  const tripleX = mapX(TUM_CARBON_CO2_CONSTANTS.triplePointTempC);
  const tripleY = mapY(TUM_CARBON_CO2_CONSTANTS.triplePointPressureBar);
  const critX = mapX(TUM_CARBON_CO2_CONSTANTS.criticalPointTempC);
  const critY = mapY(TUM_CARBON_CO2_CONSTANTS.criticalPointPressureBar);
  const sub1AtmX = mapX(TUM_CARBON_CO2_CONSTANTS.sublimationTempCAt1Bar);
  const sub1AtmY = mapY(TUM_CARBON_CO2_CONSTANTS.sublimationPressureBar);
  const meltTopX = mapX(-54.8);
  const meltTopY = mapY(150);

  // Shaded solid polygon (left of sublimation + melting curve)
  const solidPolyPoints = [
    `${X_LEFT},${Y_TOP}`,
    `${meltTopX.toFixed(1)},${meltTopY.toFixed(1)}`,
    `${tripleX.toFixed(1)},${tripleY.toFixed(1)}`,
    ...[...subPoints].reverse().map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`),
    `${X_LEFT},${subPoints[0]?.y.toFixed(1) ?? Y_BOTTOM}`,
  ].join(' ');

  // Shaded liquid polygon (between melting curve, vapor curve, and critical pressure)
  const liquidPolyPoints = [
    `${meltTopX.toFixed(1)},${Y_TOP}`,
    `${critX.toFixed(1)},${Y_TOP}`,
    `${critX.toFixed(1)},${critY.toFixed(1)}`,
    ...[...vapPoints].reverse().map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`),
    `${tripleX.toFixed(1)},${tripleY.toFixed(1)}`,
  ].join(' ');

  // Shaded supercritical rectangle
  const scX = critX;
  const scW = X_RIGHT - critX;
  const scH = critY - Y_TOP;

  const tempTicks = [-120, -100, -78.5, -56.6, -20, 0, 31];
  const pressureTicks = [0.1, 1, 5.18, 10, 73.8, 100];

  const opX = mapX(Math.max(tMin, Math.min(tMax, cryoTempC)));
  const opY = mapY(cryoPressureBar);

  return (
    <svg
      viewBox="0 0 940 440"
      className="thermo-chart-svg"
      data-testid="tum-carbon-thermo-svg"
      role="img"
      aria-label={chartCopy.ariaLabel}
    >
      <rect x="0" y="0" width="940" height="440" fill="var(--bg-canvas)" />

      <text x={X_LEFT} y="28" fill="var(--text-primary)" fontSize="13" fontWeight="700">
        {chartCopy.phaseTitle}
      </text>
      <text x={X_LEFT} y="46" fill="var(--text-muted)" fontSize="11">
        {chartCopy.phaseSubtitle}
      </text>

      {/* Shaded Phase Regions */}
      <polygon points={solidPolyPoints} fill="var(--accent-syngas)" opacity="0.11" />
      <polygon points={liquidPolyPoints} fill="var(--accent-h2o)" opacity="0.11" />
      <rect x={scX} y={Y_TOP} width={scW} height={scH} fill="var(--accent-thermal)" opacity="0.11" />

      {/* Grid lines */}
      {pressureTicks.map((p) => {
        const y = mapY(p);
        return (
          <g key={p}>
            <line
              x1={X_LEFT}
              y1={y}
              x2={X_RIGHT}
              y2={y}
              stroke="var(--border-subtle)"
              strokeDasharray="3 4"
            />
            <text
              x={X_LEFT - 10}
              y={y + 4}
              textAnchor="end"
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
            >
              {formatNumber(p, lang, Number.isInteger(p) ? 0 : 2)}
            </text>
          </g>
        );
      })}

      {tempTicks.map((tk) => {
        const x = mapX(tk);
        return (
          <g key={tk}>
            <line
              x1={x}
              y1={Y_TOP}
              x2={x}
              y2={Y_BOTTOM}
              stroke="var(--border-subtle)"
              strokeDasharray="3 4"
            />
            <text
              x={x}
              y={Y_BOTTOM + 20}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
            >
              {formatNumber(tk, lang, Number.isInteger(tk) ? 0 : 1)} °C
            </text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT} y2={Y_BOTTOM} stroke="var(--border-strong)" />
      <line x1={X_LEFT} y1={Y_TOP} x2={X_LEFT} y2={Y_BOTTOM} stroke="var(--border-strong)" />

      {/* Phase boundaries */}
      <polyline
        points={buildPolyline(subPoints)}
        fill="none"
        stroke="var(--accent-syngas)"
        strokeWidth="3"
      />
      <polyline
        points={buildPolyline(vapPoints)}
        fill="none"
        stroke="var(--accent-h2o)"
        strokeWidth="3"
      />
      <line
        x1={tripleX}
        y1={tripleY}
        x2={meltTopX}
        y2={meltTopY}
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
      />
      <line
        x1={critX}
        y1={critY}
        x2={X_RIGHT}
        y2={critY}
        stroke="var(--accent-thermal)"
        strokeDasharray="4 4"
      />
      <line
        x1={critX}
        y1={Y_TOP}
        x2={critX}
        y2={critY}
        stroke="var(--accent-thermal)"
        strokeDasharray="4 4"
      />

      {/* Region Labels */}
      <text x={X_LEFT + 38} y="146" fill="var(--accent-syngas)" fontSize="12" fontWeight="700">
        {chartCopy.regionSolid}
      </text>
      <text x={(tripleX + critX) / 2 - 20} y="146" fill="var(--accent-h2o)" fontSize="12" fontWeight="700">
        {chartCopy.regionLiquid}
      </text>
      <text x={X_LEFT + 280} y="328" fill="var(--text-muted)" fontSize="12" fontWeight="700">
        {chartCopy.regionGas}
      </text>
      <text x={critX + 8} y={Y_TOP + 22} fill="var(--accent-thermal)" fontSize="11.5" fontWeight="700">
        {chartCopy.regionSupercritical}
      </text>

      {/* Reference anchor dots */}
      <circle cx={sub1AtmX} cy={sub1AtmY} r="5.5" fill="var(--accent-syngas)" stroke="var(--bg-canvas)" strokeWidth="1.5" />
      <text x={sub1AtmX - 8} y={sub1AtmY + 18} textAnchor="end" fill="var(--text-secondary)" fontSize="10.5">
        {chartCopy.markerSublimation}
      </text>

      <circle cx={tripleX} cy={tripleY} r="5.5" fill="var(--accent-primary)" stroke="var(--bg-canvas)" strokeWidth="1.5" />
      <text x={tripleX + 8} y={tripleY + 14} fill="var(--text-secondary)" fontSize="10.5">
        {chartCopy.markerTriple}
      </text>

      <circle cx={critX} cy={critY} r="5.5" fill="var(--accent-h2o)" stroke="var(--bg-canvas)" strokeWidth="1.5" />
      <text x={critX - 8} y={critY - 8} textAnchor="end" fill="var(--text-secondary)" fontSize="10.5">
        {chartCopy.markerCritical}
      </text>

      {/* Live Operating Point */}
      <line x1={opX} y1={Y_TOP} x2={opX} y2={Y_BOTTOM} stroke="var(--accent-thermal)" strokeDasharray="3 3" opacity="0.7" />
      <line x1={X_LEFT} y1={opY} x2={X_RIGHT} y2={opY} stroke="var(--accent-thermal)" strokeDasharray="3 3" opacity="0.7" />
      <circle cx={opX} cy={opY} r="8" fill="var(--accent-thermal)" stroke="var(--bg-canvas)" strokeWidth="2.5" />
      <text
        x={Math.min(X_RIGHT - 150, Math.max(X_LEFT + 10, opX + 12))}
        y={Math.max(Y_TOP + 16, opY - 10)}
        fill="var(--accent-thermal)"
        fontFamily="var(--font-mono)"
        fontSize="11"
        fontWeight="700"
      >
        {`${chartCopy.markerOperating}: ${formatTemperatureC(cryoTempC, lang, 1)} · ${formatNumber(cryoPressureBar, lang, 2)} bar`}
      </text>

      {/* Axis labels */}
      <text
        x={(X_LEFT + X_RIGHT) / 2}
        y="424"
        textAnchor="middle"
        fill="var(--text-muted)"
        fontSize="11"
      >
        {chartCopy.axisTempLabel}
      </text>
      <text
        x="20"
        y={(Y_TOP + Y_BOTTOM) / 2}
        textAnchor="middle"
        fill="var(--text-muted)"
        fontSize="11"
        transform={`rotate(-90 20 ${(Y_TOP + Y_BOTTOM) / 2})`}
      >
        {chartCopy.axisPressureLabel}
      </text>
    </svg>
  );
}
