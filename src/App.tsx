import { Suspense, lazy } from 'react';
import { LindePlantProvider } from './context/LindePlantContext';
import { TumCarbonProvider } from './context/TumCarbonContext';
import { SimulationProvider } from './state/SimulationContext';
import { WorkbenchProvider, useWorkbench } from './state/WorkbenchContext';
import { ChemText } from './components/common/ChemText';
import { LiveKpiHeader } from './components/layout/LiveKpiHeader';
import { WorkbenchHeader } from './components/layout/WorkbenchHeader';
import { WorkbenchNav } from './components/layout/WorkbenchNav';
import { LindeHeader } from './components/linde/LindeHeader';
import { LindeLiveKpiHeader } from './components/linde/LindeLiveKpiHeader';
import { LindeNav } from './components/linde/LindeNav';
import { Plant3DErrorBoundary } from './components/plant3d/Plant3DErrorBoundary';
import { TumCarbonHeader } from './components/tumCarbon/TumCarbonHeader';
import { TumCarbonLiveKpiHeader } from './components/tumCarbon/TumCarbonLiveKpiHeader';
import { TumCarbonNav } from './components/tumCarbon/TumCarbonNav';
import { BriefingView } from './views/BriefingView';
import { ComparisonView } from './views/ComparisonView';
import { PlantExplorerView } from './views/PlantExplorerView';
import { PlantLabPortalView } from './views/PlantLabPortalView';
import { SimulatorView } from './views/SimulatorView';
import { ThermodynamicsView } from './views/ThermodynamicsView';
import { LindeComparisonView } from './views/linde/LindeComparisonView';
import { LindePlantExplorerView } from './views/linde/LindePlantExplorerView';
import { LindeSimulatorView } from './views/linde/LindeSimulatorView';
import { LindeThermodynamicsView } from './views/linde/LindeThermodynamicsView';
import { TumCarbonDepartmentHubView } from './views/tumCarbon/TumCarbonDepartmentHubView';
import { TumCarbonTeamWorkspaceView } from './views/tumCarbon/TumCarbonTeamWorkspaceView';
import { TumCarbonView } from './views/tumCarbon/TumCarbonView';

const Plant3DView = lazy(() => import('./views/Plant3DView'));
const Linde3DView = lazy(() => import('./views/linde/Linde3DView'));

function AppShell() {
  const { activeRoute, activeTab, activeTumCarbonTab, activeTumCarbonTeam, t } = useWorkbench();

  if (activeRoute === 'portal') {
    return <PlantLabPortalView />;
  }

  if (activeRoute === 'tum-carbon') {
    if (activeTumCarbonTeam === null && activeTumCarbonTab === 'hub') {
      return (
        <div className="workbench-app tum-carbon-theme" data-testid="tum-carbon-hub-shell">
          <a className="skip-link" href="#main-content">
            {t.shell.common.skipToContent}
          </a>
          <TumCarbonHeader />
          <main id="main-content" className="tc-hub-main">
            <TumCarbonDepartmentHubView />
          </main>
        </div>
      );
    }

    if (activeTumCarbonTeam !== null) {
      return (
        <div className="workbench-app tum-carbon-theme" data-testid="tum-carbon-workbench">
          <a className="skip-link" href="#main-content">
            {t.shell.common.skipToContent}
          </a>
          <TumCarbonHeader />
          <TumCarbonLiveKpiHeader />
          <div className="workbench-body">
            <TumCarbonNav />
            <main id="main-content" className="workbench-main">
              <TumCarbonTeamWorkspaceView teamId={activeTumCarbonTeam} />
            </main>
          </div>
        </div>
      );
    }

    return (
      <div className="workbench-app tum-carbon-theme" data-testid="tum-carbon-workbench">
        <a className="skip-link" href="#main-content">
          {t.shell.common.skipToContent}
        </a>
        <TumCarbonHeader />
        <TumCarbonLiveKpiHeader />
        <div className="workbench-body">
          <TumCarbonNav />
          <main id="main-content" className="workbench-main">
            <div
              role="tabpanel"
              id={`panel-tum-carbon-${activeTumCarbonTab}`}
              aria-labelledby={`tab-tum-carbon-${activeTumCarbonTab}`}
              tabIndex={0}
              className="workbench-tabpanel"
            >
              <TumCarbonView />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (activeRoute === 'linde') {
    const renderLindeView = () => {
      switch (activeTab) {
        case 'plant-explorer':
          return <LindePlantExplorerView />;
        case 'plant-3d':
          return (
            <Plant3DErrorBoundary labels={t.plant3d.error}>
              <Suspense
                fallback={
                  <section
                    className="view-shell"
                    data-testid="linde3d-loading"
                    aria-busy="true"
                  >
                    <div className="panel">
                      <h2 style={{ margin: '0 0 6px', fontSize: '18px' }}>
                        <ChemText text={t.plant3d.loading.title} />
                      </h2>
                      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                        <ChemText text={t.plant3d.loading.description} />
                      </p>
                    </div>
                  </section>
                }
              >
                <Linde3DView />
              </Suspense>
            </Plant3DErrorBoundary>
          );
        case 'simulator':
          return <LindeSimulatorView />;
        case 'thermodynamics':
          return <LindeThermodynamicsView />;
        case 'comparison':
          return <LindeComparisonView />;
        default:
          return <LindePlantExplorerView />;
      }
    };

    return (
      <div className="workbench-app" data-testid="linde-workbench">
        <a className="skip-link" href="#main-content">
          {t.shell.common.skipToContent}
        </a>
        <LindeHeader />
        <LindeLiveKpiHeader />
        <div className="workbench-body">
          <LindeNav />
          <main id="main-content" className="workbench-main">
            <div
              role="tabpanel"
              id={`panel-${activeTab}`}
              aria-labelledby={`tab-${activeTab}`}
              tabIndex={0}
              className="workbench-tabpanel"
            >
              {renderLindeView()}
            </div>
          </main>
        </div>
      </div>
    );
  }

  const renderView = () => {
    switch (activeTab) {
      case 'plant-explorer':
        return <PlantExplorerView />;
      case 'plant-3d':
        return (
          <Plant3DErrorBoundary labels={t.plant3d.error}>
            <Suspense
              fallback={
                <section
                  className="view-shell"
                  data-testid="plant3d-loading"
                  aria-busy="true"
                >
                  <div className="panel">
                    <h2 style={{ margin: '0 0 6px', fontSize: '18px' }}>
                      <ChemText text={t.plant3d.loading.title} />
                    </h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                      <ChemText text={t.plant3d.loading.description} />
                    </p>
                  </div>
                </section>
              }
            >
              <Plant3DView />
            </Suspense>
          </Plant3DErrorBoundary>
        );
      case 'simulator':
        return <SimulatorView />;
      case 'thermodynamics':
        return <ThermodynamicsView />;
      case 'comparison':
        return <ComparisonView />;
      case 'briefing':
        return <BriefingView />;
    }
  };

  return (
    <div className="workbench-app">
      <a className="skip-link" href="#main-content">
        {t.shell.common.skipToContent}
      </a>
      <WorkbenchHeader />
      <LiveKpiHeader />
      <div className="workbench-body">
        <WorkbenchNav />
        <main id="main-content" className="workbench-main">
          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
            className="workbench-tabpanel"
          >
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}

export function App() {
  return (
    <WorkbenchProvider>
      <SimulationProvider>
        <LindePlantProvider>
          <TumCarbonProvider>
            <AppShell />
          </TumCarbonProvider>
        </LindePlantProvider>
      </SimulationProvider>
    </WorkbenchProvider>
  );
}

export default App;
