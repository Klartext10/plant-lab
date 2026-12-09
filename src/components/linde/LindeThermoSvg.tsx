import { useMemo } from 'react';
import type { Language } from '../../domain/types';
import { formatMassKg, formatNumber, formatPercent, formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import {
  LINDE_BOILING_STAGES,
  LINDE_PRESSURE_MAX,
  LINDE_PRESSURE_MIN,
  buildInversionCurve,
  buildPressureYieldCurve,
  type LindeProcessMode,
} from '../../utils/lindePhysics';

export type LindeThermoPlotMode = 'yield-pressure' | 'inversion-curve' | 'boiling-stages';

export interface LindeThermoSvgProps {
  plotMode: LindeThermoPlotMode;
  highPressureBar: number;
  precoolTempC: number;
  mode: LindeProcessMode;
  liquidYieldPct: number;
  jtDeltaTK: number;
  lang: Language;
  t: TranslationDictionary;
}

const X_LEFT = 76;
const X_RIGHT = 855;
const Y_TOP = 54;
const Y_BOTTOM = 382;

function buildPolyline(points: ReadonlyArray<{ x: number; y: number }>): string {
  return points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
}

export function LindeThermoSvg({
  plotMode,
  highPressureBar,
  precoolTempC,
  mode,
  liquidYieldPct,
  jtDeltaTK,
  lang,
  t,
}: LindeThermoSvgProps) {
  const chartCopy = t.linde.thermo.chart;

  const pressureCurve = useMemo(
    () => buildPressureYieldCurve(precoolTempC, mode, 10),
    [mode, precoolTempC],
  );
  const inversionCurve = useMemo(() => buildInversionCurve(), []);

  if (plotMode === 'boiling-stages') {
    const tMin = -200;
    const tMax = -178;
    const mapXTemp = (tempC: number) =>
      X_LEFT + ((tempC - tMin) / (tMax - tMin)) * (X_RIGHT - X_LEFT);
    const ticks = [-200, -195, -190, -185, -180];

    return (
      <svg
        viewBox="0 0 940 440"
        className="thermo-chart-svg"
        data-testid="linde-thermo-svg"
        role="img"
        aria-label={chartCopy.ariaLabel}
      >
        <rect x="0" y="0" width="940" height="440" fill="var(--bg-canvas)" />

        <text x={X_LEFT} y="28" fill="var(--text-primary)" fontSize="13" fontWeight="700">
          {chartCopy.boilingTitle}
        </text>
        <text x={X_LEFT} y="46" fill="var(--text-muted)" fontSize="11">
          {chartCopy.boilingSubtitle}
        </text>

        {ticks.map((tk) => {
          const x = mapXTemp(tk);
          return (
            <g key={tk}>
              <line
                x1={x}
                y1={Y_TOP + 16}
                x2={x}
                y2={Y_BOTTOM}
                stroke="var(--border-subtle)"
                strokeDasharray="3 4"
              />
              <text
                x={x}
                y={Y_BOTTOM + 22}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="11"
              >
                {formatTemperatureC(tk, lang, 0)}
              </text>
            </g>
          );
        })}

        <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT} y2={Y_BOTTOM} stroke="var(--border-strong)" />

        {LINDE_BOILING_STAGES.map((stage, idx) => {
          const yCenter = 120 + idx * 88;
          const xPos = mapXTemp(stage.boilingPointC);
          const color =
            stage.id === 'n2'
              ? 'var(--accent-primary)'
              : stage.id === 'ar'
                ? 'var(--accent-syngas)'
                : 'var(--accent-h2o)';
          const drawLabel = lang === 'de' ? stage.columnDrawStageDe : stage.columnDrawStageEn;
          const massKg = stage.massFractionPct * 10;

          return (
            <g key={stage.id}>
              <line
                x1={X_LEFT}
                y1={yCenter}
                x2={X_RIGHT}
                y2={yCenter}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              <line
                x1={X_LEFT}
                y1={yCenter}
                x2={xPos}
                y2={yCenter}
                stroke={color}
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.32"
              />
              <circle cx={xPos} cy={yCenter} r="9" fill={color} stroke="var(--bg-canvas)" strokeWidth="2" />
              <text
                x={X_LEFT + 10}
                y={yCenter - 16}
                fill="var(--text-primary)"
                fontSize="13"
                fontWeight="700"
              >
                {stage.species} · {formatTemperatureC(stage.boilingPointC, lang, 1)} ({stage.boilingPointK} K)
              </text>
              <text
                x={X_LEFT + 10}
                y={yCenter + 24}
                fill="var(--text-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="11"
              >
                {formatMassKg(massKg, lang, 1)} / 1.000 kg · {drawLabel}
              </text>
            </g>
          );
        })}

        {/* Highlight narrow 2.8 K Ar-O2 gap */}
        <line
          x1={mapXTemp(-185.8)}
          y1="208"
          x2={mapXTemp(-183.0)}
          y2="296"
          stroke="var(--accent-thermal)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text
          x={mapXTemp(-184.4) + 16}
          y="255"
          fill="var(--accent-thermal)"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
        >
          ΔT(O₂ − Ar) = 2,8 K
        </text>
      </svg>
    );
  }

  if (plotMode === 'inversion-curve') {
    const tMin = -180;
    const tMax = 360;
    const pMin = 0;
    const pMax = 420;
    const mapX = (tC: number) => X_LEFT + ((tC - tMin) / (tMax - tMin)) * (X_RIGHT - X_LEFT);
    const mapY = (pBar: number) => Y_BOTTOM - ((pBar - pMin) / (pMax - pMin)) * (Y_BOTTOM - Y_TOP);

    const pts = inversionCurve.map((pt) => ({
      x: mapX(pt.tempC),
      y: mapY(pt.inversionPressureBar),
    }));
    const polyStr = buildPolyline(pts);
    const domePath = `M ${pts[0].x.toFixed(1)} ${Y_BOTTOM} L ${pts
      .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' L ')} L ${pts[pts.length - 1].x.toFixed(1)} ${Y_BOTTOM} Z`;

    const opX = mapX(precoolTempC);
    const opY = mapY(highPressureBar);

    const tTicks = [-150, -50, 0, 100, 200, 330];
    const pTicks = [0, 100, 200, 300, 400];

    return (
      <svg
        viewBox="0 0 940 440"
        className="thermo-chart-svg"
        data-testid="linde-thermo-svg"
        role="img"
        aria-label={chartCopy.ariaLabel}
      >
        <rect x="0" y="0" width="940" height="440" fill="var(--bg-canvas)" />

        <path d={domePath} fill="var(--surface-primary-soft)" opacity="0.65" />

        {pTicks.map((pVal) => {
          const y = mapY(pVal);
          return (
            <g key={pVal}>
              <line x1={X_LEFT} y1={y} x2={X_RIGHT} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 4" />
              <text
                x={X_LEFT - 10}
                y={y + 4}
                textAnchor="end"
                fill="var(--text-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="11"
              >
                {pVal}
              </text>
            </g>
          );
        })}

        {tTicks.map((tVal) => {
          const x = mapX(tVal);
          return (
            <g key={tVal}>
              <line x1={x} y1={Y_TOP} x2={x} y2={Y_BOTTOM} stroke="var(--border-subtle)" strokeDasharray="3 4" />
              <text
                x={x}
                y={Y_BOTTOM + 20}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontFamily="var(--font-mono)"
                fontSize="11"
              >
                {tVal} °C
              </text>
            </g>
          );
        })}

        <line x1={X_LEFT} y1={Y_TOP} x2={X_LEFT} y2={Y_BOTTOM} stroke="var(--border-strong)" />
        <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT} y2={Y_BOTTOM} stroke="var(--border-strong)" />

        <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="3" points={polyStr} />

        {/* Labels */}
        <text x={mapX(-10)} y={mapY(140)} fill="var(--accent-primary)" fontSize="12" fontWeight="700">
          {chartCopy.coolingZoneLabel}
        </text>
        <text x={mapX(210)} y={mapY(345)} fill="var(--accent-thermal)" fontSize="12" fontWeight="700">
          {chartCopy.warmingZoneLabel}
        </text>
        <text x={X_LEFT + 10} y="28" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {chartCopy.inversionCurveLabel}
        </text>
        <text x={(X_LEFT + X_RIGHT) / 2} y="426" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
          {chartCopy.xAxisTemp}
        </text>
        <text
          x="22"
          y={(Y_TOP + Y_BOTTOM) / 2}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
          transform={`rotate(-90 22 ${(Y_TOP + Y_BOTTOM) / 2})`}
        >
          {chartCopy.yAxisInversionP}
        </text>

        {/* Operating point */}
        <line x1={opX} y1={Y_TOP} x2={opX} y2={Y_BOTTOM} stroke="var(--accent-hydrogen)" strokeDasharray="4 4" />
        <circle cx={opX} cy={opY} r="7" fill="var(--accent-hydrogen)" stroke="var(--bg-canvas)" strokeWidth="2" />
        <text
          x={opX + 12}
          y={opY - 10}
          fill="var(--accent-hydrogen)"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
        >
          {chartCopy.operatingPointLabel}: {formatTemperatureC(precoolTempC, lang, 0)} · {highPressureBar} bar
        </text>
      </svg>
    );
  }

  // Default: yield-pressure mode
  const mapX = (pBar: number) =>
    X_LEFT + ((pBar - LINDE_PRESSURE_MIN) / (LINDE_PRESSURE_MAX - LINDE_PRESSURE_MIN)) * (X_RIGHT - X_LEFT);
  const yMaxYield = 30;
  const yMaxDeltaT = 80;
  const mapYYield = (yPct: number) =>
    Y_BOTTOM - (Math.min(yMaxYield, Math.max(0, yPct)) / yMaxYield) * (Y_BOTTOM - Y_TOP);
  const mapYDeltaT = (dt: number) =>
    Y_BOTTOM - (Math.min(yMaxDeltaT, Math.max(0, dt)) / yMaxDeltaT) * (Y_BOTTOM - Y_TOP);

  const yieldPts = pressureCurve.map((pt) => ({
    x: mapX(pt.pressureBar),
    y: mapYYield(pt.liquidYieldPct),
  }));
  const dtPts = pressureCurve.map((pt) => ({
    x: mapX(pt.pressureBar),
    y: mapYDeltaT(pt.jtDeltaTK),
  }));

  const opX = mapX(highPressureBar);
  const opYYield = mapYYield(liquidYieldPct);
  const opYDt = mapYDeltaT(jtDeltaTK);

  const pTicks = [50, 100, 150, 200, 250];
  const yTicks = [0, 5, 10, 15, 20, 25, 30];

  return (
    <svg
      viewBox="0 0 940 440"
      className="thermo-chart-svg"
      data-testid="linde-thermo-svg"
      role="img"
      aria-label={chartCopy.ariaLabel}
    >
      <rect x="0" y="0" width="940" height="440" fill="var(--bg-canvas)" />

      {yTicks.map((yVal) => {
        const y = mapYYield(yVal);
        const dtRightVal = Math.round((yVal / yMaxYield) * yMaxDeltaT);
        return (
          <g key={yVal}>
            <line x1={X_LEFT} y1={y} x2={X_RIGHT} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <text
              x={X_LEFT - 10}
              y={y + 4}
              textAnchor="end"
              fill="var(--accent-primary)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              {yVal}%
            </text>
            <text
              x={X_RIGHT + 10}
              y={y + 4}
              textAnchor="start"
              fill="var(--accent-thermal)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              {dtRightVal} K
            </text>
          </g>
        );
      })}

      {pTicks.map((pVal) => {
        const x = mapX(pVal);
        return (
          <g key={pVal}>
            <line x1={x} y1={Y_TOP} x2={x} y2={Y_BOTTOM} stroke="var(--border-subtle)" strokeDasharray="3 4" />
            <text
              x={x}
              y={Y_BOTTOM + 20}
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              {pVal} bar
            </text>
          </g>
        );
      })}

      <line x1={X_LEFT} y1={Y_TOP} x2={X_LEFT} y2={Y_BOTTOM} stroke="var(--border-strong)" />
      <line x1={X_RIGHT} y1={Y_TOP} x2={X_RIGHT} y2={Y_BOTTOM} stroke="var(--border-strong)" />
      <line x1={X_LEFT} y1={Y_BOTTOM} x2={X_RIGHT} y2={Y_BOTTOM} stroke="var(--border-strong)" />

      <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="3" points={buildPolyline(yieldPts)} />
      <polyline
        fill="none"
        stroke="var(--accent-thermal)"
        strokeWidth="2.5"
        strokeDasharray="6 4"
        points={buildPolyline(dtPts)}
      />

      {/* Operating cursor */}
      <line x1={opX} y1={Y_TOP} x2={opX} y2={Y_BOTTOM} stroke="var(--accent-hydrogen)" strokeWidth="1.5" />
      <circle cx={opX} cy={opYYield} r="6.5" fill="var(--accent-primary)" stroke="var(--bg-canvas)" strokeWidth="2" />
      <circle cx={opX} cy={opYDt} r="6" fill="var(--accent-thermal)" stroke="var(--bg-canvas)" strokeWidth="2" />

      {/* Legend */}
      <g fontSize="11" fontWeight="600">
        <line x1={X_LEFT} y1="24" x2={X_LEFT + 22} y2="24" stroke="var(--accent-primary)" strokeWidth="3" />
        <text x={X_LEFT + 28} y="28" fill="var(--text-primary)">
          {chartCopy.yieldCurveLabel}: {formatPercent(liquidYieldPct, lang, 1)}
        </text>

        <line
          x1={X_LEFT + 280}
          y1="24"
          x2={X_LEFT + 302}
          y2="24"
          stroke="var(--accent-thermal)"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <text x={X_LEFT + 308} y="28" fill="var(--text-primary)">
          {chartCopy.deltaTCurveLabel}: {formatNumber(jtDeltaTK, lang, 1)} K
        </text>
      </g>

      <text x={(X_LEFT + X_RIGHT) / 2} y="426" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {chartCopy.xAxisPressure}
      </text>
      <text
        x="20"
        y={(Y_TOP + Y_BOTTOM) / 2}
        textAnchor="middle"
        fill="var(--accent-primary)"
        fontSize="11"
        transform={`rotate(-90 20 ${(Y_TOP + Y_BOTTOM) / 2})`}
      >
        {chartCopy.yAxisYield}
      </text>
      <text
        x="918"
        y={(Y_TOP + Y_BOTTOM) / 2}
        textAnchor="middle"
        fill="var(--accent-thermal)"
        fontSize="11"
        transform={`rotate(90 918 ${(Y_TOP + Y_BOTTOM) / 2})`}
      >
        {chartCopy.yAxisDeltaT}
      </text>
    </svg>
  );
}
