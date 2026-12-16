import { useRef, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  Compass,
  Layers3,
  SlidersHorizontal,
  ThermometerSnowflake,
  Users,
} from 'lucide-react';
import { useTumCarbon } from '../../context/TumCarbonContext';
import {
  TUM_CARBON_REFERENCE_MODEL,
  TUM_CARBON_TAB_ORDER,
  type TumCarbonTabId,
} from '../../domain/tumCarbonModel';
import { formatInteger, formatMassFlowKgH } from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';

function TumCarbonTabIcon({ id }: { id: TumCarbonTabId }) {
  switch (id) {
    case 'overview':
      return <Compass size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'pathway':
      return <Layers3 size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
    case 'simulator':
      return (
        <SlidersHorizontal size={18} className="workbench-nav__tab-icon" aria-hidden="true" />
      );
    case 'thermodynamics':
      return (
        <ThermometerSnowflake size={18} className="workbench-nav__tab-icon" aria-hidden="true" />
      );
    case 'subteams':
      return <Users size={18} className="workbench-nav__tab-icon" aria-hidden="true" />;
  }
}

export function TumCarbonNav() {
  const { activeTumCarbonTab, setActiveTumCarbonTab, navigateToPortal, lang, t } = useWorkbench();
  const { output } = useTumCarbon();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const navCopy = t.tumCarbon.nav;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % TUM_CARBON_TAB_ORDER.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + TUM_CARBON_TAB_ORDER.length) % TUM_CARBON_TAB_ORDER.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TUM_CARBON_TAB_ORDER.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextId = TUM_CARBON_TAB_ORDER[nextIndex];
      setActiveTumCarbonTab(nextId);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <nav className="workbench-nav" aria-label={navCopy.ariaLabel}>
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

      <div role="tablist" aria-label={navCopy.ariaLabel} className="workbench-nav__list">
        {TUM_CARBON_TAB_ORDER.map((id, index) => {
          const isActive = activeTumCarbonTab === id;
          const tabCopy = navCopy.tabs[id];
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-tum-carbon-${id}`}
              aria-selected={isActive}
              aria-controls={`panel-tum-carbon-${id}`}
              tabIndex={isActive ? 0 : -1}
              data-testid={`tum-carbon-nav-${id}`}
              className="workbench-nav__tab"
              onClick={() => setActiveTumCarbonTab(id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              <TumCarbonTabIcon id={id} />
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
        <h2 className="workbench-nav__summary-title">{navCopy.summaryTitle}</h2>
        <dl className="workbench-nav__summary-list">
          <div className="workbench-nav__summary-row">
            <dt>{navCopy.schemaLabel}</dt>
            <dd className="mono">{TUM_CARBON_REFERENCE_MODEL.schemaVersion}</dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{navCopy.liveRateLabel}</dt>
            <dd className="mono tabular-nums">
              {formatMassFlowKgH(output.massBalance.storedCo2KgPerHr, lang, 2)}
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{navCopy.stagesCountLabel}</dt>
            <dd className="mono tabular-nums">
              {formatInteger(TUM_CARBON_REFERENCE_MODEL.pathwayStages.length, lang)}
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{navCopy.subteamsCountLabel}</dt>
            <dd className="mono tabular-nums">
              {formatInteger(TUM_CARBON_REFERENCE_MODEL.subteams.length, lang)}
            </dd>
          </div>
          <div className="workbench-nav__summary-row">
            <dt>{navCopy.targetHorizonLabel}</dt>
            <dd className="mono tabular-nums">
              <ChemText
                text={`${formatInteger(TUM_CARBON_REFERENCE_MODEL.climateTargetCo2Ppm, lang)} ppm CO₂`}
              />
            </dd>
          </div>
        </dl>
        <div style={{ marginTop: '12px' }}>
          <span className="badge badge--thermal">
            <ChemText text={navCopy.placeholderBadge} />
          </span>
        </div>
      </div>
    </nav>
  );
}
