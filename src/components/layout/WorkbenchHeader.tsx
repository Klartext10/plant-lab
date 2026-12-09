import { useRef, type KeyboardEvent } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useSimulation } from '../../state/SimulationContext';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';
import { CopyLinkButton } from '../common/CopyLinkButton';

export function WorkbenchHeader() {
  const { lang, setLang, theme, toggleTheme, t } = useWorkbench();
  const { reactorMode, setReactorMode } = useSimulation();
  const deButtonRef = useRef<HTMLButtonElement | null>(null);
  const enButtonRef = useRef<HTMLButtonElement | null>(null);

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

  const toggleReactorMode = () => {
    setReactorMode(reactorMode === 's-bosch' ? 'single-stage' : 's-bosch');
  };

  return (
    <header className="workbench-header">
      <div className="workbench-header__inner">
        <div className="workbench-header__brand">
          <svg
            className="brand-emblem"
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="16,2 28,9 28,23 16,30 4,23 4,9"
              stroke="var(--accent-primary)"
              strokeWidth="1.75"
              fill="var(--surface-primary-soft)"
            />
            <line
              x1="16"
              y1="2"
              x2="16"
              y2="16"
              stroke="var(--accent-carbon)"
              strokeWidth="1.25"
            />
            <line
              x1="4"
              y1="23"
              x2="16"
              y2="16"
              stroke="var(--accent-carbon)"
              strokeWidth="1.25"
            />
            <line
              x1="28"
              y1="23"
              x2="16"
              y2="16"
              stroke="var(--accent-carbon)"
              strokeWidth="1.25"
            />
            <circle cx="16" cy="16" r="2.75" fill="var(--accent-primary)" />
          </svg>
          <div className="brand-text">
            <span className="brand-wordmark">{t.shell.brand.name}</span>
            <span className="brand-subtitle">
              <ChemText text={t.shell.brand.subtitle} />
            </span>
          </div>
          <span className="reference-badge">{t.shell.brand.referenceBadge}</span>
        </div>

        <div className="workbench-header__controls">
          <CopyLinkButton testId="header-copy-link" />

          <button
            type="button"
            className="header-reactor-pill"
            data-testid="header-reactor-pill"
            onClick={toggleReactorMode}
            aria-label={`${t.shell.common.reactorModeLabel}: ${
              reactorMode === 's-bosch'
                ? t.shell.common.sBoschTwoStage
                : t.shell.common.singleStage
            }`}
          >
            <span className="header-reactor-pill__prefix">{t.shell.header.reactorModePrefix}:</span>
            <span className="header-reactor-pill__mode">
              {reactorMode === 's-bosch'
                ? t.shell.header.reactorSBoschShort
                : t.shell.header.reactorSingleShort}
            </span>
          </button>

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
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            <span>
              {theme === 'dark' ? t.shell.header.themeDarkShort : t.shell.header.themeLightShort}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
