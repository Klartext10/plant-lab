import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Layers3,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  ThermometerSnowflake,
  Workflow,
} from 'lucide-react';
import {
  TUM_CARBON_TEAMS,
  TUM_CARBON_TOTAL_LISTED_MEMBERS,
  type TumCarbonTeamDefinition,
  type TumCarbonTeamId,
} from '../../domain/tumCarbonTeams';
import { getTumCarbonStageById } from '../../domain/tumCarbonModel';
import { formatInteger } from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import '../../components/tumCarbon/tumCarbon.css';

function TeamCardIcon({ id }: { id: TumCarbonTeamId }) {
  switch (id) {
    case 'management-board':
      return <ShieldCheck size={22} aria-hidden="true" />;
    case 'operations-team':
      return <Briefcase size={22} aria-hidden="true" />;
    case 'sorbent-development':
      return <FlaskConical size={22} aria-hidden="true" />;
    case 'process-team':
      return <Workflow size={22} aria-hidden="true" />;
    case 'storage-team':
      return <Snowflake size={22} aria-hidden="true" />;
    case 'electronics-team':
      return <Cpu size={22} aria-hidden="true" />;
  }
}

export function TumCarbonDepartmentHubView() {
  const { navigateToPortal, navigateToTumCarbonTeam, setActiveTumCarbonTab, lang, t } =
    useWorkbench();
  const hubCopy = t.tumCarbon.hub;
  const deptCopy = t.tumCarbon.departments;
  const navTabs = t.tumCarbon.nav.tabs;

  const leadershipTeams = TUM_CARBON_TEAMS.filter(
    (team) => team.category === 'leadership-operations',
  );
  const engineeringTeams = TUM_CARBON_TEAMS.filter((team) => team.category === 'engineering');

  const renderTeamCard = (team: TumCarbonTeamDefinition) => {
    const teamCopy = deptCopy.teams[team.id];
    const isVerified = team.sourceStatus === 'website-verified';

    return (
      <article
        key={team.id}
        className="tc-hub-card"
        data-testid={`tum-carbon-team-card-${team.id}`}
      >
        <div className="tc-hub-card__top">
          <div className="tc-hub-card__icon">
            <TeamCardIcon id={team.id} />
          </div>
          <div className="tc-hub-card__badges">
            <span className="tc-hub-card__code mono">{team.code}</span>
            <span
              className={`badge ${isVerified ? 'badge--hydrogen' : 'badge--thermal'}`}
              data-testid={`tum-carbon-team-status-${team.id}`}
            >
              {isVerified ? (
                <CheckCircle2 size={12} aria-hidden="true" style={{ marginRight: '4px' }} />
              ) : (
                <AlertTriangle size={12} aria-hidden="true" style={{ marginRight: '4px' }} />
              )}
              {hubCopy.sourceStatusLabels[team.sourceStatus]}
            </span>
          </div>
        </div>

        <div>
          <h3 className="tc-hub-card__title">{team.officialName}</h3>
          <p className="tc-hub-card__subtitle">
            <ChemText text={teamCopy.subtitle} />
          </p>
        </div>

        <p className="tc-hub-card__summary">
          <ChemText text={teamCopy.summary} />
        </p>

        <div className="tc-hub-card__meta">
          <span className="tc-hub-card__members mono">
            {formatInteger(team.listedMembersOnWebsite, lang)} {hubCopy.membersUnit}
          </span>
        </div>

        <div className="tc-hub-card__block">
          <span className="tc-hub-card__label">{hubCopy.stagesLabel}</span>
          <div className="tc-pill-list">
            {team.primaryStages.map((stageId) => {
              const stage = getTumCarbonStageById(stageId);
              return (
                <span key={stageId} className="badge badge--syngas mono">
                  {stage.tag}
                </span>
              );
            })}
          </div>
        </div>

        <div className="tc-hub-card__block">
          <span className="tc-hub-card__label">{hubCopy.rolesLabel}</span>
          {team.websiteRoles.length > 0 ? (
            <div className="tc-pill-list">
              {team.websiteRoles.map((role) => (
                <span key={role} className="badge badge--neutral">
                  <ChemText text={role} />
                </span>
              ))}
            </div>
          ) : (
            <span className="tc-hub-card__muted">{hubCopy.noRolesListed}</span>
          )}
        </div>

        <div className="tc-hub-card__block">
          <span className="tc-hub-card__label">{hubCopy.modulesLabel}</span>
          <div className="tc-pill-list">
            {teamCopy.moduleBadges.map((label) => (
              <span key={label} className="tc-module-chip">
                <ChemText text={label} />
              </span>
            ))}
          </div>
        </div>

        <div className="tc-hub-card__footer">
          <button
            type="button"
            className="btn btn--primary tc-hub-card__cta"
            data-testid={`tum-carbon-enter-${team.id}`}
            onClick={() => navigateToTumCarbonTeam(team.id)}
          >
            <span>{hubCopy.enterCta}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="tc-hub" data-testid="tum-carbon-department-hub">
      <section className="tc-hub-hero">
        <div className="tc-hub-hero__top">
          <a
            href="/"
            className="tc-hub-back-link"
            data-testid="hub-back-plant-lab"
            onClick={(e) => {
              e.preventDefault();
              navigateToPortal();
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{hubCopy.backToPortalLabel}</span>
          </a>
          <span className="tc-hub-hero__eyebrow">{hubCopy.eyebrow}</span>
        </div>

        <h1 className="tc-hub-hero__title">
          <ChemText text={hubCopy.title} />
        </h1>
        <p className="tc-hub-hero__subtitle">
          <ChemText text={hubCopy.subtitle} />
        </p>

        <div className="tc-hub-stats">
          <div className="tc-hub-stat">
            <span className="tc-hub-stat__value mono">
              {formatInteger(TUM_CARBON_TEAMS.length, lang)}
            </span>
            <span className="tc-hub-stat__label">{t.tumCarbon.nav.subteamsCountLabel}</span>
          </div>
          <div className="tc-hub-stat">
            <span className="tc-hub-stat__value mono">
              {formatInteger(TUM_CARBON_TOTAL_LISTED_MEMBERS, lang)}
            </span>
            <span className="tc-hub-stat__label">{hubCopy.membersUnit}</span>
          </div>
          <div className="tc-hub-stat">
            <span className="tc-hub-stat__value mono">250 ppm</span>
            <span className="tc-hub-stat__label">{t.tumCarbon.nav.targetHorizonLabel}</span>
          </div>
        </div>
      </section>

      <aside className="tc-disclaimer" data-testid="tum-carbon-hub-source-note" role="note">
        <div className="tc-disclaimer__head">
          <AlertTriangle size={16} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
          <span className="badge badge--thermal">{hubCopy.sourceNoteBadge}</span>
          <h2 className="tc-disclaimer__title">
            <ChemText text={hubCopy.sourceNoteTitle} />
          </h2>
        </div>
        <p className="tc-disclaimer__body">
          <ChemText text={hubCopy.sourceNoteBody} />
        </p>
      </aside>

      <section className="tc-hub-group" aria-labelledby="heading-tc-engineering-teams">
        <h2 id="heading-tc-engineering-teams" className="tc-hub-group__title">
          {hubCopy.categoryEngineering}
        </h2>
        <div className="tc-hub-grid" data-testid="tum-carbon-team-grid">
          {engineeringTeams.map(renderTeamCard)}
        </div>
      </section>

      <section className="tc-hub-group" aria-labelledby="heading-tc-leadership-teams">
        <h2 id="heading-tc-leadership-teams" className="tc-hub-group__title">
          {hubCopy.categoryLeadership}
        </h2>
        <div className="tc-hub-grid tc-hub-grid--two">
          {leadershipTeams.map(renderTeamCard)}
        </div>
      </section>

      <section className="tc-hub-shared" aria-labelledby="heading-tc-shared-tools">
        <div>
          <h2 id="heading-tc-shared-tools" className="tc-section__heading">
            {hubCopy.sharedStripTitle}
          </h2>
          <p className="tc-section__intro" style={{ marginTop: '6px' }}>
            <ChemText text={hubCopy.sharedStripIntro} />
          </p>
        </div>
        <div className="tc-hub-shared__actions">
          <button
            type="button"
            className="btn"
            data-testid="hub-open-pathway"
            onClick={() => setActiveTumCarbonTab('pathway')}
          >
            <Layers3 size={15} aria-hidden="true" />
            <span>{navTabs.pathway.shortLabel}</span>
          </button>
          <button
            type="button"
            className="btn"
            data-testid="hub-open-simulator"
            onClick={() => setActiveTumCarbonTab('simulator')}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>{navTabs.simulator.shortLabel}</span>
          </button>
          <button
            type="button"
            className="btn"
            data-testid="hub-open-thermodynamics"
            onClick={() => setActiveTumCarbonTab('thermodynamics')}
          >
            <ThermometerSnowflake size={15} aria-hidden="true" />
            <span>{navTabs.thermodynamics.shortLabel}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
