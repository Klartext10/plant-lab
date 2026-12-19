import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Pause,
  Play,
} from 'lucide-react';
import { useTumCarbon } from '../../context/TumCarbonContext';
import {
  TUM_CARBON_REFERENCE_MODEL,
  getTumCarbonStageById,
} from '../../domain/tumCarbonModel';
import {
  TUM_CARBON_PRESETS,
  computeAirMoistureKgPerKgDryAir,
} from '../../domain/tumCarbonPhysics';
import {
  getTumCarbonTeamById,
  type TumCarbonTeamId,
} from '../../domain/tumCarbonTeams';
import type { Language } from '../../domain/types';
import {
  formatInteger,
  formatMassFlowKgH,
  formatNumber,
  formatPercent,
  formatTemperatureC,
} from '../../i18n/formatters';
import { copyTextToClipboard } from '../../state/clipboard';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';
import {
  TUM_CARBON_STREAM_COLORS,
  TumCarbonPidSvg,
} from '../../components/tumCarbon/TumCarbonPidSvg';
import { TumCarbonSimulatorView } from './TumCarbonSimulatorView';
import { TumCarbonThermoView } from './TumCarbonThermoView';
import '../../components/plant/plant.css';
import '../../components/tumCarbon/tumCarbon.css';

function formatBound(value: number, lang: Language): string {
  return Number.isInteger(value) ? formatNumber(value, lang, 0) : formatNumber(value, lang, 1);
}

function formatTempWindow(
  windowC: readonly [number, number] | null,
  lang: Language,
  tbdLabel: string,
): string {
  if (!windowC) return tbdLabel;
  return `${formatBound(windowC[0], lang)} … ${formatTemperatureC(windowC[1], lang, Number.isInteger(windowC[1]) ? 0 : 1)}`;
}

function formatPressureWindow(
  windowBar: readonly [number, number] | null,
  lang: Language,
  tbdLabel: string,
): string {
  if (!windowBar) return tbdLabel;
  return `${formatBound(windowBar[0], lang)} … ${formatBound(windowBar[1], lang)} bar`;
}

function CopySummaryButton({ text, testId }: { text: string; testId: string }) {
  const { t } = useWorkbench();
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyCopy = t.tumCarbon.departments;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(text);
    setStatus(ok ? 'copied' : 'failed');
    window.setTimeout(() => setStatus('idle'), 2400);
  };

  return (
    <button type="button" className="btn btn--primary" data-testid={testId} onClick={handleCopy}>
      {status === 'copied' ? (
        <Check size={15} aria-hidden="true" />
      ) : (
        <ClipboardCopy size={15} aria-hidden="true" />
      )}
      <span>
        {status === 'copied'
          ? copyCopy.copiedLabel
          : status === 'failed'
            ? copyCopy.copyFailedLabel
            : copyCopy.copySummaryLabel}
      </span>
    </button>
  );
}

