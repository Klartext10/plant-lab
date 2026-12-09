# Project: CARBOLITH

> **Modular On-Plant Bosch CO₂-to-Carbon System · Technical Reference Concept**  
> **DE:** *Modulare On-Plant-Bosch-CO₂-Konversion · Technisches Referenzkonzept*  
> **Project Root:** `/home/antigravity/carbolith`  
> **Source Spec:** `/home/antigravity/.agents/teamwork/ORIGINAL_REQUEST.md`

---

## Architecture

CARBOLITH is an interactive bilingual (`DE` default / `EN` live switch) **Precision Industrial Engineering Workbench** built with **Vite 8 + React 19 + TypeScript (~5.9.3) + Semantic CSS Design Tokens (`[data-theme="dark" | "light"]`)**, offline self-hosted `@fontsource/ibm-plex-sans` + `@fontsource/jetbrains-mono` typography, and **zero external runtime charting/3D bloat** (bespoke interactive `viewBox` SVGs for both the 2D Isometric/P&ID plant schematic and the `350–850 °C` thermodynamic equilibrium charts).

### High-Level Module Boundaries & Data Flow
1. **Pure Scientific & Engineering Domain (`src/domain/`, 0 React imports, 100% Vitest unit-tested):**
   - `chemistryConstants.ts`: IUPAC 2021 molar masses (`C = 12.011`, `H = 1.008`, `O = 15.999`, `CO₂ = 44.009`, `H₂ = 2.016`, `H₂O = 18.015`, `CO = 28.010`, `CH₄ = 16.043 g/mol`), CODATA/NIST `ΔH°₂₉₈`, Shomate polynomial parameters (`298–1300 K`), and JANAF graphite `G°(T)` table.
   - `simulatorEngine.ts`: Deterministic stoichiometric balance (`1,000.00 kg CO₂ + 91.62 kg H₂ → 272.92 kg C(s) + 818.70 kg H₂O`), solid carbon volume & logistics, PEM electrolyzer (`50–55 kWh/kg H₂`), capture/BoP power & steam integration, Net-CO₂ abatement & grid break-even (`~185 g CO₂e/kWh`), 40-ft ISO container reference sizing, OPEX (`€/t CO₂`) & toggleable EU-ETS / carbon valorization corridor, plus 4 calibrated industrial site presets.
   - `thermodynamicsEngine.ts`: Evaluates exact NIST Shomate + JANAF `ΔH°(T)`, `ΔG°(T)`, `log10(Kp)` across `350–850 °C` for Bosch overall, RWGS, CO-Hydrogenation, Boudouard, and Sabatier; exposes verified `1 bar` & `5 bar` equilibrium carbon/gas distribution (`bosch-selective`, `full-cho`, `s-bosch` Stage-1 RWGS @ 800 °C + knockout + Stage-2 CFR @ 550 °C) and kinetics vs. coking risk profiles.
   - `plantModel.ts`: Models the 6 plant modules (`U-100`..`U-600`) and 7 mass/energy streams (`flue_gas`, `co2_pure`, `green_h2`, `syngas`, `h2o_recycle`, `solid_carbon`, `waste_heat`) under `single-stage` vs. `s-Bosch` topology, scaling live stream flow rates (`kg/h`, `t/a`, `MW`) from `SimulationOutput`.
   - `comparisonData.ts`: Structured dataset comparing **On-Plant Bosch** vs. **Classical CCS** vs. **Sabatier Methanation** across 8 criteria, 4 filter categories, and 4 decision scenarios.
2. **State & Bilingual Localization (`src/state/`, `src/i18n/`):**
   - `WorkbenchContext`: `activeTab` (defaults to `'plant-explorer'`), `lang` (`'de'` default | `'en'`, persisted in `localStorage` + `?lang=`, updates `<html lang>` & `<title>`), `theme` (`'dark'` default | `'light'`, updates `data-theme`).
   - `SimulationContext`: Shared `SimulatorInputs` + `SimulationOutput` + `reactorMode` (`'single-stage' | 's-bosch'`), keeping `LiveKpiHeader`, `PlantExplorerView`, and `SimulatorView` synchronized.
   - `i18n`: Modular typed dictionaries (`shell.ts`, `plantSimulator.ts`, `thermoMatrixBriefing.ts`) merged into strict `TranslationDictionary` (`de.ts`, `en.ts`) so missing keys fail `tsc -b`; `formatters.ts` provides locale `Intl.NumberFormat` (`de-DE` vs. `en-US`).
