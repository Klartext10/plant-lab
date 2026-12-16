import type { TumCarbonSimulationOutput } from '../../domain/tumCarbonPhysics';
import type { Language } from '../../domain/types';
import { formatMassFlowKgH } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

export interface TumCarbonMassBalanceChartProps {
  output: TumCarbonSimulationOutput;
  lang: Language;
  t: TranslationDictionary;
}

export function TumCarbonMassBalanceChart({
  output,
  lang,
  t,
}: TumCarbonMassBalanceChartProps) {
  const outCopy = t.tumCarbon.simulator.outputs;
  const { massBalance } = output;

  const co2Bars = [
    {
      key: 'captured',
      label: outCopy.co2CapturedLabel,
      value: massBalance.co2CapturedKgPerHr,
      color: 'var(--accent-thermal)',
    },
    {
      key: 'dry-ice',
      label: outCopy.dryIceLabel,
      value: massBalance.dryIceKgPerHr,
      color: 'var(--accent-syngas)',
    },
    {
      key: 'stored',
      label: outCopy.storedCo2Label,
      value: massBalance.storedCo2KgPerHr,
      color: 'var(--accent-hydrogen)',
    },
    {
      key: 'recycle',
      label: outCopy.recycleSlipLabel,
      value: massBalance.co2RecycleSlipKgPerHr,
      color: 'var(--accent-sabatier)',
    },
    {
      key: 'loss',
      label: outCopy.handlingLossLabel,
      value: massBalance.handlingLossKgPerHr,
      color: 'var(--accent-danger)',
    },
  ];

  const maxCo2 = Math.max(0.01, ...co2Bars.map((item) => item.value));

  const moistureBars = [
    {
      key: 'co2',
      label: outCopy.co2CapturedLabel,
      value: massBalance.co2CapturedKgPerHr,
      color: 'var(--accent-primary)',
    },
    {
      key: 'h2o',
      label: outCopy.h2oCondensateLabel,
      value: massBalance.h2oCondensateKgPerHr,
      color: 'var(--accent-h2o)',
    },
  ];
  const maxMoisture = Math.max(0.01, ...moistureBars.map((item) => item.value));

  return (
    <article className="panel" data-testid="tum-carbon-mass-balance-chart">
      <div className="simulator-section-head">
        <h3 className="simulator-section-title">
          <ChemText text={outCopy.chartTitle} />
        </h3>
      </div>

      <div className="tc-grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
            }}
          >
            <ChemText text={outCopy.chartStreamsTitle} />
          </div>
          {co2Bars.map((item) => {
            const pct = Math.min(100, (item.value / maxCo2) * 100);
            return (
              <div key={item.key} className="tc-bar-row">
                <div className="tc-bar-row__head">
                  <span>
                    <ChemText text={item.label} />
                  </span>
                  <span className="mono tabular-nums">
                    {formatMassFlowKgH(item.value, lang, 2)}
                  </span>
                </div>
                <div className="tc-bar-track">
                  <div
                    className="tc-bar-fill"
                    style={{ width: `${pct.toFixed(1)}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
            }}
          >
            <ChemText text={outCopy.chartMoistureTitle} />
          </div>
          {moistureBars.map((item) => {
            const pct = Math.min(100, (item.value / maxMoisture) * 100);
            return (
              <div key={item.key} className="tc-bar-row">
                <div className="tc-bar-row__head">
                  <span>
                    <ChemText text={item.label} />
                  </span>
                  <span className="mono tabular-nums">
                    {formatMassFlowKgH(item.value, lang, 2)}
                  </span>
                </div>
                <div className="tc-bar-track">
                  <div
                    className="tc-bar-fill"
                    style={{ width: `${pct.toFixed(1)}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
