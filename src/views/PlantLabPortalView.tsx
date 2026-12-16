import { useRef, type KeyboardEvent } from 'react';
import { ArrowRight, Clock, ExternalLink, Moon, Sun } from 'lucide-react';
import { PLANTS, type PlantPortalEntry } from '../data/plants';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import '../components/portal/portal.css';

export function PlantLabPortalView() {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    navigateToBosch,
    navigateToLinde,
    navigateToTumCarbon,
    t,
  } = useWorkbench();
  const portalCopy = t.shell.portal;
  const tumCarbonPortal = t.tumCarbon.portalCard;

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

  const handleOpenPlant = (plant: PlantPortalEntry) => {
    if (plant.status !== 'active') return;
    if (plant.externalUrl) {
      window.open(plant.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (plant.id === 'bosch') {
      navigateToBosch('plant-explorer');
      return;
    }
    if (plant.id === 'linde') {
      navigateToLinde('plant-explorer');
    }
  };

  const activeCount = PLANTS.filter((p) => p.status === 'active').length;
  const plannedCount = PLANTS.filter((p) => p.status === 'planned').length;

  return (
    <div className="portal-app" data-testid="plant-lab-portal">
      <a className="skip-link" href="#portal-main">
        {t.shell.common.skipToContent}
      </a>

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
              <span className="brand-wordmark">{portalCopy.brandName}</span>
              <span className="brand-subtitle">
                <ChemText text={portalCopy.brandSubtitle} />
              </span>
            </div>
            <span className="reference-badge">{portalCopy.badge}</span>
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
                theme === 'dark'
                  ? t.shell.header.themeToLightLabel
                  : t.shell.header.themeToDarkLabel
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

      <main id="portal-main" className="portal-main">
        <section className="portal-hero" aria-labelledby="heading-plant-lab">
          <div className="portal-hero__copy">
            <h1 id="heading-plant-lab" className="portal-hero__title">
              <ChemText text={portalCopy.heroTitle} />
            </h1>
            <p className="portal-hero__subtitle">
              <ChemText text={portalCopy.heroSubtitle} />
            </p>
          </div>

          <div className="portal-hero__stats">
            <div className="portal-stat">
              <span className="portal-stat__value mono tabular-nums">{activeCount}</span>
              <span className="portal-stat__label">{portalCopy.statsLabelActive}</span>
            </div>
            <div className="portal-stat">
              <span className="portal-stat__value mono tabular-nums">{plannedCount}</span>
              <span className="portal-stat__label">{portalCopy.statsLabelPlanned}</span>
            </div>
          </div>
        </section>

        <section aria-labelledby="heading-portal-plants">
          <div className="portal-section-head">
            <h2 id="heading-portal-plants" className="portal-section-title">
              {portalCopy.sectionHeading}
            </h2>
          </div>

          <div className="portal-cards-grid">
            {PLANTS.map((plant) => {
              const isActive = plant.status === 'active';
              const name = lang === 'de' ? plant.nameDe : plant.nameEn;
              const subtitle = lang === 'de' ? plant.subtitleDe : plant.subtitleEn;
              const description = lang === 'de' ? plant.descriptionDe : plant.descriptionEn;
              const highlights = lang === 'de' ? plant.highlightsDe : plant.highlightsEn;
              const ctaLabel = lang === 'de' ? plant.ctaLabelDe : plant.ctaLabelEn;

              return (
                <article
                  key={plant.id}
                  data-testid={`portal-card-${plant.id}`}
                  className={`portal-card ${isActive ? '' : 'portal-card--planned'}`}
                >
                  <div className="portal-card__top">
                    <span className="portal-card__code">{plant.code}</span>
                    <span
                      className={`badge ${isActive ? 'badge--hydrogen' : 'badge--thermal'}`}
                      data-testid={`portal-status-${plant.id}`}
                    >
                      {isActive ? portalCopy.statusActive : portalCopy.statusPlanned}
                    </span>
                  </div>

                  <div>
                    <h3 className="portal-card__title">
                      <ChemText text={name} />
                    </h3>
                    <p className="portal-card__subtitle">
                      <ChemText text={subtitle} />
                    </p>
                  </div>

                  <div className="portal-card__formula">
                    <span className="portal-card__eq">
                      <ChemText text={plant.formulaUnicode} />
                    </span>
                    <span className="portal-card__envelope">
                      <ChemText text={plant.tempPressureHint} />
                    </span>
                  </div>

                  <dl
                    className="portal-card__specs"
                    data-testid={`portal-specs-${plant.id}`}
                  >
                    <div className="portal-spec-item">
                      <dt className="portal-spec-item__label">{portalCopy.specs.tempLabel}</dt>
                      <dd className="portal-spec-item__value mono tabular-nums">
                        <ChemText text={lang === 'de' ? plant.specs.tempRangeDe : plant.specs.tempRangeEn} />
                      </dd>
                    </div>
                    <div className="portal-spec-item">
                      <dt className="portal-spec-item__label">{portalCopy.specs.pressureLabel}</dt>
                      <dd className="portal-spec-item__value mono tabular-nums">
                        <ChemText
                          text={lang === 'de' ? plant.specs.pressureLevelDe : plant.specs.pressureLevelEn}
                        />
                      </dd>
                    </div>
                    <div className="portal-spec-item">
                      <dt className="portal-spec-item__label">{portalCopy.specs.productsLabel}</dt>
                      <dd className="portal-spec-item__value">
                        <ChemText
                          text={lang === 'de' ? plant.specs.mainProductsDe : plant.specs.mainProductsEn}
                        />
                      </dd>
                    </div>
                    <div className="portal-spec-item">
                      <dt className="portal-spec-item__label">{portalCopy.specs.energyLabel}</dt>
                      <dd className="portal-spec-item__value mono tabular-nums">
                        <ChemText
                          text={
                            lang === 'de'
                              ? plant.specs.energyIntensityDe
                              : plant.specs.energyIntensityEn
                          }
                        />
                      </dd>
                    </div>
                  </dl>

                  <p className="portal-card__desc">
                    <ChemText text={description} />
                  </p>

                  <div className="portal-card__tags">
                    {highlights.map((tag) => (
                      <span key={tag} className="portal-card__tag">
                        <ChemText text={tag} />
                      </span>
                    ))}
                  </div>

                  <div className="portal-card__footer">
                    {isActive ? (
                      <button
                        type="button"
                        data-testid={`portal-open-${plant.id}`}
                        className="btn btn--primary portal-card__cta"
                        onClick={() => handleOpenPlant(plant)}
                      >
                        <span>
                          <ChemText text={plant.externalUrl ? portalCopy.openExternalLabel : ctaLabel} />
                        </span>
                        {plant.externalUrl ? (
                          <ExternalLink size={16} aria-hidden="true" />
                        ) : (
                          <ArrowRight size={16} aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        data-testid={`portal-card-${plant.id}-cta`}
                        className="btn portal-card__cta"
                        title={portalCopy.comingSoonNote}
                      >
                        <span>{ctaLabel}</span>
                        <Clock size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="heading-portal-initiatives"
          data-testid="portal-tum-carbon-section"
        >
          <div className="portal-section-head">
            <h2 id="heading-portal-initiatives" className="portal-section-title">
              <ChemText text={tumCarbonPortal.sectionHeading} />
            </h2>
          </div>

          <div className="portal-cards-grid">
            <article
              className="portal-card portal-card--tum-carbon"
              data-testid="portal-card-tum-carbon"
            >
              <div className="portal-card__top">
                <span className="portal-tum-carbon-badge-row">
                  <svg
                    className="portal-tum-carbon-emblem"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="6"
                      y1="17"
                      x2="18"
                      y2="7"
                      stroke="#be1522"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <circle cx="6" cy="17" r="3" fill="#be1522" />
                    <circle cx="12" cy="12" r="3.6" fill="#be1522" />
                    <circle cx="18" cy="7" r="3" fill="#be1522" />
                  </svg>
                  <span className="portal-card__code">{tumCarbonPortal.code}</span>
                </span>
                <span className="badge badge--syngas" data-testid="portal-status-tum-carbon">
                  {tumCarbonPortal.statusBadge}
                </span>
              </div>

              <div>
                <h3 className="portal-card__title">
                  <ChemText text={tumCarbonPortal.title} />
                </h3>
                <p className="portal-card__subtitle">
                  <ChemText text={tumCarbonPortal.subtitle} />
                </p>
              </div>

              <div className="portal-card__formula">
                <span className="portal-card__eq">
                  <ChemText text={tumCarbonPortal.formulaUnicode} />
                </span>
                <span className="portal-card__envelope">
                  <ChemText text={tumCarbonPortal.envelopeHint} />
                </span>
              </div>

              <dl className="portal-card__specs" data-testid="portal-specs-tum-carbon">
                <div className="portal-spec-item">
                  <dt className="portal-spec-item__label">
                    {tumCarbonPortal.specs.pathwayLabel}
                  </dt>
                  <dd className="portal-spec-item__value">
                    <ChemText text={tumCarbonPortal.specs.pathwayValue} />
                  </dd>
                </div>
                <div className="portal-spec-item">
                  <dt className="portal-spec-item__label">
                    {tumCarbonPortal.specs.sublimationLabel}
                  </dt>
                  <dd className="portal-spec-item__value mono tabular-nums">
                    <ChemText text={tumCarbonPortal.specs.sublimationValue} />
                  </dd>
                </div>
                <div className="portal-spec-item">
                  <dt className="portal-spec-item__label">
                    {tumCarbonPortal.specs.targetLabel}
                  </dt>
                  <dd className="portal-spec-item__value mono tabular-nums">
                    <ChemText text={tumCarbonPortal.specs.targetValue} />
                  </dd>
                </div>
                <div className="portal-spec-item">
                  <dt className="portal-spec-item__label">
                    {tumCarbonPortal.specs.statusLabel}
                  </dt>
                  <dd className="portal-spec-item__value">
                    <ChemText text={tumCarbonPortal.specs.statusValue} />
                  </dd>
                </div>
              </dl>

              <p className="portal-card__desc">
                <ChemText text={tumCarbonPortal.description} />
              </p>

              <div className="portal-card__tags">
                {tumCarbonPortal.tags.map((tag) => (
                  <span key={tag} className="portal-card__tag">
                    <ChemText text={tag} />
                  </span>
                ))}
              </div>

              <div className="portal-card__footer">
                <button
                  type="button"
                  data-testid="portal-open-tum-carbon"
                  className="btn btn--primary portal-card__cta"
                  onClick={() => navigateToTumCarbon('overview')}
                >
                  <span>
                    <ChemText text={tumCarbonPortal.ctaLabel} />
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </section>

        <footer className="portal-footer">
          <ChemText text={portalCopy.footerNote} />
        </footer>
      </main>
    </div>
  );
}
