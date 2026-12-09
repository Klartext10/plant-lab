import type { Language, SimulationOutput } from '../../domain/types';
import { formatEnergyMwhYr, formatMassTonnesYr, formatNumber } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';

export interface MassBalanceChartProps {
  output: SimulationOutput;
  lang: Language;
  t: TranslationDictionary;
}

export function MassBalanceChart({ output, lang, t }: MassBalanceChartProps) {
  const chartCopy = t.plantSimulator.simulator.chart;
  const { annual, energy } = output;

  const totalMassIn = annual.co2InputTonnes + annual.h2InputTonnes;
  const co2Pct = (annual.co2InputTonnes / totalMassIn) * 100;
  const h2Pct = (annual.h2InputTonnes / totalMassIn) * 100;
  const carbonPct = (annual.carbonOutputTonnes / totalMassIn) * 100;
  const h2oPct = (annual.h2oLoopTonnes / totalMassIn) * 100;

  const totalElec = Math.max(1, energy.totalElecMwhYr);
  const elecPemPct = (energy.electrolyzerMwhYr / totalElec) * 100;
  const elecCapturePct = (energy.captureElecMwhYr / totalElec) * 100;
  const elecBopPct = (energy.boschBopMwhYr / totalElec) * 100;

  const barMaxWidth = 280;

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

        {/* Input stacked bar */}
        <text x="20" y="54" fill="var(--text-secondary)" fontSize="11" fontWeight="600">
          Input: {formatMassTonnesYr(totalMassIn, lang, 1)}
        </text>
        <rect
          x="20"
          y="62"
          width={(co2Pct / 100) * barMaxWidth}
          height="26"
          rx="3"
          fill="var(--accent-primary)"
        />
        <rect
          x={20 + (co2Pct / 100) * barMaxWidth}
          y="62"
          width={Math.max(6, (h2Pct / 100) * barMaxWidth)}
          height="26"
          rx="3"
          fill="var(--accent-hydrogen)"
        />

        {/* Output stacked bar */}
        <text x="20" y="114" fill="var(--text-secondary)" fontSize="11" fontWeight="600">
          Output: {formatMassTonnesYr(annual.carbonOutputTonnes + annual.h2oLoopTonnes, lang, 1)}
        </text>
        <rect
          x="20"
          y="122"
          width={(carbonPct / 100) * barMaxWidth}
          height="26"
          rx="3"
          fill="var(--accent-carbon)"
        />
        <rect
          x={20 + (carbonPct / 100) * barMaxWidth}
          y="122"
          width={(h2oPct / 100) * barMaxWidth}
          height="26"
          rx="3"
          fill="var(--accent-h2o)"
        />

        {/* Legend for mass chart */}
        <g fontSize="10" fontFamily="var(--font-mono)">
          <rect x="20" y="168" width="10" height="10" rx="2" fill="var(--accent-primary)" />
          <text x="35" y="177" fill="var(--text-secondary)">
            {chartCopy.legendCo2} ({formatNumber(co2Pct, lang, 1)}%)
          </text>

          <rect x="165" y="168" width="10" height="10" rx="2" fill="var(--accent-hydrogen)" />
          <text x="180" y="177" fill="var(--text-secondary)">
            {chartCopy.legendH2} ({formatNumber(h2Pct, lang, 1)}%)
          </text>

          <rect x="20" y="192" width="10" height="10" rx="2" fill="var(--accent-carbon)" />
          <text x="35" y="201" fill="var(--text-secondary)">
            {chartCopy.legendCarbon} ({formatNumber(carbonPct, lang, 1)}%)
          </text>

          <rect x="165" y="192" width="10" height="10" rx="2" fill="var(--accent-h2o)" />
          <text x="180" y="201" fill="var(--text-secondary)">
            {chartCopy.legendH2o} ({formatNumber(h2oPct, lang, 1)}%)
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

        {/* Horizontal bars for energy subsystems */}
        <g fontSize="11">
          <text x="364" y="76" fill="var(--text-secondary)" fontWeight="600">
            PEM H₂ ({formatNumber(elecPemPct, lang, 1)}%)
          </text>
          <rect x="364" y="83" width="290" height="14" rx="3" fill="var(--bg-surface-2)" />
          <rect
            x="364"
            y="83"
            width={Math.max(4, (elecPemPct / 100) * 290)}
            height="14"
            rx="3"
            fill="var(--accent-hydrogen)"
          />
          <text
            x="654"
            y="76"
            textAnchor="end"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            {formatEnergyMwhYr(energy.electrolyzerMwhYr, lang, 0)}
          </text>

          <text x="364" y="124" fill="var(--text-secondary)" fontWeight="600">
            Bosch BoP ({formatNumber(elecBopPct, lang, 1)}%)
          </text>
          <rect x="364" y="131" width="290" height="14" rx="3" fill="var(--bg-surface-2)" />
          <rect
            x="364"
            y="131"
            width={Math.max(4, (elecBopPct / 100) * 290)}
            height="14"
            rx="3"
            fill="var(--accent-syngas)"
          />
          <text
            x="654"
            y="124"
            textAnchor="end"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            {formatEnergyMwhYr(energy.boschBopMwhYr, lang, 0)}
          </text>

          <text x="364" y="172" fill="var(--text-secondary)" fontWeight="600">
            CO₂ Capture ({formatNumber(elecCapturePct, lang, 1)}%)
          </text>
          <rect x="364" y="179" width="290" height="14" rx="3" fill="var(--bg-surface-2)" />
          <rect
            x="364"
            y="179"
            width={Math.max(4, (elecCapturePct / 100) * 290)}
            height="14"
            rx="3"
            fill="var(--accent-primary)"
          />
          <text
            x="654"
            y="172"
            textAnchor="end"
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            {formatEnergyMwhYr(energy.captureElecMwhYr, lang, 0)}
          </text>
        </g>
      </svg>
    </div>
  );
}
