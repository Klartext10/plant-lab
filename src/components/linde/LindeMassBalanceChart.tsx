import type { Language } from '../../domain/types';
import { formatEnergyMwhYr, formatMassTonnesYr, formatNumber } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import type { LindeProcessMode, LindeSimulationOutput } from '../../utils/lindePhysics';

export interface LindeMassBalanceChartProps {
  mode: LindeProcessMode;
  output: LindeSimulationOutput;
  lang: Language;
  t: TranslationDictionary;
}

export function LindeMassBalanceChart({ mode, output, lang, t }: LindeMassBalanceChartProps) {
  const chartCopy = t.linde.simulator.chart;
  const { annual, energy } = output;

  const totalAir = Math.max(1, annual.airFeedTonnesYr);
  const liquidPct = (annual.totalLiquidProductTonnesYr / totalAir) * 100;
  const returnPct = (annual.returnGasTonnesYr / totalAir) * 100;

  const totalElec = Math.max(1, energy.totalElecMwhYr);
  const compPct = (energy.compressorElecMwhYr / totalElec) * 100;
  const precoolPct = (energy.precoolerElecMwhYr / totalElec) * 100;
  const bopPct = (energy.bopElecMwhYr / totalElec) * 100;

  const barMaxWidth = 280;

  const loxShare =
    mode === 'double-linde' ? (annual.loxTonnesYr / totalAir) * barMaxWidth : 0;
  const linShare =
    mode === 'double-linde' ? (annual.linTonnesYr / totalAir) * barMaxWidth : 0;
  const arShare =
    mode === 'double-linde' ? Math.max(2, (annual.arTonnesYr / totalAir) * barMaxWidth) : 0;
  const simpleLiquidWidth =
    mode === 'simple-linde' ? Math.max(8, (liquidPct / 100) * barMaxWidth) : 0;
  const totalProductBarWidth =
    mode === 'double-linde' ? loxShare + linShare + arShare : simpleLiquidWidth;

  return (
    <div className="panel">
      <div className="simulator-section-head">
        <h2 className="simulator-section-title">{chartCopy.title}</h2>
        <span className="badge">{chartCopy.massInOutSubtitle}</span>
      </div>

      <svg
        viewBox="0 0 680 235"
        className="sim-chart-svg"
        role="img"
        aria-label={chartCopy.title}
      >
        <rect x="0" y="0" width="680" height="235" fill="var(--bg-canvas)" />

        {/* Left Column: Mass Conservation Input vs Output */}
        <text x="20" y="28" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {chartCopy.massInOutSubtitle}
        </text>

        {/* Input stacked bar (Air composition N2 / O2 / Ar) */}
        <text x="20" y="54" fill="var(--text-secondary)" fontSize="11" fontWeight="600">
          Input: {formatMassTonnesYr(annual.airFeedTonnesYr, lang, 0)}
        </text>
        <rect
          x="20"
          y="62"
          width={0.7556 * barMaxWidth}
          height="26"
          rx="3"
          fill="var(--accent-primary)"
        />
        <rect
          x={20 + 0.7556 * barMaxWidth}
          y="62"
          width={0.2316 * barMaxWidth}
          height="26"
          rx="3"
          fill="var(--accent-h2o)"
        />
        <rect
          x={20 + (0.7556 + 0.2316) * barMaxWidth}
          y="62"
          width={Math.max(4, 0.0128 * barMaxWidth)}
          height="26"
          rx="3"
          fill="var(--accent-syngas)"
        />

        {/* Output stacked bar */}
        <text x="20" y="114" fill="var(--text-secondary)" fontSize="11" fontWeight="600">
          Output: {formatMassTonnesYr(annual.totalLiquidProductTonnesYr + annual.returnGasTonnesYr, lang, 0)}
        </text>
        {mode === 'double-linde' ? (
          <>
            <rect x="20" y="122" width={linShare} height="26" rx="3" fill="var(--accent-primary)" />
            <rect
              x={20 + linShare}
              y="122"
              width={loxShare}
              height="26"
              rx="3"
              fill="var(--accent-h2o)"
            />
            <rect
              x={20 + linShare + loxShare}
              y="122"
              width={arShare}
              height="26"
              rx="3"
              fill="var(--accent-syngas)"
            />
          </>
        ) : (
          <rect
            x="20"
            y="122"
            width={simpleLiquidWidth}
            height="26"
            rx="3"
            fill="var(--accent-h2o)"
          />
        )}
        <rect
          x={20 + totalProductBarWidth}
          y="122"
          width={Math.max(0, barMaxWidth - totalProductBarWidth)}
          height="26"
          rx="3"
          fill="var(--accent-carbon)"
          fillOpacity="0.6"
        />

        {/* Legend for mass chart */}
        <g fontSize="10" fontFamily="var(--font-mono)">
          <rect x="20" y="168" width="10" height="10" rx="2" fill="var(--accent-primary)" />
          <text x="35" y="177" fill="var(--text-secondary)">
            {mode === 'double-linde' ? chartCopy.legendLin : 'N₂ (75,6 %)'}
          </text>

          <rect x="165" y="168" width="10" height="10" rx="2" fill="var(--accent-h2o)" />
          <text x="180" y="177" fill="var(--text-secondary)">
            {mode === 'double-linde'
              ? `${chartCopy.legendLox} (${formatNumber(liquidPct, lang, 1)}%)`
              : `${chartCopy.legendLiquidAir} (${formatNumber(liquidPct, lang, 1)}%)`}
          </text>

          <rect x="20" y="192" width="10" height="10" rx="2" fill="var(--accent-syngas)" />
          <text x="35" y="201" fill="var(--text-secondary)">
            {chartCopy.legendAr} (1,28 %)
          </text>

          <rect x="165" y="192" width="10" height="10" rx="2" fill="var(--accent-carbon)" />
          <text x="180" y="201" fill="var(--text-secondary)">
            {chartCopy.legendReturnGas} ({formatNumber(returnPct, lang, 1)}%)
          </text>
        </g>

        {/* Vertical divider */}
        <line x1="340" y1="18" x2="340" y2="218" stroke="var(--border-subtle)" strokeWidth="1" />

        {/* Right Column: Electrical Energy Breakdown */}
        <text x="364" y="28" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {chartCopy.energyBreakdownSubtitle}
        </text>
        <text
          x="364"
          y="48"
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          Σ {formatEnergyMwhYr(energy.totalElecMwhYr, lang, 0)}
        </text>

        <g fontSize="11">
          <text x="364" y="76" fill="var(--text-secondary)" fontWeight="600">
            {chartCopy.elecCompressor} ({formatNumber(compPct, lang, 1)}%)
          </text>
          <rect x="364" y="83" width="290" height="14" rx="3" fill="var(--bg-surface-2)" />
          <rect
            x="364"
            y="83"
            width={Math.max(4, (compPct / 100) * 290)}
            height="14"
            rx="3"
            fill="var(--accent-thermal)"
          />
          <text
            x="654"
            y="76"
            textAnchor="end"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            {formatEnergyMwhYr(energy.compressorElecMwhYr, lang, 0)}
          </text>

          <text x="364" y="124" fill="var(--text-secondary)" fontWeight="600">
            {chartCopy.elecPrecooler} ({formatNumber(precoolPct, lang, 1)}%)
          </text>
          <rect x="364" y="131" width="290" height="14" rx="3" fill="var(--bg-surface-2)" />
          <rect
            x="364"
            y="131"
            width={precoolPct > 0 ? Math.max(4, (precoolPct / 100) * 290) : 0}
            height="14"
            rx="3"
            fill="var(--accent-primary)"
          />
          <text
            x="654"
            y="124"
            textAnchor="end"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            {formatEnergyMwhYr(energy.precoolerElecMwhYr, lang, 0)}
          </text>

          <text x="364" y="172" fill="var(--text-secondary)" fontWeight="600">
            {chartCopy.elecBop} ({formatNumber(bopPct, lang, 1)}%)
          </text>
          <rect x="364" y="179" width="290" height="14" rx="3" fill="var(--bg-surface-2)" />
          <rect
            x="364"
            y="179"
            width={Math.max(4, (bopPct / 100) * 290)}
            height="14"
            rx="3"
            fill="var(--accent-syngas)"
          />
          <text
            x="654"
            y="172"
            textAnchor="end"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            {formatEnergyMwhYr(energy.bopElecMwhYr, lang, 0)}
          </text>
        </g>
      </svg>
    </div>
  );
}
