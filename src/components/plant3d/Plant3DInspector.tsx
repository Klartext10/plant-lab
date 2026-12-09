import { ArrowRight, X } from 'lucide-react';
import { PLANT_MODULES } from '../../domain/plantModel';
import type {
  Language,
  PlantModuleId,
  PlantTopologySnapshot,
  ReactorMode,
  Valve3DId,
  ValveState,
} from '../../domain/types';
import { formatMassFlowKgH, formatPowerMw } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';
import type { Valve3DSpec, ValveRuntimeStatus } from './plant3dLayout';

export interface Plant3DInspectorProps {
  selectedModuleId: PlantModuleId | null;
  selectedValveId: Valve3DId | null;
  valves: readonly Valve3DSpec[];
  valveStates: Readonly<Record<Valve3DId, ValveRuntimeStatus>>;
  topology: PlantTopologySnapshot;
  reactorMode: ReactorMode;
  onSelectModule: (id: PlantModuleId) => void;
  onSelectValve: (id: Valve3DId) => void;
  onClose: () => void;
  lang: Language;
  t: TranslationDictionary;
}

function getValveBadgeClass(state: ValveState): string {
  if (state === 'open') return 'badge--hydrogen';
  if (state === 'throttled') return 'badge--thermal';
  return 'badge--danger';
}

