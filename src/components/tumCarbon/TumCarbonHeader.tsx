import { useRef, type KeyboardEvent } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';

export function TumCarbonHeader() {
  const { lang, setLang, theme, toggleTheme, t } = useWorkbench();
  const deButtonRef = useRef<HTMLButtonElement | null>(null);
  const enButtonRef = useRef<HTMLButtonElement | null>(null);

  const brandCopy = t.tumCarbon.brand;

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
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="16,2 28,9 28,23 16,30 4,23 4,9"
              stroke="var(--accent-syngas)"
              strokeWidth="1.75"
              fill="var(--surface-syngas-soft)"
            />
            <polygon
              points="16,8 23,12 23,20 16,24 9,20 9,12"
              stroke="var(--accent-primary)"
              strokeWidth="1.25"
              fill="none"
            />
            <circle cx="16" cy="16" r="2.75" fill="var(--accent-syngas)" />
          </svg>
          <div className="brand-text">
            <span className="brand-wordmark">{brandCopy.name}</span>
            <span className="brand-subtitle">
              <ChemText text={brandCopy.subtitle} />
            </span>
          </div>
          <span className="reference-badge">{brandCopy.referenceBadge}</span>
        </div>

        <div className="workbench-header__controls">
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
