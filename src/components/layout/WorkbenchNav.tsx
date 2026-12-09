import { useRef, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  Flame,
  Scale,
  SlidersHorizontal,
  Workflow,
} from 'lucide-react';
import type { WorkbenchTabId } from '../../domain/types';
import { formatCurrencyEurPerTCo2, formatInteger } from '../../i18n/formatters';
import { useSimulation } from '../../state/SimulationContext';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';

const TAB_ORDER: readonly WorkbenchTabId[] = [
  'plant-explorer',
  'plant-3d',
  'simulator',
  'thermodynamics',
  'comparison',
  'briefing',
];

function TabIcon({ id }: { id: WorkbenchTabId }) {
  switch (id) {
    case 'plant-explorer':
      return <Workflow size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'plant-3d':
      return <Box size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'simulator':
      return <SlidersHorizontal size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'thermodynamics':
      return <Flame size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'comparison':
      return <Scale size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'briefing':
      return <BookOpen size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
  }
}

export function WorkbenchNav() {
  const { activeTab, setActiveTab, navigateToPortal, lang, t } = useWorkbench();
  const { inputs, output, reactorMode } = useSimulation();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % TAB_ORDER.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TAB_ORDER.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextId = TAB_ORDER[nextIndex];
      setActiveTab(nextId);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <nav className="workbench-nav" aria-label={t.shell.nav.ariaLabel}>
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
        aria-label={t.shell.nav.ariaLabel}
        className="workbench-nav__list"
      >
        {TAB_ORDER.map((id, index) => {
          const isActive = activeTab === id;
          const tabCopy = t.shell.nav.tabs[id];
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
              <TabIcon id={id} />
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
        <h2 className="workbench-nav__summary-title">{t.shell.nav.summaryTitle}</h2>
        <dl className="workbench-nav__summary-list">
          <div className="workbench-nav__summary-row">
            <dt>{t.shell.placeholders.activePresetLabel}</dt>
            <dd>
              <ChemText text={t.plantSimulator.simulator.presets[inputs.presetId].shortName} />
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{t.shell.header.reactorModePrefix}</dt>
            <dd className="mono">
              {reactorMode === 's-bosch'
                ? t.shell.header.reactorSBoschShort
                : t.shell.header.reactorSingleShort}
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{t.shell.common.containersUnit}</dt>
            <dd className="mono tabular-nums">
              {formatInteger(output.sizing.totalContainers40Ft, lang)} × 40 ft
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{t.shell.common.opexPerTonneLabel}</dt>
            <dd className="mono tabular-nums">
              <ChemText text={formatCurrencyEurPerTCo2(output.economics.totalOpexEurPerTCo2, lang, 0)} />
            </dd>
          </div>
        </dl>
        <div style={{ marginTop: '12px' }}>
          <span className="badge badge--syngas">
            <ChemText text={t.shell.nav.massBalanceBadge} />
          </span>
        </div>
      </div>
    </nav>
  );
}