export function Plant3DInspector({
  selectedModuleId,
  selectedValveId,
  valves,
  valveStates,
  topology,
  reactorMode,
  onSelectModule,
  onSelectValve,
  onClose,
  lang,
  t,
}: Plant3DInspectorProps) {
  const inspectorCopy = t.plant3d.inspector;
  const valveCopy = t.plant3d.valves;

  if (selectedValveId) {
    const spec = valves.find((v) => v.id === selectedValveId) ?? valves[0];
    const runtime = valveStates[spec.id];
    const itemCopy = valveCopy.items[spec.id];
    const streamSpec = topology.streams.find((s) => s.id === spec.streamId);
    const parentModule = PLANT_MODULES.find((m) => m.id === spec.moduleId);
    const parentModCopy = t.plantSimulator.plantExplorer.modules[spec.moduleId];

    const streamFlowText = streamSpec
      ? streamSpec.massFlowKgPerHr !== null
        ? formatMassFlowKgH(streamSpec.massFlowKgPerHr, lang, 1)
        : streamSpec.thermalPowerMw !== null
          ? formatPowerMw(streamSpec.thermalPowerMw, lang, 2)
          : '—'
      : '—';

    return (
      <aside
        className="plant3d-inspector"
        data-testid="plant3d-inspector"
        role="region"
        aria-label={`${spec.tag} ${itemCopy.name}`}
      >
        <div className="plant3d-inspector__head">
          <div>
            <div className="plant3d-inspector__eyebrow">
              <span className="plant3d-inspector__tag">{spec.tag}</span>
              <span className={`badge ${getValveBadgeClass(runtime.state)}`}>
                {valveCopy.states[runtime.state]} ({runtime.openingPct}%)
              </span>
            </div>
            <h3 className="plant3d-inspector__title">
              <ChemText text={itemCopy.name} />
            </h3>
          </div>

          <button
            type="button"
            className="btn plant3d-inspector__close"
            data-testid="plant3d-inspector-close"
            aria-label={inspectorCopy.closeLabel}
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="plant3d-inspector__section">
          <span className="plant3d-inspector__label">{inspectorCopy.functionLabel}</span>
          <span className="plant3d-inspector__value">
            <ChemText text={itemCopy.role} />
          </span>
        </div>

        <div className="plant3d-inspector__section">
          <span className="plant3d-inspector__label">{valveCopy.actuatorLabel}</span>
          <span className="plant3d-inspector__value">
            <ChemText text={valveCopy.actuators[spec.actuatorType]} />
          </span>
        </div>

        {streamSpec && (
          <div className="plant3d-inspector__section">
            <span className="plant3d-inspector__label">{valveCopy.streamLabel}</span>
            <span className="plant3d-inspector__value">
              <ChemText text={lang === 'de' ? streamSpec.labelDe : streamSpec.labelEn} />
            </span>
            <span className="plant3d-inspector__equation mono tabular-nums">
              {valveCopy.flowRateLabel}: {runtime.state === 'closed' ? '0 kg/h' : streamFlowText}
            </span>
          </div>
        )}

        {parentModule && (
          <button
            type="button"
            className="btn plant3d-inspector__jump"
            data-testid="plant3d-valve-jump-module"
            onClick={() => onSelectModule(parentModule.id)}
          >
            <span>
              {parentModule.tag} · <ChemText text={parentModCopy.shortName} />
            </span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
      </aside>
    );
  }

  const moduleSpec =
    PLANT_MODULES.find((mod) => mod.id === selectedModuleId) ?? PLANT_MODULES[0];
  const modCopy = t.plantSimulator.plantExplorer.modules[moduleSpec.id];
  const connectedValves = valves.filter((v) => v.moduleId === moduleSpec.id);

  const fnText = lang === 'de' ? moduleSpec.functionDe : moduleSpec.functionEn;
  const catalystsText =
    lang === 'de' ? moduleSpec.catalystsMaterialsDe : moduleSpec.catalystsMaterialsEn;
  const engineeringText =
    lang === 'de' ? moduleSpec.engineeringNotesDe : moduleSpec.engineeringNotesEn;

  return (
    <aside
      className="plant3d-inspector"
      data-testid="plant3d-inspector"
      role="region"
      aria-label={`${moduleSpec.tag} ${modCopy.name}`}
    >
      <div className="plant3d-inspector__head">
        <div>
          <div className="plant3d-inspector__eyebrow">
            <span className="plant3d-inspector__tag">{moduleSpec.tag}</span>
            <span className="badge badge--syngas">{inspectorCopy.selectedBadge}</span>
          </div>
          <h3 className="plant3d-inspector__title">
            <ChemText text={modCopy.name} />
          </h3>
        </div>

        <button
          type="button"
          className="btn plant3d-inspector__close"
          data-testid="plant3d-inspector-close"
          aria-label={inspectorCopy.closeLabel}
          onClick={onClose}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.operatingRangeLabel}</span>
        <span className="plant3d-inspector__value mono tabular-nums">
          <ChemText text={`${moduleSpec.tempRange} · ${moduleSpec.pressureRange}`} />
        </span>
      </div>

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.functionLabel}</span>
        <span className="plant3d-inspector__value">
          <ChemText text={fnText} />
        </span>
      </div>

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.reactionLabel}</span>
        <span className="plant3d-inspector__equation">
          <ChemText text={modCopy.reactionEquation} />
        </span>
      </div>

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.catalystsLabel}</span>
        <span className="plant3d-inspector__value">
          <ChemText text={catalystsText} />
        </span>
      </div>

      {connectedValves.length > 0 && (
        <div className="plant3d-inspector__section">
          <span className="plant3d-inspector__label">{valveCopy.sectionTitle}</span>
          <div className="plant3d-inspector__valves">
            {connectedValves.map((v) => {
              const runtime = valveStates[v.id];
              return (
                <button
                  key={v.id}
                  type="button"
                  className="plant3d-inspector__valve-row"
                  onClick={() => onSelectValve(v.id)}
                >
                  <span>
                    <strong className="mono">{v.tag}</strong>{' '}
                    <ChemText text={valveCopy.items[v.id].name} />
                  </span>
                  <span className={`badge ${getValveBadgeClass(runtime.state)}`}>
                    {valveCopy.states[runtime.state]} ({runtime.openingPct}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {moduleSpec.id === 'bosch-reactor' &&
        reactorMode === 's-bosch' &&
        moduleSpec.sboschStages && (
          <div className="plant3d-inspector__section">
            <span className="plant3d-inspector__label">{inspectorCopy.sBoschStagesLabel}</span>
            <div className="plant3d-inspector__stages">
              {moduleSpec.sboschStages.map((stage) => (
                <div key={stage.tag} className="plant3d-inspector__stage">
                  <strong>
                    {stage.tag} ·{' '}
                    <ChemText text={lang === 'de' ? stage.nameDe : stage.nameEn} />
                  </strong>{' '}
                  <span className="mono">({stage.tempRange})</span>
                </div>
              ))}
            </div>
          </div>
        )}

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.engineeringNotesLabel}</span>
        <span className="plant3d-inspector__value">
          <ChemText text={engineeringText} />
        </span>
      </div>
    </aside>
  );
}

