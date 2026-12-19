import { useRef, type KeyboardEvent } from 'react';
import { ArrowLeft, Moon, Sun, Users } from 'lucide-react';
import { getTumCarbonTeamById } from '../../domain/tumCarbonTeams';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';

export function TumCarbonHeader() {
  const {
    activeTumCarbonTeam,
    activeTumCarbonTab,
    navigateToTumCarbonHub,
    navigateToPortal,
    lang,
    setLang,
    theme,
    toggleTheme,
    t,
  } = useWorkbench();
  const deButtonRef = useRef<HTMLButtonElement | null>(null);
  const enButtonRef = useRef<HTMLButtonElement | null>(null);

  const brandCopy = t.tumCarbon.brand;
  const hubCopy = t.tumCarbon.hub;
  const activeTeamDef = activeTumCarbonTeam ? getTumCarbonTeamById(activeTumCarbonTeam) : null;
  const isHubView = activeTumCarbonTeam === null && activeTumCarbonTab === 'hub';

  const handleLangKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowUp'
    ) {
      event.preventDefault();
      const next = lang === 'de' ? 'en' : 'de';
      setLang(next);
      if (next === 'de') {
        deButtonRef.current?.focus();
      } else {
        enButtonRef.current?.focus();
      }
    }
  };

  return (
    <header className="workbench-header" data-testid="tum-carbon-header">
      <div className="workbench-header__inner">
        <div className="workbench-header__brand">
          <svg
            className="brand-emblem"
            width="34"
            height="34"
            viewBox="0 0 34 34"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="17"
              cy="17"
              r="15.5"
              fill="#ffffff"
              stroke="#e2e4e8"
              strokeWidth="1.25"
            />
            <line
              x1="9.5"
              y1="23.5"
              x2="24.5"
              y2="10.5"
              stroke="#be1522"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="9.5" cy="23.5" r="3.4" fill="#be1522" />
            <circle cx="17" cy="17" r="4.2" fill="#be1522" />
            <circle cx="24.5" cy="10.5" r="3.4" fill="#be1522" />
          </svg>
          <div className="brand-text">
            <span className="brand-wordmark">{brandCopy.name}</span>
            <span className="brand-subtitle">
              <ChemText text={brandCopy.subtitle} />
            </span>
          </div>
          {activeTeamDef ? (
            <span className="tc-header-team-badge" data-testid="tum-carbon-active-team-badge">
              <span className="mono">{activeTeamDef.code}</span>
              <span>{activeTeamDef.officialName}</span>
            </span>
          ) : (
            <span className="reference-badge">{brandCopy.referenceBadge}</span>
          )}
        </div>

        <div className="workbench-header__controls">
          {isHubView ? (
            <a
              href="/"
              className="btn tc-header-action"
              data-testid="hub-header-back-portal"
              onClick={(e) => {
                e.preventDefault();
                navigateToPortal();
              }}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>{hubCopy.backToPortalLabel}</span>
            </a>
          ) : (
            <button
              type="button"
              className="btn tc-header-action tc-header-action--primary"
              data-testid="tum-carbon-switch-team"
              onClick={navigateToTumCarbonHub}
            >
              <Users size={15} aria-hidden="true" />
              <span>{hubCopy.switchTeamLabel}</span>
            </button>
          )}

          <div
            className="segmented-group"
            role="radiogroup"
            aria-label={t.shell.header.languageGroupLabel}
          >
            <button
              ref={deButtonRef}
              type="button"
              role="radio"
              aria-checked={lang === 'de'}
              aria-label={t.shell.header.langDeLabel}
              data-testid="lang-de"
              className="segmented-btn"
              onClick={() => setLang('de')}
              onKeyDown={handleLangKeyDown}
            >
              DE
            </button>
            <button
              ref={enButtonRef}
              type="button"
              role="radio"
              aria-checked={lang === 'en'}
              aria-label={t.shell.header.langEnLabel}
              data-testid="lang-en"
              className="segmented-btn"
              onClick={() => setLang('en')}
              onKeyDown={handleLangKeyDown}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            className="btn"
            data-testid="theme-toggle"
            aria-pressed={theme === 'light'}
            aria-label={
              theme === 'dark' ? t.shell.header.themeToLightLabel : t.shell.header.themeToDarkLabel
            }
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
            <span>
              {theme === 'dark' ? t.shell.header.themeDarkShort : t.shell.header.themeLightShort}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