3. **Presentation Layer (`src/components/`, `src/views/`):**
   - Persistent `WorkbenchHeader` + `LiveKpiHeader` + `WorkbenchNav` launching directly on `PlantExplorerView`, plus `SimulatorView`, `ThermodynamicsView`, `ComparisonView`, and `BriefingView`.
   - Strict design discipline: Dark Engineering (`#0b0f14` canvas, `#111720`/`#18202c` surfaces) & Light CleanTech (`#f3f6f9` canvas, `#ffffff`/`#eaf0f6` surfaces), WCAG AA (`>= 4.5:1` text, `>= 3:1` UI), `tabular-nums`, NO purple/violet accents on dark (use teal-mint `#2dd4bf` for `syngas`), NO glowing card outlines, NO headline biscuit pills or grid background meshes.

---

## Feature Inventory

Every feature from Step 0 Surveys (`F1`–`F7` + scientific specs) is assigned to an explicit Implementation Milestone (`M1`, `M2`, `M3`) and verified by E2E (`M4`):

| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| 1 | `F1.1` Project Scaffold & Design Tokens | Vite 8 + React 19 + TS `~5.9.3` + Vitest 5 + ESLint 10 + Playwright `1.65.2`; `tokens.css` (Dark Engineering default / Light CleanTech), `global.css`, offline `@fontsource` IBM Plex Sans & JetBrains Mono | M1 | Survey 1 & 3 |
| 2 | `F1.2` Workbench Shell & Live `DE \| EN` / `Dark \| Light` | `WorkbenchHeader` (CARBOLITH geometric emblem + neutral reference badge), `DE \| EN` toggle (`de` default, `Intl.NumberFormat`), `Dark \| Light` toggle (`dark` default), `WorkbenchNav` (5 tabs, starts on `plant-explorer`) | M1 | Survey 1 & `ORIGINAL_REQUEST` |
| 3 | `F1.3` Synced `LiveKpiHeader` & State Contexts | `WorkbenchContext` + `SimulationContext`; compact live KPI strip (`CO₂`, `H₂`, `C(s)`, `H₂O`, `MWh/a`, Net-CO₂ status badge) visible across views | M1 | Survey 1 & `ORIGINAL_REQUEST` |
| 4 | `F1.4` Scientific Domain Core & Unit Tests | Pure TS `chemistryConstants`, `simulatorEngine`, `thermodynamicsEngine` (NIST Shomate + JANAF C(gr)), `plantModel`, `comparisonData` + Vitest unit tests (stoichiometry, mass balance = 0, Hess's Law, crossovers, net-CO₂ breakeven, i18n parity) | M1 | Survey 2 & 3 |
| 5 | `F1.5` Safe Chemical Typography | `ChemText` / Unicode formatting ensuring `CO₂`, `H₂`, `H₂O`, `CH₄`, `O₂`, `H₂S`, `SO₂`, `ΔH°₂₉₈`, `ΔG°(T)` throughout | M1 | Survey 1 & 3 |
| 6 | `F2.1` Interactive 2D Isometric/P&ID SVG Schematic | `viewBox="0 0 1200 680"` schematic with all 6 plant modules (`U-100`..`U-600`) & 7 animated directional streams (`flue_gas`, `co2_pure`, `green_h2`, `syngas`, `h2o_recycle`, `solid_carbon`, `waste_heat`), Play/Pause + `prefers-reduced-motion` | M2 | Survey 2 & 3 |
| 7 | `F2.2` `1-Stage` ↔ `2-Stage s-Bosch` Topology Switch | Dynamic SVG morphing (`U-400` ↔ `U-400A` RWGS + `U-400K` H₂O Knockout + `U-400B` C-Reactor + Syngas & knockout condensate streams), globally synced with Simulator | M2 | Survey 2 & 3 |
| 8 | `F2.3` Clickable/Keyboard Modules & Sticky Inspector | All 6 modules selectable via SVG click, `Tab`/`Enter`/`Space`, and `375px` mobile quick-select strip; `ModuleInspector` shows function, `T`/`p`, reaction equation, catalysts/materials, scaled flows, engineering notes | M2 | Survey 1, 2 & 3 |
| 9 | `F3.1` Simulator Presets & Stoichiometric Sliders | 4 presets (`Zementwerk`, `Stahlwerk/Gießerei`, `Biogas/Chemie`, `KMU-Heizkraftwerk`) + `CO₂` slider (`500–50,000 t/a`), electrolyzer (`50–55 kWh/kg H₂`), capture/waste-heat/water-recovery controls | M2 | Survey 1 & 2 |
| 10 | `F3.2` Mass/Energy Balance, 40-ft Containers & Net-CO₂ | Annual & per-tonne balance (`Input = Output` conservation readout), solid C bulk & true volume, 40-ft ISO container Technical Reference Model, grid intensity slider/presets (`DE 352/406`, `EU 179`, `Wind/PV`) + red net-negative warning above break-even (`~185 g/kWh`) | M2 | Survey 2 |
| 11 | `F3.3` OPEX & Toggleable EU-ETS / C-Valorization Corridor | Gross OPEX (`€/t CO₂`), toggleable reference corridor (EU-ETS `€/t CO₂` on net-abated CO₂ only + C product tiers: Filler, Carbon Black, Graphite, Battery Anode w/ purification caveat), Mass & Energy SVG chart | M2 | Survey 1 & 2 |
| 12 | `F4.1` Thermodynamics Equations (`Overall` ↔ `Sub-Reactions`) | Toggle between Overall Bosch (`-90.1` steam / `-178.2 kJ/mol` liq) and Sub-Reactions (RWGS `+41.2`, CO-Hyd `-131.3`, Boudouard `-172.5`, Sabatier `-165.0 kJ/mol`) + catalyst strip (`Fe`, `Ni`, `Co`, `Ru`) & s-Bosch note | M3 | Survey 2 & 3 |
| 13 | `F4.2` Interactive `350–850 °C` Equilibrium & Kinetics Chart | Temperature slider + 3 regime jump buttons + bespoke SVG dual-mode chart: (a) Carbon Fate (`C(s)`, `CH₄`, `CO` @ `1 bar`/`5 bar`/`s-Bosch`) + synchronized Kinetics vs. Coking Risk strip; (b) `ΔG°(T)` crossover curves (`589/631/674/701/823 °C`) | M3 | Survey 2 & 3 |
| 14 | `F5.1` Filterable Technology Comparison Matrix | On-Plant Bosch vs. Classical CCS vs. Sabatier across 8 criteria, 4 category filter pills, 4 scenario focus buttons, responsive desktop table / `375px` stacked cards | M3 | Survey 2 & 3 |
| 15 | `F6.1` Concept Briefing & Engineering Honesty View | 3 audience tabs (Plant Operators, Process Engineers, Investors/Researchers), full honesty cards (coking/cartridges/fluidized-bed, `4.6–5.0 MWh/t` + grid reality, flue gas sulfur/`O₂` limits, carbon outlet purity caveat), explicit Reference Concept disclosure (zero fake logos/certificates) | M3 | Survey 1, 2 & 3 |
| 16 | `F7.1` Integration Tests, A11y & Responsive Polish | `appSmoke.test.tsx`, WCAG AA contrast verification, full keyboard operability, zero `375px`/`1440px` horizontal overflow, zero console errors | M3 | Survey 1 & 3 |
| 17 | `F7.2` Opaque-Box E2E Test Suite (Tiers 1–4) & Tier-5 Verification | Streamlined Playwright `1.65.2` suite (`1440x900` & `375x812`) verifying all user flows, `DE/EN`, `Dark/Light`, plus Tier-5 adversarial coverage hardening & whole-project audit | E2E Track & M4 | Survey 3 & `ORIGINAL_REQUEST` |

---

## Milestones

Compact, token-efficient 3-milestone implementation + parallel E2E testing track + Final Milestone (max 50% weekly usage strategy):

| # | Name | Scope | Dependencies | Status |
|---|---|---|---|---|
| M1 | Foundation, Shell, i18n & Scientific Core | Scaffold `/home/antigravity/carbolith`, install deps (`typescript@~5.9.3`, `@playwright/test@1.65.2` w/ `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`, `@fontsource/*`), implement `tokens.css`/`global.css`, `WorkbenchContext`/`SimulationContext`, modular `DE/EN` i18n, `WorkbenchHeader`/`LiveKpiHeader`/`WorkbenchNav`/`App.tsx` (with typed view shells for M2/M3), and all `src/domain/*` pure engines + Vitest unit tests | none | DONE (16/16 unit tests, typecheck/lint/build pass, Auditor CLEAN) |
| M2 | Plant Explorer P&ID & On-Plant Simulator | Implement `PlantExplorerView` (`PlantPidSvg`, `ModuleInspector`, 6 modules, 7 animated streams, `single-stage` ↔ `s-Bosch` toggle, mobile strip) + `SimulatorView` (`SimulatorControls`, `MassBalanceChart`, `EconomicsCorridorPanel`, 4 presets, Net-CO₂ & OPEX corridor) + `plantSimulator` i18n slices (`de`/`en`) | M1 | IN_PROGRESS (`738376dd016300c4590b0220ffa27137`) |
| M3 | Thermodynamics, Matrix, Briefing & A11y Polish | Implement `ThermodynamicsView` (`ReactionEquationsPanel`, `ThermoEquilibriumSvg`), `ComparisonView` (`ComparisonMatrixTable`), `BriefingView`, `thermoMatrixBriefing` i18n slices (`de`/`en`), `appSmoke.test.tsx`, WCAG AA / keyboard / `375px` responsive polish | M1 (runs parallel to M2) | IN_PROGRESS (`c8eda162f5c3c34df66957e1899f9426`) |
| E2E | Opaque-Box E2E Test Suite (Parallel Track) | Design `TEST_INFRA.md`, write requirement-driven Playwright Tiers 1–4 E2E suite in `/home/antigravity/carbolith/e2e/` using `PROJECT.md` ARIA/`data-testid` contracts, publish `TEST_READY.md` | M1 (`package.json` for running, can draft `TEST_INFRA.md` + specs immediately) | IN_PROGRESS (`e4133f0d6bed554f9a68f14949514c04`) |
| M4 | Final Milestone: E2E Tiers 1–4 Pass + Tier-5 Hardening | Phase 1: execute `TEST_READY.md` Tiers 1–4 at `1440x900` & `375x812` and fix any issues until 100% pass; Phase 2: white-box Tier-5 adversarial hardening (`2` Challengers + Worker + Reviewer) + whole-project Forensic Audit | M1, M2, M3, E2E (`TEST_READY.md`) | PLANNED |

---

## Interface Contracts

### 1. Core TypeScript Interfaces (`src/domain/types.ts` & `src/state/`)
```ts
export type Language = 'de' | 'en';
export type ThemeMode = 'dark' | 'light';
export type WorkbenchTabId = 'plant-explorer' | 'simulator' | 'thermodynamics' | 'comparison' | 'briefing';
export type ReactorMode = 'single-stage' | 's-bosch';

export type PlantModuleId =
  | 'flue-gas-treatment'
  | 'co2-capture'
  | 'electrolyzer-water-loop'
  | 'bosch-reactor'
  | 'heat-exchanger-condenser'
  | 'carbon-discharge';

export type StreamId =
  | 'flue_gas'
  | 'co2_pure'
  | 'green_h2'
  | 'syngas'
  | 'h2o_recycle'
  | 'solid_carbon'
  | 'waste_heat';

export type IndustryPresetId = 'cement' | 'steel' | 'biogas' | 'sme-chp' | 'custom';
export type CaptureTechId = 'amine' | 'psa-membrane';
export type GridMixPresetId = 'wind-solar' | 'eu-mix' | 'de-grid' | 'coal-heavy' | 'custom';
export type CarbonProductTierId = 'storage' | 'concrete-asphalt' | 'carbon-black' | 'battery-graphite';

export interface SimulatorInputs {
  presetId: IndustryPresetId;
  annualCo2Tonnes: number;              // 500 .. 50000 t/a
  electrolyzerKwhPerKgH2: number;      // 50 .. 55 kWh/kg H₂ (default 52.5)
  captureTech: CaptureTechId;          // 'amine' | 'psa-membrane'
  wasteHeatCoveragePct: number;        // 0 .. 100 %
  waterRecoveryPct: number;            // 80 .. 100 % (default 95)
  bulkDensityKgM3: number;             // 300 .. 600 kg/m³ (default 450)
  electricityPriceEurPerMwh: number;   // 10 .. 200 €/MWh (default 45)
  gridPresetId: GridMixPresetId;
  gridIntensityGCo2PerKwh: number;     // 0 .. 850 g CO₂e/kWh (default 24 wind/solar surplus)
  reactorMode: ReactorMode;            // synced with P&ID Explorer (default 's-bosch')
  showReferenceCorridor: boolean;      // toggleable EU-ETS & C valorization corridor
  etsPriceEurPerTCo2: number;          // 40 .. 150 €/t CO₂ (default 82)
  carbonProductTier: CarbonProductTierId; // default 'concrete-asphalt'
  carbonPriceEurPerTC: number;         // configurable/preset-linked €/t C
}

export interface SimulationOutput {
  perTonneCo2Kg: { co2In: number; h2In: number; cOut: number; h2oOut: number };
  annual: {
    co2InputTonnes: number;
    h2InputTonnes: number;
    carbonOutputTonnes: number;
    h2oLoopTonnes: number;
    makeupWaterM3Yr: number;
    massConservationDeltaTonnes: number; // |in - out| < 1e-6
    carbonBulkVolumeM3Yr: number;
    carbonTrueVolumeM3Yr: number;
  };
  energy: {
    electrolyzerMwhYr: number;
    electrolyzerMw: number;            // at 8000 h/yr
    captureElecMwhYr: number;
    captureNetHeatMwhThYr: number;
    boschBopMwhYr: number;
    totalElecMwhYr: number;
    specificElecMwhPerTCo2: number;
  };
  sizing: {
    electrolyzerContainers: number;
    capturePretreatContainers: number;
    reactorCarbonContainers: number;
    totalContainers40Ft: number;
    footprintM2: number;
  };
  emissions: {
    elecEmissionsTonnesYr: number;
    thermalEmissionsTonnesYr: number;
    netCo2AbatedTonnesYr: number;
    netAbatementPct: number;
    breakevenGridIntensityGPerKwh: number;
    isNetCo2Negative: boolean;
  };
  economics: {
    elecCostEurYr: number;
    heatCostEurYr: number;
    consumablesCostEurYr: number;
    totalOpexEurYr: number;
    totalOpexEurPerTCo2: number;
    etsAvoidanceEurPerTCo2: number;
    carbonRevenueEurPerTCo2: number;
    netCostAfterCorridorEurPerTCo2: number;
  };
}
```

### 2. Stable Accessibility & E2E Contract (`data-testid` + ARIA Roles)
To ensure M2/M3 UI implementations and the parallel E2E Testing Track stay 100% compatible without cross-file coupling:
- **Shell & Header:**
  - Language buttons: `data-testid="lang-de"`, `data-testid="lang-en"` inside `role="radiogroup"`.
  - Theme toggle: `data-testid="theme-toggle"` (sets `<html data-theme="dark|light">`).
  - Workbench navigation tabs (`role="tablist"`): `data-testid="nav-plant-explorer"`, `data-testid="nav-simulator"`, `data-testid="nav-thermodynamics"`, `data-testid="nav-comparison"`, `data-testid="nav-briefing"`.
  - Live KPI Header: `data-testid="kpi-header"`, cards `data-testid="kpi-co2"`, `data-testid="kpi-h2"`, `data-testid="kpi-carbon"`, `data-testid="kpi-h2o"`, `data-testid="kpi-power"`, `data-testid="kpi-net-status"`.
- **Plant Explorer (`M2`):**
  - SVG schematic: `data-testid="plant-pid-svg"`.
  - Reactor mode buttons: `data-testid="reactor-mode-single"`, `data-testid="reactor-mode-sbosch"`.
  - Flow animation toggle: `data-testid="flow-animation-toggle"`.
  - Clickable units (SVG `role="button"` + mobile quick-select buttons): `data-testid="pid-unit-<moduleId>"` (`flue-gas-treatment`, `co2-capture`, `electrolyzer-water-loop`, `bosch-reactor`, `heat-exchanger-condenser`, `carbon-discharge`) and `data-testid="pid-quick-<moduleId>"`.
  - Stream legend buttons: `data-testid="stream-chip-<streamId>"`.
  - Inspector Panel: `data-testid="module-inspector"`.
- **Simulator (`M2`):**
  - Presets: `data-testid="preset-cement"`, `data-testid="preset-steel"`, `data-testid="preset-biogas"`, `data-testid="preset-sme-chp"`.
  - Sliders/inputs: `data-testid="input-annual-co2"`, `data-testid="input-electrolyzer-kwh"`, `data-testid="input-elec-price"`, `data-testid="input-grid-intensity"`, `data-testid="toggle-reference-corridor"`.
  - Net-CO₂ warning alert: `data-testid="net-co2-warning"` (rendered when `isNetCo2Negative` is true).
  - Readouts: `data-testid="sim-mass-conservation"`, `data-testid="sim-containers"`, `data-testid="sim-opex-per-t"`, `data-testid="sim-corridor-panel"`.
- **Thermodynamics (`M3`):**
  - Equation mode: `data-testid="thermo-mode-overall"`, `data-testid="thermo-mode-subreactions"`.
  - Chart sub-mode: `data-testid="thermo-plot-fate"`, `data-testid="thermo-plot-gibbs"`.
  - Temperature slider: `data-testid="input-thermo-temp"` (`350–850`), quick jumps `data-testid="thermo-jump-400"`, `data-testid="thermo-jump-580"`, `data-testid="thermo-jump-760"`.
  - Chart SVG & regime badge: `data-testid="thermo-chart-svg"`, `data-testid="thermo-regime-badge"`.
- **Comparison Matrix (`M3`):**
  - Category filters: `data-testid="matrix-filter-all"`, `data-testid="matrix-filter-permanence"`, `data-testid="matrix-filter-energy"`, `data-testid="matrix-filter-process"`, `data-testid="matrix-filter-economics"`.
  - Scenario selector: `data-testid="matrix-scenario-select"`.
  - Matrix container: `data-testid="comparison-matrix"`.
- **Concept Briefing (`M3`):**
  - Audience tabs: `data-testid="briefing-tab-operators"`, `data-testid="briefing-tab-engineers"`, `data-testid="briefing-tab-investors"`.
  - Reference disclaimer banner: `data-testid="reference-disclaimer"`.

### 3. Modular i18n Ownership Split (Prevents M2/M3 Merge Conflicts)
- `src/i18n/types.ts` defines `ShellTranslations`, `PlantSimulatorTranslations`, `ThermoMatrixBriefingTranslations`, combined into `TranslationDictionary`.
- M1 creates `src/i18n/de/shell.ts`, `src/i18n/en/shell.ts`, plus typed stub files `src/i18n/de/plantSimulator.ts`, `src/i18n/en/plantSimulator.ts`, `src/i18n/de/thermoMatrixBriefing.ts`, `src/i18n/en/thermoMatrixBriefing.ts`, and `src/i18n/de.ts`, `src/i18n/en.ts`.
- **M2 edits ONLY** `plantSimulator.ts` (in `de/` and `en/`), `src/components/plant/*`, `src/components/simulator/*`, `src/views/PlantExplorerView.tsx`, `src/views/SimulatorView.tsx`.
- **M3 edits ONLY** `thermoMatrixBriefing.ts` (in `de/` and `en/`), `src/components/thermo/*`, `src/components/comparison/*`, `src/views/ThermodynamicsView.tsx`, `src/views/ComparisonView.tsx`, `src/views/BriefingView.tsx`, `src/test/appSmoke.test.tsx`.

---

## Code Layout

```text
/home/antigravity/carbolith/
├── PROJECT.md
├── TEST_INFRA.md                       # Created by E2E Testing Orchestrator
├── TEST_READY.md                       # Created by E2E Testing Orchestrator when suite ready
├── package.json
├── index.html
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts / vitest.config.ts / eslint.config.js / playwright.config.ts
├── e2e/
│   └── carbolith.spec.ts               # Consolidated Desktop 1440px + Mobile 375px opaque-box E2E
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/
    │   ├── tokens.css                  # [data-theme="dark"] default & [data-theme="light"]
    │   └── global.css
    ├── domain/
    │   ├── types.ts
    │   ├── chemistryConstants.ts
    │   ├── simulatorEngine.ts
    │   ├── thermodynamicsEngine.ts
    │   ├── plantModel.ts
    │   ├── comparisonData.ts
    │   └── __tests__/
    │       ├── simulatorEngine.test.ts
    │       └── thermodynamicsAndPlant.test.ts
    ├── i18n/
    │   ├── types.ts
    │   ├── formatters.ts
    │   ├── de.ts / en.ts
    │   ├── de/{shell,plantSimulator,thermoMatrixBriefing}.ts
    │   └── en/{shell,plantSimulator,thermoMatrixBriefing}.ts
    ├── state/
    │   ├── WorkbenchContext.tsx
    │   └── SimulationContext.tsx
    ├── components/
    │   ├── common/{ChemText.tsx,MetricCard.tsx}
    │   ├── layout/{WorkbenchHeader.tsx,LiveKpiHeader.tsx,WorkbenchNav.tsx}
    │   ├── plant/{PlantPidSvg.tsx,ModuleInspector.tsx,plant.css}
    │   ├── simulator/{SimulatorControls.tsx,MassBalanceChart.tsx,EconomicsCorridorPanel.tsx,simulator.css}
    │   ├── thermo/{ReactionEquationsPanel.tsx,ThermoEquilibriumSvg.tsx,thermo.css}
    │   └── comparison/{ComparisonMatrixTable.tsx,comparison.css}
    ├── views/
    │   ├── PlantExplorerView.tsx
    │   ├── SimulatorView.tsx
    │   ├── ThermodynamicsView.tsx
    │   ├── ComparisonView.tsx
    │   ├── BriefingView.tsx
    │   └── briefing.css
    └── test/
        ├── setup.ts
        └── appSmoke.test.tsx
```

---

## Tech Stack & Verification Commands
- **Dependencies:** `react@^19.3.1`, `react-dom@^19.3.1`, `lucide-react@^1.89.0`, `@fontsource/ibm-plex-sans`, `@fontsource/jetbrains-mono`; devDeps: `typescript@~5.9.3`, `vite@^8.4.2`, `@vitejs/plugin-react@^6.3.1`, `vitest@^5.1.2`, `jsdom@^31.0.1`, `@testing-library/react@^16.3.3`, `@testing-library/jest-dom@^8.0.0`, `eslint@^10.16.0`, `typescript-eslint@^8.75.0`, `eslint-plugin-react-hooks@^7.1.1`, `eslint-plugin-react-refresh@^0.5.8`, `@playwright/test@1.65.2`.
- **Install rule:** `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install` (uses preinstalled `/opt/ms-playwright/chromium-1255`).
- **Verification commands:**
  - `npm run typecheck` (`tsc -b --pretty false`)
  - `npm run lint` (`eslint .`)
  - `npm test` (`vitest run`)
  - `npm run build` (`tsc -b && vite build`)
  - `PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npm run test:e2e` (`playwright test`)