function SharedPidCard({ title, intro }: { title: string; intro: string }) {
  const { lang, t } = useWorkbench();
  const {
    output,
    selectedStageId,
    setSelectedStageId,
    highlightedStreamId,
    toggleStreamHighlight,
    isFlowRunning,
    setFlowRunning,
  } = useTumCarbon();
  const copy = t.tumCarbon;
  const selectedStage = getTumCarbonStageById(selectedStageId);
  const selectedStageCopy = copy.pathway.stages[selectedStage.id];
  const stageStreams = output.streams.filter(
    (s) => s.fromStage === selectedStage.id || s.toStage === selectedStage.id,
  );

  return (
    <article className="panel">
      <div className="tc-card-head">
        <div>
          <h2 className="tc-section__heading">
            <ChemText text={title} />
          </h2>
          <p className="tc-section__intro" style={{ marginTop: '4px' }}>
            <ChemText text={intro} />
          </p>
        </div>
        <button
          type="button"
          className="btn"
          data-testid="tc-team-flow-toggle"
          aria-pressed={isFlowRunning}
          onClick={() => setFlowRunning(!isFlowRunning)}
        >
          {isFlowRunning ? (
            <Pause size={14} aria-hidden="true" />
          ) : (
            <Play size={14} aria-hidden="true" />
          )}
          <span>{isFlowRunning ? copy.pid.flowPauseLabel : copy.pid.flowPlayLabel}</span>
        </button>
      </div>

      <div className="pid-toolbar" style={{ marginTop: '12px' }}>
        <div className="tc-pill-list" role="group" aria-label={copy.pid.streamsFilterLabel}>
          <button
            type="button"
            className="btn"
            aria-pressed={highlightedStreamId === null}
            onClick={() => toggleStreamHighlight(null)}
          >
            {copy.pid.allStreamsLabel}
          </button>
          {(Object.keys(copy.pid.streams) as Array<keyof typeof copy.pid.streams>).map(
            (streamId) => (
              <button
                key={streamId}
                type="button"
                className="btn"
                aria-pressed={highlightedStreamId === streamId}
                style={{
                  borderColor:
                    highlightedStreamId === streamId
                      ? TUM_CARBON_STREAM_COLORS[streamId]
                      : undefined,
                }}
                onClick={() => toggleStreamHighlight(streamId)}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '999px',
                    backgroundColor: TUM_CARBON_STREAM_COLORS[streamId],
                    display: 'inline-block',
                  }}
                />
                <span>
                  <ChemText text={copy.pid.streams[streamId].shortLabel} />
                </span>
              </button>
            ),
          )}
        </div>
      </div>

      <div className="pid-canvas-wrap" style={{ marginTop: '12px' }}>
        <TumCarbonPidSvg
          streams={output.streams}
          selectedStageId={selectedStageId}
          onSelectStage={setSelectedStageId}
          highlightedStreamId={highlightedStreamId}
          onToggleStreamHighlight={toggleStreamHighlight}
          isFlowAnimated={isFlowRunning}
          dryIceYieldPct={output.cryo.dryIceYieldPct}
          lang={lang}
          t={t}
        />
      </div>

      <div className="tc-mini-inspector" data-testid="tc-team-stage-inspector">
        <div className="tc-mini-inspector__head">
          <span className="badge badge--syngas mono">{selectedStage.tag}</span>
          <strong>
            <ChemText text={selectedStageCopy.name} />
          </strong>
          <span className="mono tc-mini-inspector__meta">
            {formatTempWindow(selectedStage.temperatureWindowC, lang, copy.overview.tbdLabel)} ·{' '}
            {formatPressureWindow(selectedStage.pressureWindowBar, lang, copy.overview.tbdLabel)}
          </span>
        </div>
        <div className="tc-pill-list" style={{ marginTop: '8px' }}>
          {stageStreams.map((stream) => (
            <span key={stream.id} className="badge badge--neutral mono">
              <ChemText text={copy.pid.streams[stream.id].shortLabel} />:{' '}
              {formatMassFlowKgH(
                stream.massFlowKgPerHr,
                lang,
                stream.massFlowKgPerHr >= 100 ? 0 : 2,
              )}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function ManagementBoardWorkspace() {
  const { output } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const mb = t.tumCarbon.departments.managementBoard;
  const ov = t.tumCarbon.overview;

  const summaryText = [
    mb.exportHeadingLine,
    `${t.tumCarbon.kpi.captureRateLabel}: ${formatMassFlowKgH(output.massBalance.co2CapturedKgPerHr, lang, 2)}`,
    `${mb.annualRemovalLabel}: ${formatNumber(output.annual.storedCo2TonnesYr, lang, 1)} t CO₂/a`,
    `${mb.netRemovalEfficiencyLabel}: ${formatPercent(output.emissions.netRemovalEfficiencyPct, lang, 1)}`,
    `${mb.climateTargetLabel}: 250 ppm CO₂`,
    `${mb.cdrFramingTitle}: ${mb.cdrFramingBody}`,
  ].join('\n');

  return (
    <div className="tc-workspace-stack" data-testid="tum-carbon-workspace-management-board">
      <section className="panel">
        <h2 className="tc-section__heading">{mb.kpisHeading}</h2>
        <div className="tc-metric-grid" style={{ marginTop: '12px' }}>
          <MetricCard
            label={t.tumCarbon.kpi.captureRateLabel}
            value={formatMassFlowKgH(output.massBalance.co2CapturedKgPerHr, lang, 2)}
            subtext={t.tumCarbon.kpi.referenceTag}
          />
          <MetricCard
            label={mb.annualRemovalLabel}
            value={`${formatNumber(output.annual.storedCo2TonnesYr, lang, 1)} t/a`}
            subtext="CO₂(s)"
          />
          <MetricCard
            label={mb.netRemovalEfficiencyLabel}
            value={formatPercent(output.emissions.netRemovalEfficiencyPct, lang, 1)}
            tone={output.emissions.isNetCo2Negative ? 'positive' : 'danger'}
          />
          <MetricCard
            label={mb.climateTargetLabel}
            value="250 ppm CO₂"
            subtext="tumcarbon.com/about"
          />
        </div>
      </section>

      <div className="tc-workspace-grid-2">
        <article className="panel">
          <h2 className="tc-section__heading">
            <ChemText text={mb.cdrFramingTitle} />
          </h2>
          <p className="tc-section__intro" style={{ marginTop: '8px' }}>
            <ChemText text={mb.cdrFramingBody} />
          </p>
          <ul className="tc-subteam-card__list" style={{ marginTop: '12px' }}>
            {mb.cdrPoints.map((point) => (
              <li key={point}>
                <ChemText text={point} />
              </li>
            ))}
          </ul>
        </article>

        <article className="panel">
          <div className="tc-card-head">
            <div>
              <h2 className="tc-section__heading">{mb.exportTitle}</h2>
              <p className="tc-section__intro" style={{ marginTop: '4px' }}>
                <ChemText text={mb.exportIntro} />
              </p>
            </div>
            <CopySummaryButton text={summaryText} testId="tc-mb-copy-summary" />
          </div>
          <pre className="tc-export-box mono" data-testid="tc-mb-export-preview">
            {summaryText}
          </pre>
        </article>
      </div>

      <article className="panel">
        <h2 className="tc-section__heading">{mb.horizonsTitle}</h2>
        <div className="tc-workspace-grid-3" style={{ marginTop: '12px' }}>
          {TUM_CARBON_REFERENCE_MODEL.scaleHorizons.map((horizon) => {
            const hCopy = ov.horizons[horizon.id];
            return (
              <div key={horizon.id} className="tc-kv-item">
                <dt>{hCopy.title}</dt>
                <dd>
                  <ChemText text={hCopy.summary} />
                </dd>
                <div style={{ marginTop: '6px' }}>
                  <span
                    className={`badge ${horizon.isPlaceholder ? 'badge--thermal' : 'badge--syngas'}`}
                  >
                    {horizon.isPlaceholder ? ov.tbdLabel : '250 ppm CO₂'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </article>
    </div>
  );
}

function OperationsTeamWorkspace() {
  const { inputs, output, applyPreset } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const ops = t.tumCarbon.departments.operationsTeam;
  const ov = t.tumCarbon.overview;

  const fundingSlots = TUM_CARBON_REFERENCE_MODEL.designPlaceholders.filter(
    (slot) => slot.id === 'project-funding-budget' || slot.id === 'storage-verification-horizon',
  );

  const factSheetText = [
    ops.exportHeadingLine,
    `${ops.presetSwitchLabel}: ${t.tumCarbon.simulator.presets[inputs.presetId].name}`,
    `${t.tumCarbon.kpi.captureRateLabel}: ${formatMassFlowKgH(output.massBalance.co2CapturedKgPerHr, lang, 2)}`,
    `${t.tumCarbon.departments.managementBoard.annualRemovalLabel}: ${formatNumber(output.annual.storedCo2TonnesYr, lang, 1)} t CO₂/a`,
    `${t.tumCarbon.kpi.energyLabel}: ${formatNumber(output.energy.totalElecKw, lang, 2)} kW`,
    `${t.tumCarbon.departments.managementBoard.netRemovalEfficiencyLabel}: ${formatPercent(output.emissions.netRemovalEfficiencyPct, lang, 1)}`,
    ...fundingSlots.map((slot) => `${ov.designSlots[slot.id].label}: ${ov.tbdLabel} (${slot.unit})`),
  ].join('\n');

  return (
    <div className="tc-workspace-stack" data-testid="tum-carbon-workspace-operations-team">
      <section className="panel">
        <h2 className="tc-section__heading">{ops.pillarsTitle}</h2>
        <div className="tc-workspace-grid-3" style={{ marginTop: '12px' }}>
          {ops.pillars.map((pillar) => (
            <div key={pillar.title} className="tc-kv-item">
              <dt>{pillar.title}</dt>
              <dd>
                <ChemText text={pillar.body} />
              </dd>
            </div>
          ))}
        </div>
      </section>

      <article className="panel">
        <div className="tc-card-head">
          <div>
            <h2 className="tc-section__heading">{ops.sponsorTitle}</h2>
            <p className="tc-section__intro" style={{ marginTop: '4px' }}>
              <ChemText text={ops.sponsorIntro} />
            </p>
          </div>
          <CopySummaryButton text={factSheetText} testId="tc-ops-copy-summary" />
        </div>

        <div className="tc-pill-list" style={{ marginTop: '12px' }} role="group" aria-label={ops.presetSwitchLabel}>
          {TUM_CARBON_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="btn"
              data-testid={`tc-ops-preset-${preset.id}`}
              aria-pressed={inputs.presetId === preset.id}
              onClick={() => applyPreset(preset.id)}
            >
              {t.tumCarbon.simulator.presets[preset.id].name}
            </button>
          ))}
        </div>

        <div className="tc-metric-grid" style={{ marginTop: '14px' }}>
          <MetricCard
            label={t.tumCarbon.kpi.captureRateLabel}
            value={formatMassFlowKgH(output.massBalance.co2CapturedKgPerHr, lang, 2)}
          />
          <MetricCard
            label={t.tumCarbon.departments.managementBoard.annualRemovalLabel}
            value={`${formatNumber(output.annual.storedCo2TonnesYr, lang, 1)} t/a`}
          />
          <MetricCard
            label={t.tumCarbon.kpi.energyLabel}
            value={`${formatNumber(output.energy.totalElecKw, lang, 2)} kW`}
          />
          <MetricCard
            label={t.tumCarbon.departments.managementBoard.netRemovalEfficiencyLabel}
            value={formatPercent(output.emissions.netRemovalEfficiencyPct, lang, 1)}
            tone={output.emissions.isNetCo2Negative ? 'positive' : 'danger'}
          />
        </div>

        <pre className="tc-export-box mono" style={{ marginTop: '12px' }}>
          {factSheetText}
        </pre>
      </article>

      <div className="tc-workspace-grid-2">
        <article className="panel">
          <h2 className="tc-section__heading">{ops.fundingSlotsTitle}</h2>
          <dl className="tc-kv-list" style={{ marginTop: '12px' }}>
            {fundingSlots.map((slot) => (
              <div key={slot.id} className="tc-kv-item">
                <dt>{ov.designSlots[slot.id].label}</dt>
                <dd className="mono">
                  {ov.tbdLabel} · {slot.unit}
                </dd>
                <dd style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  <ChemText text={ov.designSlots[slot.id].placeholderHint} />
                </dd>
              </div>
            ))}
          </dl>
        </article>

        <article className="panel">
          <h2 className="tc-section__heading">{ops.recruitingTitle}</h2>
          <ul className="tc-subteam-card__list" style={{ marginTop: '12px' }}>
            {ops.recruitingFacts.map((fact) => (
              <li key={fact}>
                <ChemText text={fact} />
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}

function SorbentDevelopmentWorkspace() {
  const { inputs, output, updateInput } = useTumCarbon();
  const { setActiveTumCarbonTab, lang, t } = useWorkbench();
  const srb = t.tumCarbon.departments.sorbentDevelopment;
  const ctrl = t.tumCarbon.simulator.controls;

  const moistureKgPerKg = computeAirMoistureKgPerKgDryAir(
    inputs.ambientTempC,
    inputs.relativeHumidityPct,
  );

  return (
    <div className="tc-workspace-stack" data-testid="tum-carbon-workspace-sorbent-development">
      <div className="tc-workspace-grid-2">
        <article className="panel">
          <h2 className="tc-section__heading">{srb.controlsTitle}</h2>
          <p className="tc-section__intro" style={{ marginTop: '4px' }}>
            <ChemText text={srb.controlsIntro} />
          </p>

          <div className="tc-slider-stack" style={{ marginTop: '14px' }}>
            <label className="tc-slider-field">
              <span className="tc-slider-field__head">
                <span>
                  <ChemText text={ctrl.ambientCo2Label} />
                </span>
                <span className="mono">{formatInteger(inputs.ambientCo2Ppm, lang)} ppm</span>
              </span>
              <input
                type="range"
                min={250}
                max={1000}
                step={5}
                value={inputs.ambientCo2Ppm}
                data-testid="tc-srb-ambient-co2"
                onChange={(e) => updateInput({ ambientCo2Ppm: Number(e.target.value) })}
              />
            </label>

            <label className="tc-slider-field">
              <span className="tc-slider-field__head">
                <span>
                  <ChemText text={ctrl.ambientTempLabel} />
                </span>
                <span className="mono">{formatTemperatureC(inputs.ambientTempC, lang, 0)}</span>
              </span>
              <input
                type="range"
                min={-10}
                max={40}
                step={1}
                value={inputs.ambientTempC}
                data-testid="tc-srb-ambient-temp"
                onChange={(e) => updateInput({ ambientTempC: Number(e.target.value) })}
              />
            </label>

            <label className="tc-slider-field">
              <span className="tc-slider-field__head">
                <span>
                  <ChemText text={ctrl.relativeHumidityLabel} />
                </span>
                <span className="mono">{formatPercent(inputs.relativeHumidityPct, lang, 0)}</span>
              </span>
              <input
                type="range"
                min={10}
                max={95}
                step={1}
                value={inputs.relativeHumidityPct}
                data-testid="tc-srb-rh"
                onChange={(e) => updateInput({ relativeHumidityPct: Number(e.target.value) })}
              />
            </label>

            <label className="tc-slider-field">
              <span className="tc-slider-field__head">
                <span>
                  <ChemText text={ctrl.dacEffLabel} />
                </span>
                <span className="mono">{formatPercent(inputs.dacCaptureEfficiencyPct, lang, 0)}</span>
              </span>
              <input
                type="range"
                min={30}
                max={95}
                step={1}
                value={inputs.dacCaptureEfficiencyPct}
                data-testid="tc-srb-efficiency"
                onChange={(e) => updateInput({ dacCaptureEfficiencyPct: Number(e.target.value) })}
              />
            </label>

            <label className="tc-slider-field">
              <span className="tc-slider-field__head">
                <span>
                  <ChemText text={ctrl.desorptionHeatLabel} />
                </span>
                <span className="mono">
                  {formatNumber(inputs.desorptionHeatMwhPerTCo2, lang, 2)} MWh_th/t CO₂
                </span>
              </span>
              <input
                type="range"
                min={1.0}
                max={3.5}
                step={0.05}
                value={inputs.desorptionHeatMwhPerTCo2}
                data-testid="tc-srb-desorption-heat"
                onChange={(e) =>
                  updateInput({ desorptionHeatMwhPerTCo2: Number(e.target.value) })
                }
              />
            </label>
          </div>
        </article>

        <article className="panel">
          <div className="tc-card-head">
            <h2 className="tc-section__heading">
              <ChemText text={srb.diagnosticsTitle} />
            </h2>
            <button
              type="button"
              className="btn"
              onClick={() => setActiveTumCarbonTab('simulator')}
            >
              <span>{srb.openSimulatorLabel}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="tc-metric-grid tc-metric-grid--2" style={{ marginTop: '12px' }}>
            <MetricCard
              label={srb.moistureContentLabel}
              value={`${formatNumber(moistureKgPerKg * 1000, lang, 1)} g/kg`}
              subtext="H₂O / Luft (tr.)"
            />
            <MetricCard
              label={srb.airToCo2Label}
              value={`${formatNumber(output.massBalance.airToCo2MassRatio, lang, 0)} : 1`}
              subtext="kg Luft / kg CO₂"
            />
            <MetricCard
              label={srb.condensateLoadLabel}
              value={formatMassFlowKgH(output.massBalance.h2oCondensateKgPerHr, lang, 2)}
              subtext="H₂O"
            />
            <MetricCard
              label={srb.desorptionHeatLabel}
              value={`${formatNumber(output.energy.desorptionThermalKw, lang, 2)} kW_th`}
              subtext={formatTemperatureC(inputs.desorptionTempC, lang, 0)}
            />
          </div>
        </article>
      </div>

      <SharedPidCard title={srb.pidFocusTitle} intro={srb.pidFocusIntro} />
    </div>
  );
}

function ProcessTeamWorkspace() {
  const { output } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const prc = t.tumCarbon.departments.processTeam;
  const ov = t.tumCarbon.overview;

  const stageFlowMap: Record<string, number> = {
    'dac-intake': output.massBalance.dryAirKgPerHr,
    'co2-separation': output.massBalance.co2CapturedKgPerHr + output.massBalance.h2oCondensateKgPerHr,
    'dry-ice-capture': output.massBalance.dryIceKgPerHr,
    'permanent-storage': output.massBalance.storedCo2KgPerHr,
  };

  return (
    <div className="tc-workspace-stack" data-testid="tum-carbon-workspace-process-team">
      <SharedPidCard title={prc.pidTitle} intro={prc.pidIntro} />

      <article className="panel">
        <h2 className="tc-section__heading">{prc.envelopeTitle}</h2>
        <p className="tc-section__intro" style={{ marginTop: '4px' }}>
          <ChemText text={prc.envelopeIntro} />
        </p>

        <div className="tc-table-wrap" style={{ marginTop: '12px' }}>
          <table className="tc-data-table">
            <thead>
              <tr>
                <th>{prc.colTag}</th>
                <th>{prc.colStage}</th>
                <th>{prc.colTemp}</th>
                <th>{prc.colPressure}</th>
                <th>{prc.colFlow}</th>
                <th>{prc.colHook}</th>
              </tr>
            </thead>
            <tbody>
              {TUM_CARBON_REFERENCE_MODEL.pathwayStages.map((stage) => (
                <tr key={stage.id}>
                  <td className="mono" style={{ color: '#be1522', fontWeight: 700 }}>
                    {stage.tag}
                  </td>
                  <td>
                    <ChemText text={t.tumCarbon.pathway.stages[stage.id].name} />
                  </td>
                  <td className="mono">
                    {formatTempWindow(stage.temperatureWindowC, lang, ov.tbdLabel)}
                  </td>
                  <td className="mono">
                    {formatPressureWindow(stage.pressureWindowBar, lang, ov.tbdLabel)}
                  </td>
                  <td className="mono">
                    {formatMassFlowKgH(
                      stageFlowMap[stage.id] ?? 0,
                      lang,
                      (stageFlowMap[stage.id] ?? 0) >= 100 ? 0 : 2,
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    <ChemText text={prc.cadHookNote} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <article className="panel">
        <h2 className="tc-section__heading" style={{ marginBottom: '12px' }}>
          {prc.simulatorTitle}
        </h2>
        <TumCarbonSimulatorView />
      </article>
    </div>
  );
}

function StorageTeamWorkspace() {
  const { output } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const stg = t.tumCarbon.departments.storageTeam;

  return (
    <div className="tc-workspace-stack" data-testid="tum-carbon-workspace-storage-team">
      <div className="tc-workspace-grid-2">
        <article className="panel">
          <h2 className="tc-section__heading">{stg.balanceTitle}</h2>
          <div className="tc-metric-grid tc-metric-grid--2" style={{ marginTop: '12px' }}>
            <MetricCard
              label={stg.storedRateLabel}
              value={formatMassFlowKgH(output.massBalance.storedCo2KgPerHr, lang, 2)}
              tone="positive"
            />
            <MetricCard
              label={stg.slipRateLabel}
              value={formatMassFlowKgH(output.massBalance.co2RecycleSlipKgPerHr, lang, 2)}
              tone={output.massBalance.co2RecycleSlipKgPerHr > 0.2 ? 'warning' : 'neutral'}
            />
            <MetricCard
              label={stg.handlingLossLabel}
              value={formatMassFlowKgH(output.massBalance.handlingLossKgPerHr, lang, 2)}
            />
            <MetricCard
              label={stg.cryoPowerLabel}
              value={`${formatNumber(output.energy.cryoElecKw, lang, 2)} kW`}
              subtext={`COP ${formatNumber(output.cryo.cryoCop, lang, 2)}`}
            />
          </div>
        </article>

        <article className="panel">
          <h2 className="tc-section__heading">{stg.checklistTitle}</h2>
          <ul className="tc-subteam-card__list" style={{ marginTop: '12px' }}>
            {stg.checklistItems.map((item) => (
              <li key={item}>
                <ChemText text={item} />
              </li>
            ))}
          </ul>
        </article>
      </div>

      <article className="panel">
        <h2 className="tc-section__heading" style={{ marginBottom: '12px' }}>
          <ChemText text={stg.thermoTitle} />
        </h2>
        <TumCarbonThermoView />
      </article>
    </div>
  );
}

function ElectronicsTeamWorkspace() {
  const { inputs, output } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const elc = t.tumCarbon.departments.electronicsTeam;

  const liveSensorValues: Record<string, string> = {
    'AI-101': `${formatInteger(inputs.ambientCo2Ppm, lang)} ppm CO₂`,
    'TI/MI-102': `${formatTemperatureC(inputs.ambientTempC, lang, 0)} / ${formatPercent(inputs.relativeHumidityPct, lang, 0)} RH`,
    'FI-103': `${formatNumber(output.massBalance.airVolumetricFlowM3PerHr, lang, 0)} m³/h`,
    'TI-201': formatTemperatureC(inputs.desorptionTempC, lang, 0),
    'FI-202': formatMassFlowKgH(output.massBalance.h2oCondensateKgPerHr, lang, 2),
    'TI-301': formatTemperatureC(inputs.cryoTempC, lang, 1),
    'PI-302': `${formatNumber(inputs.cryoPressureBar, lang, 2)} bar`,
    'WI-401': formatMassFlowKgH(output.massBalance.storedCo2KgPerHr, lang, 2),
  };

  const interlocks = [
    {
      label: elc.interlockFanLabel,
      ok: output.massBalance.airVolumetricFlowM3PerHr > 0,
      value: `${formatNumber(output.massBalance.airVolumetricFlowM3PerHr, lang, 0)} m³/h`,
    },
    {
      label: elc.interlockRegenLabel,
      ok: inputs.desorptionTempC >= 60 && inputs.desorptionTempC <= 120,
      value: formatTemperatureC(inputs.desorptionTempC, lang, 0),
    },
    {
      label: elc.interlockCryoLabel,
      ok: output.cryo.phaseRegime === 'solid-desublimation',
      value: t.tumCarbon.thermo.regimes[output.cryo.phaseRegime].label,
    },
    {
      label: elc.interlockGridLabel,
      ok: output.emissions.isNetCo2Negative,
      value: `${formatInteger(inputs.gridIntensityGCo2PerKwh, lang)} g CO₂e/kWh`,
    },
  ];

  const totalKw = Math.max(output.energy.totalElecKw, 0.001);
  const powerBars = [
    { label: elc.blowerLabel, kw: output.energy.blowerElecKw, color: '#4b5563' },
    { label: elc.cryoLabel, kw: output.energy.cryoElecKw, color: '#be1522' },
    { label: elc.bopLabel, kw: output.energy.bopElecKw, color: '#1d4ed8' },
  ];

  return (
    <div className="tc-workspace-stack" data-testid="tum-carbon-workspace-electronics-team">
      <SharedPidCard title={elc.pidTitle} intro={elc.pidIntro} />

      <article className="panel">
        <h2 className="tc-section__heading">{elc.sensorTableTitle}</h2>
        <p className="tc-section__intro" style={{ marginTop: '4px' }}>
          <ChemText text={elc.sensorTableIntro} />
        </p>

        <div className="tc-table-wrap" style={{ marginTop: '12px' }}>
          <table className="tc-data-table" data-testid="tc-elc-sensor-table">
            <thead>
              <tr>
                <th>{elc.colTag}</th>
                <th>{elc.colStage}</th>
                <th>{elc.colSignal}</th>
                <th>{elc.colLiveValue}</th>
                <th>{elc.colPrinciple}</th>
                <th>{elc.colRole}</th>
              </tr>
            </thead>
            <tbody>
              {elc.sensors.map((sensor) => (
                <tr key={sensor.tag}>
                  <td className="mono" style={{ color: '#be1522', fontWeight: 700 }}>
                    {sensor.tag}
                  </td>
                  <td className="mono">{sensor.stage}</td>
                  <td>
                    <ChemText text={sensor.signal} />
                  </td>
                  <td className="mono">{liveSensorValues[sensor.tag] ?? '—'}</td>
                  <td>
                    <ChemText text={sensor.principle} />
                  </td>
                  <td>
                    <ChemText text={sensor.role} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <div className="tc-workspace-grid-2">
        <article className="panel">
          <h2 className="tc-section__heading">{elc.interlocksTitle}</h2>
          <div className="tc-interlock-list" style={{ marginTop: '12px' }}>
            {interlocks.map((item) => (
              <div key={item.label} className="tc-interlock-row">
                <div>
                  <div className="tc-interlock-row__label">
                    <ChemText text={item.label} />
                  </div>
                  <div className="mono tc-interlock-row__val">{item.value}</div>
                </div>
                <span className={`badge ${item.ok ? 'badge--hydrogen' : 'badge--danger'}`}>
                  {item.ok ? (
                    <CheckCircle2 size={12} aria-hidden="true" style={{ marginRight: '4px' }} />
                  ) : (
                    <AlertTriangle size={12} aria-hidden="true" style={{ marginRight: '4px' }} />
                  )}
                  {item.ok ? elc.interlockOk : elc.interlockWarn}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2 className="tc-section__heading">{elc.electricalTitle}</h2>
          <div className="tc-power-bars" style={{ marginTop: '12px' }}>
            {powerBars.map((bar) => (
              <div key={bar.label} className="tc-bar-row">
                <div className="tc-bar-row__head">
                  <span>{bar.label}</span>
                  <span className="mono">{formatNumber(bar.kw, lang, 2)} kW</span>
                </div>
                <div className="tc-bar-track">
                  <div
                    className="tc-bar-fill"
                    style={{
                      width: `${Math.min(100, Math.round((bar.kw / totalKw) * 100))}%`,
                      backgroundColor: bar.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="tc-kv-item" style={{ marginTop: '12px' }}>
            <dt>{elc.totalElecLabel}</dt>
            <dd className="mono" style={{ fontSize: '18px', fontWeight: 700 }}>
              {formatNumber(output.energy.totalElecKw, lang, 2)} kW
            </dd>
          </div>
        </article>
      </div>
    </div>
  );
}

export function TumCarbonTeamWorkspaceView({ teamId }: { teamId: TumCarbonTeamId }) {
  const { setSelectedStageId } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const team = getTumCarbonTeamById(teamId);
  const deptCopy = t.tumCarbon.departments;
  const teamCopy = deptCopy.teams[teamId];
  const isVerified = team.sourceStatus === 'website-verified';

  useEffect(() => {
    setSelectedStageId(team.defaultStageId);
  }, [setSelectedStageId, team.defaultStageId]);

  const renderBody = () => {
    switch (teamId) {
      case 'management-board':
        return <ManagementBoardWorkspace />;
      case 'operations-team':
        return <OperationsTeamWorkspace />;
      case 'sorbent-development':
        return <SorbentDevelopmentWorkspace />;
      case 'process-team':
        return <ProcessTeamWorkspace />;
      case 'storage-team':
        return <StorageTeamWorkspace />;
      case 'electronics-team':
        return <ElectronicsTeamWorkspace />;
    }
  };

  return (
    <div className="view-shell" data-testid={`tum-carbon-team-page-${teamId}`}>
      <section className="tc-team-hero">
        <div className="tc-team-hero__top">
          <span className="tc-hub-card__code mono">{team.code}</span>
          <span className={`badge ${isVerified ? 'badge--hydrogen' : 'badge--thermal'}`}>
            {isVerified ? deptCopy.verifiedTag : deptCopy.placeholderTag}
          </span>
          <span className="badge badge--neutral mono">
            {formatInteger(team.listedMembersOnWebsite, lang)} {t.tumCarbon.hub.membersUnit}
          </span>
        </div>

        <h1 className="tc-team-hero__title">{team.officialName}</h1>
        <p className="tc-team-hero__subtitle">
          <ChemText text={teamCopy.subtitle} />
        </p>
        <p className="tc-team-hero__summary">
          <ChemText text={teamCopy.summary} />
        </p>

        <div className="tc-team-hero__tasks">
          {teamCopy.tasks.map((task) => (
            <span key={task} className="tc-task-pill">
              <ChemText text={task} />
            </span>
          ))}
        </div>

        <p className="tc-team-hero__source">
          <strong>{deptCopy.sourceLabel}:</strong> <ChemText text={teamCopy.sourceNote} />
        </p>
      </section>

      {renderBody()}
    </div>
  );
}
