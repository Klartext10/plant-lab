import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

describe('TUM Carbon Foundation UI & Navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('opens TUM Carbon from the portal, navigates tabs & pathway stages, switches DE/EN, and returns to /', () => {
    render(<App />);

    expect(screen.getByTestId('portal-card-tum-carbon')).toBeInTheDocument();
    expect(screen.getByTestId('portal-status-tum-carbon')).toHaveTextContent('Fundament');

    // Navigate from Portal to /tum-carbon (Department Hub first)
    fireEvent.click(screen.getByTestId('portal-open-tum-carbon'));
    expect(window.location.pathname).toBe('/tum-carbon');
    expect(screen.getByTestId('tum-carbon-hub-shell')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-department-hub')).toBeInTheDocument();

    // Jump to shared workbench overview via Process Team -> overview tab
    fireEvent.click(screen.getByTestId('tum-carbon-enter-process-team'));
    expect(window.location.pathname).toBe('/tum-carbon/process-team');
    fireEvent.click(screen.getByTestId('tum-carbon-nav-overview'));
    expect(window.location.pathname).toBe('/tum-carbon/overview');
    expect(screen.getByTestId('tum-carbon-workbench')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-disclaimer')).toBeInTheDocument();

    const overview = screen.getByTestId('tum-carbon-overview');
    expect(overview).toBeInTheDocument();
    expect(overview).toHaveTextContent('250 ppm');
    expect(overview).toHaveTextContent('CO₂');
    expect(screen.getByTestId('tum-carbon-placeholders')).toHaveTextContent('TBD');

    // Switch to Pathway tab (/tum-carbon/pathway)
    fireEvent.click(screen.getByTestId('tum-carbon-nav-pathway'));
    expect(window.location.pathname).toBe('/tum-carbon/pathway');
    expect(screen.getByTestId('tum-carbon-pathway')).toBeInTheDocument();

    // Select Dry-Ice stage (TC-300) and verify DE formatting (-78,5 °C)
    fireEvent.click(screen.getByTestId('tum-carbon-stage-dry-ice-capture'));
    const inspector = screen.getByTestId('tum-carbon-stage-inspector');
    expect(inspector).toHaveTextContent('TC-300');
    expect(inspector).toHaveTextContent('-78,5 °C');

    // Switch DE -> EN and verify -78.5 °C formatting and EN labels
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(document.documentElement.lang).toBe('en');
    expect(inspector).toHaveTextContent('-78.5 °C');
    expect(screen.getByTestId('tum-carbon-nav-subteams')).toHaveTextContent('Subteam Workstreams');

    // Switch back to DE
    fireEvent.click(screen.getByTestId('lang-de'));
    expect(document.documentElement.lang).toBe('de');

    // Switch to Subteams tab (/tum-carbon/subteams) and verify all 4 subteams render
    fireEvent.click(screen.getByTestId('tum-carbon-nav-subteams'));
    expect(window.location.pathname).toBe('/tum-carbon/subteams');
    expect(screen.getByTestId('tum-carbon-subteams')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-subteam-process-thermo')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-subteam-mechanics-cad-demonstrator')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-subteam-balance-storage')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-subteam-outreach-sponsors')).toBeInTheDocument();

    // Return to Plant Lab Portal via back link
    fireEvent.click(screen.getByTestId('nav-back-plant-lab'));
    expect(window.location.pathname).toBe('/');
    expect(screen.getByTestId('plant-lab-portal')).toBeInTheDocument();
  });
});
