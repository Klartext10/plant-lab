import { SimulationProvider } from './state/SimulationContext';
import { WorkbenchProvider, useWorkbench } from './state/WorkbenchContext';
import { LiveKpiHeader } from './components/layout/LiveKpiHeader';
import { WorkbenchHeader } from './components/layout/WorkbenchHeader';
import { WorkbenchNav } from './components/layout/WorkbenchNav';
import { BriefingView } from './views/BriefingView';
import { ComparisonView } from './views/ComparisonView';
import { PlantExplorerView } from './views/PlantExplorerView';
import { SimulatorView } from './views/SimulatorView';
import { ThermodynamicsView } from './views/ThermodynamicsView';

function AppShell() {
  const { activeTab, t } = useWorkbench();

  const renderView = () => {
    switch (activeTab) {
      case 'plant-explorer':
        return <PlantExplorerView />;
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
