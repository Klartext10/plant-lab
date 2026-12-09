import { ArrowRight, X } from 'lucide-react';
import type { LindeModuleId, LindeTopologySnapshot } from '../../domain/lindePlantModel';
import type { Language, ValveState } from '../../domain/types';
import { formatMassFlowKgH } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';
import {
  LINDE_VALVES_3D,
  type LindeValve3DId,
  type LindeValveRuntimeStatus,
} from './linde3dLayout';

export interface Linde3DInspectorProps {
  selectedModuleId: LindeModuleId | null;
  selectedValveId: LindeValve3DId | null;
  valveStates: Readonly<Record<LindeValve3DId, LindeValveRuntimeStatus>>;
  topology: LindeTopologySnapshot;
  onSelectModule: (id: LindeModuleId) => void;
  onSelectValve: (id: LindeValve3DId) => void;
  onClose: () => void;
  lang: Language;
  t: TranslationDictionary;
}

function getValveBadgeClass(state: ValveState): string {
  if (state === 'open') return 'badge--hydrogen';
  if (state === 'throttled') return 'badge--thermal';
  return 'badge--danger';
}

export function Linde3DInspector({
  selectedModuleId,
  selectedValveId,
  valveStates,
  topology,
  onSelectModule,
  onSelectValve,
  onClose,
  lang,
  t,
}: Linde3DInspectorProps) {
  const inspectorCopy = t.linde.plant3d.inspector;
  const valveCopy = t.linde.plant3d.valves;
  const explorerCopy = t.linde.explorer;

  if (selectedValveId) {
    const spec = LINDE_VALVES_3D.find((v) => v.id === selectedValveId) ?? LINDE_VALVES_3D[0];
    const runtime = valveStates[spec.id];
    const itemCopy = valveCopy.items[spec.id];
    const streamSpec = topology.streams.find((s) => s.id === spec.streamId);
    const parentModule = topology.modules.find((m) => m.id === spec.moduleId);
    const parentModCopy = explorerCopy.modules[spec.moduleId];
    const streamName = explorerCopy.streams[spec.streamId].name;

    const flowText = streamSpec ? formatMassFlowKgH(streamSpec.massFlowKgPerHr, lang, 0) : '—';

    return (
      <aside
        className="plant3d-inspector"
        data-testid="linde3d-inspector"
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
            data-testid="linde3d-inspector-close"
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

        <div className="plant3d-inspector__section">
          <span className="plant3d-inspector__label">{valveCopy.streamLabel}</span>
          <span className="plant3d-inspector__value">
            <ChemText text={streamName} />
          </span>
          <span className="plant3d-inspector__equation mono tabular-nums">
            {valveCopy.flowRateLabel}: {runtime.state === 'closed' ? '0 kg/h' : flowText}
          </span>
        </div>

        {parentModule && (
          <button
            type="button"
            className="btn plant3d-inspector__jump"
            data-testid="linde3d-valve-jump-module"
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
    topology.modules.find((m) => m.id === selectedModuleId) ?? topology.modules[0];
  const modCopy = explorerCopy.modules[moduleSpec.id];
  const connectedValves = LINDE_VALVES_3D.filter((v) => v.moduleId === moduleSpec.id);
  const fnText = lang === 'de' ? moduleSpec.operatingNoteDe : moduleSpec.operatingNoteEn;
  const matText = lang === 'de' ? moduleSpec.materialsDe : moduleSpec.materialsEn;

  return (
    <aside
      className="plant3d-inspector"
      data-testid="linde3d-inspector"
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
          data-testid="linde3d-inspector-close"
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
        {moduleSpec.isColdboxInternal && (
          <span className="plant3d-inspector__value" style={{ color: 'var(--accent-primary)', fontSize: '12px' }}>
            {inspectorCopy.coldboxInsideNote}
          </span>
        )}
      </div>

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.functionLabel}</span>
        <span className="plant3d-inspector__value">
          <ChemText text={fnText} />
        </span>
      </div>

      <div className="plant3d-inspector__section">
        <span className="plant3d-inspector__label">{inspectorCopy.materialsLabel}</span>
        <span className="plant3d-inspector__value">
          <ChemText text={matText} />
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
    </aside>
  );
}
