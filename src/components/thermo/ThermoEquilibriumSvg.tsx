import { useMemo } from 'react';
import { buildEquilibriumCurve, evaluateThermoPoint } from '../../domain/thermodynamicsEngine';
import type {
  Language,
  ThermoEquilibriumMode,
  ThermoPressureBar,
} from '../../domain/types';
import { formatNumber } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';

export type ThermoPlotMode = 'fate' | 'gibbs';

export interface ThermoEquilibriumSvgProps {
  tempC: number;
  pressureBar: ThermoPressureBar;
  eqMode: ThermoEquilibriumMode;
  plotMode: ThermoPlotMode;
  lang: Language;
  t: TranslationDictionary;
}

const TEMP_MIN = 350;
const TEMP_MAX = 850;
const X_LEFT = 72;
const X_RIGHT = 885;

function mapX(tempC: number): number {
  const clamped = Math.min(TEMP_MAX, Math.max(TEMP_MIN, tempC));
  return X_LEFT + ((clamped - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * (X_RIGHT - X_LEFT);
}

function buildPolyline(
  points: ReadonlyArray<{ x: number; y: number }>,
): string {
  return points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
}

export function ThermoEquilibriumSvg({
  tempC,
  pressureBar,
  eqMode,
  plotMode,
  lang,
  t,
}: ThermoEquilibriumSvgProps) {
  const chartCopy = t.thermoMatrixBriefing.thermo.chart;

  const { eqCurve, pointSeries } = useMemo(() => {
    const eq = buildEquilibriumCurve(pressureBar, eqMode, 10);
    const pts = eq.map((row) => evaluateThermoPoint(row.tempC, pressureBar));
    return { eqCurve: eq, pointSeries: pts };
  }, [pressureBar, eqMode]);

  const cursorX = mapX(tempC);
  const tempTicks = [350, 450, 550, 650, 750, 850];

  if (plotMode === 'gibbs') {
    const yTop = 52;
    const yBottom = 385;
    const gMin = -130;
    const gMax = 70;
    const mapGibbsY = (val: number): number => {
      const clamped = Math.min(gMax, Math.max(gMin, val));
      return yBottom - ((clamped - gMin) / (gMax - gMin)) * (yBottom - yTop);
    };
    const zeroY = mapGibbsY(0);

    const seriesDefs = [
      {
        id: 'bosch_overall' as const,
        label: 'Bosch (CO₂ + 2 H₂)',
        color: 'var(--accent-primary)',
        crossoverC: 631,
      },
      {
        id: 'rwgs' as const,
        label: 'RWGS (CO₂ + H₂)',
        color: 'var(--accent-thermal)',
        crossoverC: 823,
      },
      {
        id: 'co_hyd' as const,
        label: 'CO + H₂ → C(s) + H₂O',
        color: 'var(--accent-syngas)',
        crossoverC: 674,
      },
      {
        id: 'boudouard' as const,
        label: 'Boudouard (2 CO)',
        color: 'var(--accent-carbon)',
        crossoverC: 701,
      },
      {
        id: 'sabatier' as const,
        label: 'Sabatier (CH₄)',
        color: 'var(--accent-sabatier)',
        crossoverC: 589,
      },
    ];

    const gTicks = [-120, -80, -40, 0, 40];

    return (
      <svg
        viewBox="0 0 920 470"
        data-testid="thermo-chart-svg"
        className="thermo-chart-svg"
        role="img"
        aria-label={chartCopy.gibbsTitle}
      >
        <rect x="0" y="0" width="920" height="470" fill="var(--bg-canvas)" />

        <text x="72" y="28" fill="var(--text-primary)" fontSize="13" fontWeight="700">
          {chartCopy.gibbsTitle}
        </text>

        {/* Optimal Bosch window shading */}
        <rect
          x={mapX(500)}
          y={yTop}
          width={mapX(700) - mapX(500)}
          height={yBottom - yTop}
          fill="var(--surface-primary-soft)"
        />
        <text
          x={(mapX(500) + mapX(700)) / 2}
          y={yTop + 16}
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontSize="10"
          fontWeight="700"
        >
          {chartCopy.optimalWindowLabel}
        </text>

        {/* Y gridlines */}
        {gTicks.map((tick) => {
          const y = mapGibbsY(tick);
          return (
            <g key={tick}>
              <line
                x1={X_LEFT}
                y1={y}
                x2={X_RIGHT}
                y2={y}
                stroke={tick === 0 ? 'var(--border-strong)' : 'var(--border-subtle)'}
                strokeWidth={tick === 0 ? 1.6 : 1}
                strokeDasharray={tick === 0 ? '6 4' : undefined}
              />
              <text
                x={X_LEFT - 8}
                y={y + 4}
                textAnchor="end"
                fill="var(--text-muted)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <text
          x={X_RIGHT - 4}
          y={zeroY - 6}
          textAnchor="end"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          {chartCopy.zeroLineLabel} (kJ/mol)
        </text>

        {/* Y-axis label */}
        <text
          x="18"
          y={(yTop + yBottom) / 2}
          transform={`rotate(-90 18 ${(yTop + yBottom) / 2})`}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="11"
          fontWeight="600"
        >
          {chartCopy.yAxisGibbsLabel}
        </text>

        {/* X ticks */}
        {tempTicks.map((tick) => {
          const x = mapX(tick);
          return (
            <g key={tick}>
              <line
                x1={x}
                y1={yTop}
                x2={x}
                y2={yBottom}
                stroke="var(--border-subtle)"
                strokeOpacity="0.45"
              />
              <text
                x={x}
                y={yBottom + 18}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {tick} °C
              </text>
            </g>
          );
        })}

        {/* Gibbs Curves */}
        {seriesDefs.map((def) => {
          const pts = pointSeries.map((pt) => ({
            x: mapX(pt.tempC),
            y: mapGibbsY(pt.reactions[def.id].dG_kJmol),
          }));
          const crossX = mapX(def.crossoverC);
          return (
            <g key={def.id}>
              <polyline
                points={buildPolyline(pts)}
                fill="none"
                stroke={def.color}
                strokeWidth="2.4"
              />
              <circle
                cx={crossX}
                cy={zeroY}
                r="4"
                fill={def.color}
                stroke="var(--bg-canvas)"
                strokeWidth="1.5"
              />
              <text
                x={crossX}
                y={zeroY + (def.id === 'co_hyd' ? -9 : 14)}
                textAnchor="middle"
                fill={def.color}
                fontSize="9"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {def.crossoverC}°
              </text>
            </g>
          );
        })}

        {/* Cursor Line */}
        <line
          x1={cursorX}
          y1={yTop}
          x2={cursorX}
          y2={yBottom}
          stroke="var(--text-primary)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <rect
          x={Math.min(X_RIGHT - 74, Math.max(X_LEFT, cursorX - 32))}
          y={yTop - 18}
          width="64"
          height="18"
          rx="3"
          fill="var(--accent-primary)"
        />
        <text
          x={Math.min(X_RIGHT - 42, Math.max(X_LEFT + 32, cursorX))}
          y={yTop - 5}
          textAnchor="middle"
          fill="var(--text-on-accent)"
          fontSize="10"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          {tempC} °C
        </text>

        {/* Legend at bottom */}
        <g fontSize="10" fontFamily="var(--font-mono)">
          {seriesDefs.map((def, idx) => {
            const lx = 72 + (idx % 3) * 270;
            const ly = 424 + Math.floor(idx / 3) * 20;
            return (
              <g key={def.id}>
                <line x1={lx} y1={ly} x2={lx + 18} y2={ly} stroke={def.color} strokeWidth="2.5" />
                <text x={lx + 24} y={ly + 4} fill="var(--text-secondary)">
                  {def.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

  // Carbon Fate + Kinetics vs. Coking Risk Strip
  const yTop = 50;
  const yBottom = 278;
  const mapPctY = (pct: number): number => {
    const clamped = Math.min(100, Math.max(0, pct));
    return yBottom - (clamped / 100) * (yBottom - yTop);
  };

  const kTop = 338;
  const kBottom = 428;
  const mapKinY = (pct: number): number => {
    const clamped = Math.min(100, Math.max(0, pct));
    return kBottom - (clamped / 100) * (kBottom - kTop);
  };

  const cPts = eqCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapPctY(pt.cYieldPct) }));
  const ch4Pts = eqCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapPctY(pt.ch4Pct) }));
  const coPts = eqCurve.map((pt) => ({ x: mapX(pt.tempC), y: mapPctY(pt.coPct) }));

  const kinPts = pointSeries.map((pt) => ({ x: mapX(pt.tempC), y: mapKinY(pt.kineticsIndexPct) }));
  const cokingPts = pointSeries.map((pt) => ({ x: mapX(pt.tempC), y: mapKinY(pt.cokingRiskPct) }));

  const pctTicks = [0, 25, 50, 75, 100];

  const currentIdx = Math.min(
    eqCurve.length - 1,
    Math.max(0, Math.round((tempC - TEMP_MIN) / 10)),
  );
  const currentEq = eqCurve[currentIdx];

  return (
    <svg
      viewBox="0 0 920 470"
      data-testid="thermo-chart-svg"
      className="thermo-chart-svg"
      role="img"
      aria-label={chartCopy.fateTitle}
    >
      <rect x="0" y="0" width="920" height="470" fill="var(--bg-canvas)" />

      <text x="72" y="26" fill="var(--text-primary)" fontSize="13" fontWeight="700">
        {chartCopy.fateTitle} ({pressureBar} bar)
      </text>

      {/* Regime zone bands */}
      <rect
        x={mapX(350)}
        y={yTop}
        width={mapX(490) - mapX(350)}
        height={yBottom - yTop}
        fill="var(--surface-thermal-soft)"
      />
      <rect
        x={mapX(500)}
        y={yTop}
        width={mapX(700) - mapX(500)}
        height={yBottom - yTop}
        fill="var(--surface-primary-soft)"
      />
      <text
        x={(mapX(350) + mapX(490)) / 2}
        y={yTop + 16}
        textAnchor="middle"
        fill="var(--accent-sabatier)"
        fontSize="10"
        fontWeight="700"
      >
        {chartCopy.sabatierZoneLabel}
      </text>
      <text
        x={(mapX(500) + mapX(700)) / 2}
        y={yTop + 16}
        textAnchor="middle"
        fill="var(--accent-primary)"
        fontSize="10"
        fontWeight="700"
      >
        {chartCopy.optimalWindowLabel}
      </text>
      <text
        x={(mapX(700) + mapX(850)) / 2}
        y={yTop + 16}
        textAnchor="middle"
        fill="var(--accent-thermal)"
        fontSize="10"
        fontWeight="700"
      >
        {chartCopy.rwgsZoneLabel}
      </text>

      {/* Gridlines & Y labels */}
      {pctTicks.map((tick) => {
        const y = mapPctY(tick);
        return (
          <g key={tick}>
            <line
              x1={X_LEFT}
              y1={y}
              x2={X_RIGHT}
              y2={y}
              stroke="var(--border-subtle)"
              strokeOpacity="0.65"
            />
            <text
              x={X_LEFT - 8}
              y={y + 4}
              textAnchor="end"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      <text
        x="18"
        y={(yTop + yBottom) / 2}
        transform={`rotate(-90 18 ${(yTop + yBottom) / 2})`}
        textAnchor="middle"
        fill="var(--text-secondary)"
        fontSize="11"
        fontWeight="600"
      >
        {chartCopy.yAxisPctLabel}
      </text>

      {tempTicks.map((tick) => {
        const x = mapX(tick);
        return (
          <g key={tick}>
            <line
              x1={x}
              y1={yTop}
              x2={x}
              y2={kBottom}
              stroke="var(--border-subtle)"
              strokeOpacity="0.4"
            />
            <text
              x={x}
              y={yBottom + 16}
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              {tick} °C
            </text>
          </g>
        );
      })}

      {/* Species curves */}
      <polyline points={buildPolyline(cPts)} fill="none" stroke="var(--accent-primary)" strokeWidth="2.8" />
      <polyline points={buildPolyline(ch4Pts)} fill="none" stroke="var(--accent-sabatier)" strokeWidth="2.4" />
      <polyline points={buildPolyline(coPts)} fill="none" stroke="var(--accent-thermal)" strokeWidth="2.4" />

      {/* Bottom strip: Kinetics vs Coking Risk */}
      <text x={X_LEFT} y={kTop - 10} fill="var(--text-primary)" fontSize="11" fontWeight="700">
        {chartCopy.kineticsStripTitle}
      </text>
      <rect
        x={X_LEFT}
        y={kTop}
        width={X_RIGHT - X_LEFT}
        height={kBottom - kTop}
        fill="none"
        stroke="var(--border-subtle)"
      />
      <text x={X_LEFT - 8} y={kTop + 10} textAnchor="end" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
        100%
      </text>
      <text x={X_LEFT - 8} y={kBottom} textAnchor="end" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)">
        0%
      </text>

      <polyline
        points={buildPolyline(kinPts)}
        fill="none"
        stroke="var(--accent-hydrogen)"
        strokeWidth="2.3"
      />
      <polyline
        points={buildPolyline(cokingPts)}
        fill="none"
        stroke="var(--accent-heat)"
        strokeWidth="2.3"
        strokeDasharray="6 3"
      />

      {/* Active Temperature Cursor across both plots */}
      <line
        x1={cursorX}
        y1={yTop}
        x2={cursorX}
        y2={kBottom}
        stroke="var(--text-primary)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <circle cx={cursorX} cy={mapPctY(currentEq.cYieldPct)} r="4.5" fill="var(--accent-primary)" />
      <circle cx={cursorX} cy={mapPctY(currentEq.ch4Pct)} r="4" fill="var(--accent-sabatier)" />
      <circle cx={cursorX} cy={mapPctY(currentEq.coPct)} r="4" fill="var(--accent-thermal)" />

      <rect
        x={Math.min(X_RIGHT - 74, Math.max(X_LEFT, cursorX - 32))}
        y={yTop - 18}
        width="64"
        height="18"
        rx="3"
        fill="var(--accent-primary)"
      />
      <text
        x={Math.min(X_RIGHT - 42, Math.max(X_LEFT + 32, cursorX))}
        y={yTop - 5}
        textAnchor="middle"
        fill="var(--text-on-accent)"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        {tempC} °C
      </text>

      {/* Legend */}
      <g fontSize="10" fontFamily="var(--font-mono)">
        <line x1="72" y1="452" x2="90" y2="452" stroke="var(--accent-primary)" strokeWidth="2.8" />
        <text x="95" y="456" fill="var(--text-secondary)">
          {chartCopy.cSolidSeries} ({formatNumber(currentEq.cYieldPct, lang, 0)}%)
        </text>

        <line x1="260" y1="452" x2="278" y2="452" stroke="var(--accent-sabatier)" strokeWidth="2.4" />
        <text x="283" y="456" fill="var(--text-secondary)">
          {chartCopy.ch4Series} ({formatNumber(currentEq.ch4Pct, lang, 0)}%)
        </text>

        <line x1="445" y1="452" x2="463" y2="452" stroke="var(--accent-thermal)" strokeWidth="2.4" />
        <text x="468" y="456" fill="var(--text-secondary)">
          {chartCopy.coSeries} ({formatNumber(currentEq.coPct, lang, 0)}%)
        </text>

        <line x1="635" y1="452" x2="653" y2="452" stroke="var(--accent-hydrogen)" strokeWidth="2.3" />
        <text x="658" y="456" fill="var(--text-secondary)">
          {chartCopy.kineticsSeries}
        </text>

        <line
          x1="775"
          y1="452"
          x2="793"
          y2="452"
          stroke="var(--accent-heat)"
          strokeWidth="2.3"
          strokeDasharray="4 2"
        />
        <text x="798" y="456" fill="var(--text-secondary)">
          {chartCopy.cokingRiskSeries}
        </text>
      </g>
    </svg>
  );
}
