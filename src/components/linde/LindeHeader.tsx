import { useRef, type KeyboardEvent } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLindePlant } from '../../context/LindePlantContext';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';
import { CopyLinkButton } from '../common/CopyLinkButton';

export function LindeHeader() {
  const { lang, setLang, theme, toggleTheme, t } = useWorkbench();
  const { inputs, setProcessMode, getShareableUrl } = useLindePlant();
  const deButtonRef = useRef<HTMLButtonElement | null>(null);
  const enButtonRef = useRef<HTMLButtonElement | null>(null);

  const lindeCopy = t.linde;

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

  const toggleProcessMode = () => {
    setProcessMode(inputs.mode === 'double-linde' ? 'simple-linde' : 'double-linde');
  };

  return (
    <header className="workbench-header" data-testid="linde-header">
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
              stroke="var(--accent-h2o)"
              strokeWidth="1.75"
              fill="var(--surface-primary-soft)"
            />
            <line x1="16" y1="5" x2="16" y2="27" stroke="var(--accent-primary)" strokeWidth="1.4" />
            <line
              x1="7"
              y1="10.5"
              x2="25"
              y2="21.5"
              stroke="var(--accent-primary)"
              strokeWidth="1.25"
            />
            <line
              x1="25"
              y1="10.5"
              x2="7"
              y2="21.5"
              stroke="var(--accent-primary)"
              strokeWidth="1.25"
            />
            <circle cx="16" cy="16" r="2.75" fill="var(--accent-h2o)" />
          </svg>
          <div className="brand-text">
            <span className="brand-wordmark">{lindeCopy.brand.name}</span>
            <span className="brand-subtitle">
              <ChemText text={lindeCopy.brand.subtitle} />
            </span>
          </div>
          <span className="reference-badge">{lindeCopy.brand.referenceBadge}</span>
        </div>

        <div className="workbench-header__controls">
          <CopyLinkButton
            testId="linde-header-copy-link"
            buildUrl={getShareableUrl}
            ariaLabel={lindeCopy.header.copyLinkAriaLabel}
          />

          <button
            type="button"
            className="header-reactor-pill"
            data-testid="linde-header-mode-pill"
            onClick={toggleProcessMode}
            aria-label={`${lindeCopy.common.modeLabel}: ${lindeCopy.modes[inputs.mode]}`}
          >
            <span className="header-reactor-pill__prefix">{lindeCopy.header.modePrefix}:</span>
            <span className="header-reactor-pill__mode">
              {inputs.mode === 'double-linde'
                ? lindeCopy.header.doubleShort
                : lindeCopy.header.simpleShort}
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
