import { Suspense, lazy } from 'react';
import { SimulationProvider } from './state/SimulationContext';
import { WorkbenchProvider, useWorkbench } from './state/WorkbenchContext';
import { ChemText } from './components/common/ChemText';
import { LiveKpiHeader } from './components/layout/LiveKpiHeader';
import { WorkbenchHeader } from './components/layout/WorkbenchHeader';
import { WorkbenchNav } from './components/layout/WorkbenchNav';
import { Plant3DErrorBoundary } from './components/plant3d/Plant3DErrorBoundary';
import { BriefingView } from './views/BriefingView';
import { ComparisonView } from './views/ComparisonView';
import { PlantExplorerView } from './views/PlantExplorerView';
import { PlantLabPortalView } from './views/PlantLabPortalView';
import { SimulatorView } from './views/SimulatorView';
import { ThermodynamicsView } from './views/ThermodynamicsView';

const Plant3DView = lazy(() => import('./views/Plant3DView'));

function AppShell() {
  const { activeRoute, activeTab, t } = useWorkbench();

  if (activeRoute === 'portal') {
    return <PlantLabPortalView />;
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
        <AppShell />
      </SimulationProvider>
    </WorkbenchProvider>
  );
}

export default App;
