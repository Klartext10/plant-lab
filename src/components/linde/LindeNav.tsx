import { useRef, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  Box,
  Scale,
  SlidersHorizontal,
  ThermometerSnowflake,
  Workflow,
} from 'lucide-react';
import { useLindePlant } from '../../context/LindePlantContext';
import { formatInteger, formatSpecificEnergyKwhKg } from '../../i18n/formatters';
import type { LindeTabId } from '../../state/routing';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';

const LINDE_TAB_ORDER: readonly LindeTabId[] = [
  'plant-explorer',
  'plant-3d',
  'simulator',
  'thermodynamics',
  'comparison',
];

function LindeTabIcon({ id }: { id: LindeTabId }) {
  switch (id) {
    case 'plant-explorer':
      return <Workflow size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'plant-3d':
      return <Box size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'simulator':
      return <SlidersHorizontal size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'thermodynamics':
      return (
        <ThermometerSnowflake size={18} className="workbench-nav__tab-icon" aria-hidden="true" />
      );
    case 'comparison':
      return <Scale size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
  }
}

export function LindeNav() {
  const { activeTab, setActiveTab, navigateToPortal, lang, t } = useWorkbench();
  const { inputs, output } = useLindePlant();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lindeCopy = t.linde;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % LINDE_TAB_ORDER.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + LINDE_TAB_ORDER.length) % LINDE_TAB_ORDER.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = LINDE_TAB_ORDER.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextId = LINDE_TAB_ORDER[nextIndex];
      setActiveTab(nextId);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <nav className="workbench-nav" aria-label={lindeCopy.nav.ariaLabel}>
      <a
        href="/"
        data-testid="nav-back-plant-lab"
        className="workbench-nav__back"
        aria-label={t.shell.nav.backToPortalAria}
        onClick={(e) => {
          e.preventDefault();
          navigateToPortal();
        }}
      >
        <ArrowLeft size={15} aria-hidden="true" />
        <span>{t.shell.nav.backToPortal}</span>
      </a>

      <div
        role="tablist"
        aria-label={lindeCopy.nav.ariaLabel}
        className="workbench-nav__list"
      >
        {LINDE_TAB_ORDER.map((id, index) => {
          const isActive = activeTab === id;
          const tabCopy = lindeCopy.nav.tabs[id];
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={isActive}
              aria-controls={`panel-${id}`}
              tabIndex={isActive ? 0 : -1}
              data-testid={`nav-${id}`}
              className="workbench-nav__tab"
              onClick={() => setActiveTab(id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              <LindeTabIcon id={id} />
              <span className="workbench-nav__tab-text">
                <span className="workbench-nav__tab-label">
                  <ChemText text={tabCopy.label} />
                </span>
                <span className="workbench-nav__tab-desc">
                  <ChemText text={tabCopy.description} />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="workbench-nav__summary">
        <h2 className="workbench-nav__summary-title">{lindeCopy.nav.summaryTitle}</h2>
        <dl className="workbench-nav__summary-list">
          <div className="workbench-nav__summary-row">
            <dt>{t.shell.placeholders.activePresetLabel}</dt>
            <dd>
              <ChemText text={lindeCopy.simulator.presets[inputs.presetId].shortName} />
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{lindeCopy.header.modePrefix}</dt>
            <dd className="mono">
              {inputs.mode === 'double-linde'
                ? lindeCopy.header.doubleShort
                : lindeCopy.header.simpleShort}
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{lindeCopy.nav.modulesUnitLabel}</dt>
            <dd className="mono tabular-nums">
              {formatInteger(output.sizing.totalPlantModules, lang)} {lindeCopy.simulator.outputs.moduleUnit}
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{lindeCopy.nav.specificEnergyLabel}</dt>
            <dd className="mono tabular-nums">
              {formatSpecificEnergyKwhKg(output.energy.specificEnergyKwhPerKgProduct, lang, 2)}
            </dd>
          </div>
        </dl>
        <div style={{ marginTop: '12px' }}>
          <span className="badge badge--syngas">
            <ChemText text={lindeCopy.nav.massBalanceBadge} />
          </span>
        </div>
      </div>
    </nav>
  );
}
