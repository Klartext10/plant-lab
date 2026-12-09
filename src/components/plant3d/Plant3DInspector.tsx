import { X } from 'lucide-react';
import { PLANT_MODULES } from '../../domain/plantModel';
import type { Language, PlantModuleId, ReactorMode } from '../../domain/types';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

export interface Plant3DInspectorProps {
  selectedModuleId: PlantModuleId;
  reactorMode: ReactorMode;
  onClose: () => void;
  lang: Language;
  t: TranslationDictionary;
}

export function Plant3DInspector({
  selectedModuleId,
  reactorMode,
  onClose,
  lang,
  t,
}: Plant3DInspectorProps) {
  const moduleSpec =
    PLANT_MODULES.find((mod) => mod.id === selectedModuleId) ?? PLANT_MODULES[0];
  const modCopy = t.plantSimulator.plantExplorer.modules[moduleSpec.id];
  const inspectorCopy = t.plant3d.inspector;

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
