# CARBOLITH — Test Infrastructure & 4-Tier Verification Specification

> **System:** CARBOLITH (*Modulare On-Plant-Bosch-CO₂-Konversion · Technisches Referenzkonzept*)  
> **Owner:** E2E Testing Track (Iteration 1)  
> **Authoritative Specs:** `/home/antigravity/.agents/teamwork/ORIGINAL_REQUEST.md`, `/home/antigravity/carbolith/PROJECT.md`  
> **Suite Entrypoint:** `/home/antigravity/carbolith/e2e/carbolith.spec.ts`  
> **Playwright Config:** `/home/antigravity/carbolith/playwright.config.ts`

---

## 1. Environment, Browser Pinning & Runtime Budget

- **Runner & Browser Alignment:** `@playwright/test@1.65.2` paired with preinstalled Chromium revision `1255` (`Google Chrome for Testing 159.0.8154.6`) under `/opt/ms-playwright`.
  - Install policy (enforced in M1): `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` (zero runtime browser downloads).
  - Runtime browser path: `playwright.config.ts` sets `process.env.PLAYWRIGHT_BROWSERS_PATH ??= '/opt/ms-playwright'` and resolves `executablePath` explicitly to `/opt/ms-playwright/chromium-1255/chrome-linux64/chrome` (with `/opt/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell` fallback) unless `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` is overridden.
- **Target Preview Server (`webServer`):**
  - Command: `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`
  - URL: `http://127.0.0.1:4173` (`reuseExistingServer: !process.env.CI`, `timeout: 60_000`)
  - Rationale: Binding `--host 127.0.0.1` deterministically avoids Linux IPv6 `::1` vs. IPv4 `127.0.0.1` `localhost` resolution mismatches.
- **Projects & Viewport Matrix:**
  - `desktop-1440`: Chromium (`devices['Desktop Chrome']`) at `1440x900`.
  - `mobile-375`: Chromium (`devices['Desktop Chrome']`) at `375x812` with `isMobile: true` and `hasTouch: true` (avoids WebKit default from iPhone device presets).
- **Resource & Token Budget (`<= 50%` Weekly Usage Constraint):**
  - Sequential execution against a single `vite preview` instance: `workers: 1`, `fullyParallel: false`, `retries: 0`.
  - Consolidated single spec file (`e2e/carbolith.spec.ts`) with 5 dense tests executed across 2 projects (`10` total test executions).
  - Non-blocking reporters (`[['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]`), `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`.
- **Exact M4 Execution Command:**
  ```bash
  PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright npx playwright test
  ```
- **Strict Ownership Boundary:** The E2E Testing Track writes ONLY `TEST_INFRA.md`, `playwright.config.ts`, `e2e/carbolith.spec.ts`, and (post-Gate PASS) `TEST_READY.md`. Never modify `package.json`, `node_modules/**`, `src/**`, `vite.config.ts`, `vitest.config.ts`, `tsconfig*.json`, `eslint.config.js`, or `index.html`.

---

## 2. Project Pattern 4-Tier Testing Model

### Tier 1 — Boot, Smoke, Console-0 & Zero-CDN Integrity
*Maps to `ORIGINAL_REQUEST.md` L64–66, L82, L92, L101 and `PROJECT.md` L12, L22, L25–27, L37–39, L171–175.*

| ID | Test Case | Opaque-Box Contract & Expected Result |
|---|---|---|
| `T1.1` | **Direct Workbench Boot** | Navigate to `/`. Verify `<html lang="de">`, `<html data-theme="dark">`, `nav-plant-explorer` has `aria-selected="true"`, and `plant-pid-svg` is visible immediately (no landing wall). |
| `T1.2` | **Live KPI Header Telemetry** | Verify `kpi-header` and all 6 KPI cards (`kpi-co2`, `kpi-h2`, `kpi-carbon`, `kpi-h2o`, `kpi-power`, `kpi-net-status`) are visible and populated with non-empty values. |
| `T1.3` | **Runtime Zero-Error Guard** | Across every test (`beforeEach` / `afterEach`), assert zero `console.error`, zero `pageerror`, zero HTTP responses with `status >= 400`, and zero `requestfailed` events. |
| `T1.4` | **Zero External / CDN Requests** | Across every test, assert zero `https?://` network requests outside `http://127.0.0.1:4173` / `http://localhost:4173` (verifying offline `@fontsource` typography and local assets). |

### Tier 2 — Core Interactive User Flows (All 5 Workbench Views)
*Maps to `ORIGINAL_REQUEST.md` L15–39, L50, L60, L66–67, L89, L101 and `PROJECT.md` L42–51, L78–100, L176–199.*

| ID | View | Interactive Flow & Opaque-Box Verification |
|---|---|---|
| `T2.1` | **Plant Explorer — 6 Modules & Inspector** | Select all 6 authoritative modules (`flue-gas-treatment`, `co2-capture`, `electrolyzer-water-loop`, `bosch-reactor`, `heat-exchanger-condenser`, `carbon-discharge`) via `pid-quick-*` when visible or `pid-unit-*`. Verify `pid-unit-*` `aria-pressed="true"` and `module-inspector` updates with `U-100`..`U-600` plus operating `°C` and `bar` parameters. |
| `T2.2` | **Plant Explorer — SVG Keyboard Control** | When SVG units (`pid-unit-*`) are visible, verify `Tab` moves focus cleanly from `pid-unit-flue-gas-treatment`, `Enter` activates `pid-unit-co2-capture` (`U-200`), and `Space` activates `pid-unit-electrolyzer-water-loop` (`U-300`). |
| `T2.3` | **Plant Explorer — `Single-Stage` ↔ `s-Bosch` Topology** | Activate `reactor-mode-single` (`U-400` visible in `plant-pid-svg`; `U-400A`, `U-400K`, `U-400B` hidden) and `reactor-mode-sbosch` (`U-400A`, `U-400K`, `U-400B` visible). |
| `T2.4` | **Plant Explorer — Flow Toggle & 7 Stream Chips** | Toggle `flow-animation-toggle` and assert `aria-pressed` flips and restores. Click all 7 stream legend chips (`stream-chip-flue_gas`, `co2_pure`, `green_h2`, `syngas`, `h2o_recycle`, `solid_carbon`, `waste_heat`). |
| `T2.5` | **Simulator — Presets, Sliders & Corridor** | Switch to `nav-simulator`. Click all 4 industry presets (`preset-cement`, `preset-steel`, `preset-biogas`, `preset-sme-chp`), adjust `input-annual-co2` (`500`, `1000`, `50000`), `input-electrolyzer-kwh` (`50` → `55`), and `input-elec-price` (`20` → `120`) verifying `sim-containers` and `sim-opex-per-t` react. Toggle `toggle-reference-corridor` and assert `sim-corridor-panel` visibility flips and restores. |
| `T2.6` | **Thermodynamics — Equations, Temperature & Plots** | Switch to `nav-thermodynamics`. Toggle `thermo-mode-overall` ↔ `thermo-mode-subreactions`, click `thermo-jump-400`, `thermo-jump-580`, `thermo-jump-760` + `input-thermo-temp` (`350`, `850`), and toggle `thermo-plot-fate` ↔ `thermo-plot-gibbs` asserting `thermo-chart-svg` bounding box `> 0` and plot switch. |
| `T2.7` | **Comparison Matrix — Filters, Scenario & Techs** | Switch to `nav-comparison`. Verify `comparison-matrix` displays Bosch, CCS, and Sabatier. Click all 5 `matrix-filter-*` pills (`all`, `permanence`, `energy`, `process`, `economics`) verifying visible comparison content narrows (`< all`) and restores (`= all`) across both desktop table and mobile stacked cards. Exercise `matrix-scenario-select` adaptively (`<select>` or button group). |
| `T2.8` | **Concept Briefing — 3 Audiences & Honesty** | Switch to `nav-briefing`. Assert `reference-disclaimer` is visible and zero `<img>` partner/cert logos exist. Cycle `briefing-tab-operators`, `briefing-tab-engineers`, and `briefing-tab-investors`, verifying `aria-selected="true"` updates and distinct content renders for each audience. |

### Tier 3 — Scientific Invariants & Engineering Honesty
*Maps to `ORIGINAL_REQUEST.md` L27–32, L35–36, L41–60, L65, L67 and `PROJECT.md` L16–18, L41, L46, L48–49, L120–165, L186–187.*

| ID | Invariant | Verification Strategy & Scientific Bound |
|---|---|---|
| `T3.1` | **Mass Conservation & Stoichiometry** | At `input-annual-co2 = 1000` (t/a) vs `500` vs `50000`: assert `sim-containers` increases monotonically, `sim-mass-conservation` reflects exact conservation (`Input = Output` / `0` residual), and stoichiometric balance ratios `/91[,.]6/` (`H₂`), `/272[,.]9/` (`C(s)`), `/818[,.]7/` (`H₂O`) per `1.000` `CO₂` appear accurately. |
| `T3.2` | **Net-CO₂ Break-Even Warning** | Set `input-grid-intensity` to `600` g CO₂e/kWh (`> ~185` break-even): assert `net-co2-warning` becomes visible and `kpi-net-status` changes. Set back to `0` g CO₂e/kWh: assert `net-co2-warning` becomes hidden and `kpi-net-status` restores. |
| `T3.3` | **`350–850 °C` Regimes & Reaction Enthalpies** | Verify `thermo-mode-overall` renders `[−-]90[,.]1` kJ/mol and `ΔH°`; `thermo-mode-subreactions` renders `41[,.]` (`+41.2`), `131[,.]3`, `172[,.]`, `165[,.]0`, and `CH₄`; `thermo-regime-badge` displays 3 distinct regime labels across `350`/`400 °C` (Sabatier/low kinetics), `580 °C` (Bosch optimal window), and `760`/`850 °C` (endothermic RWGS); Gibbs plot displays `ΔG°` and `kJ/mol`. |
| `T3.4` | **Chemical Unicode Typography Guard** | Run a DOM `TreeWalker` over visible text nodes (excluding `<sub>`, subscript `<tspan>`, `<script>`, `<style>`, `display:none`/`visibility:hidden`) across all 5 views confirming zero plaintext leaks (`CO2`, `CO2e`, `H2O`, `H2`, `CH4`, `SO2`, `H2S`), while confirming rendered `CO₂` and `H₂`/`H₂O` formulas (plus `ΔH°` in Thermodynamics). |

### Tier 4 — Cross-Cutting Bilingual (`DE`/`EN`), Theme (`Dark`/`Light`), Responsive (`1440`/`375`) & A11y
*Maps to `ORIGINAL_REQUEST.md` L66–67, L82, L92 and `PROJECT.md` L22, L27, L38, L52, L172–174.*

| ID | Cross-Cutting Concern | Verification Contract |
|---|---|---|
| `T4.1` | **Live Bilingual Toggle (`DE → EN → DE`)** | Toggle `lang-en` then `lang-de` inside `[role="radiogroup"]`. Verify `<html lang>` flips `de → en → de`, navigation tabs and `kpi-header` text translate and restore cleanly. |
| `T4.2` | **Live Theme Toggle (`Dark → Light → Dark`)** | Toggle `theme-toggle`. Verify `<html data-theme>` flips `dark → light → dark`; use `expect.poll` on `getComputedStyle(document.body)` `backgroundColor` and `color` confirming distinct delta plus dark background luminance `<` light background luminance (and inverse foreground luminance). |
| `T4.3` | **Zero Horizontal Overflow (5 Views × 2 Viewports)** | Sweep all 5 views (`nav-plant-explorer`..`nav-briefing`) on both `desktop-1440` (`1440x900`) and `mobile-375` (`375x812`), asserting `document.documentElement.scrollWidth <= document.documentElement.clientWidth` and `<= page.viewportSize()?.width` on every view (avoiding `window.innerWidth`, which expands on overflow under `isMobile: true`). |
| `T4.4` | **ARIA & Keyboard Accessibility** | Verify `role="tablist"` with `aria-selected`, `role="radiogroup"`, `aria-pressed` state transitions on `flow-animation-toggle` and P&ID units, and keyboard `Tab`/`Enter`/`Space` operability. |

### Tier 5 — Final Milestone Reference (M4)
After M1–M3 completion and Tiers 1–4 pass, Milestone M4 executes white-box Tier-5 adversarial coverage hardening and a whole-project forensic audit before final acceptance.

---

## 3. Authoritative `data-testid` Contract Mapping

All tests in `e2e/carbolith.spec.ts` target exclusively the 74 `data-testid`s and ARIA roles specified in `PROJECT.md` §2 (L169–199):
- **Shell:** `lang-de`, `lang-en`, `theme-toggle`, `nav-plant-explorer`, `nav-simulator`, `nav-thermodynamics`, `nav-comparison`, `nav-briefing`, `kpi-header`, `kpi-co2`, `kpi-h2`, `kpi-carbon`, `kpi-h2o`, `kpi-power`, `kpi-net-status`
- **Plant Explorer:** `plant-pid-svg`, `reactor-mode-single`, `reactor-mode-sbosch`, `flow-animation-toggle`, `pid-unit-{flue-gas-treatment,co2-capture,electrolyzer-water-loop,bosch-reactor,heat-exchanger-condenser,carbon-discharge}`, `pid-quick-{flue-gas-treatment,co2-capture,electrolyzer-water-loop,bosch-reactor,heat-exchanger-condenser,carbon-discharge}`, `stream-chip-{flue_gas,co2_pure,green_h2,syngas,h2o_recycle,solid_carbon,waste_heat}`, `module-inspector`
- **Simulator:** `preset-{cement,steel,biogas,sme-chp}`, `input-annual-co2`, `input-electrolyzer-kwh`, `input-elec-price`, `input-grid-intensity`, `toggle-reference-corridor`, `net-co2-warning`, `sim-mass-conservation`, `sim-containers`, `sim-opex-per-t`, `sim-corridor-panel`
- **Thermodynamics:** `thermo-mode-overall`, `thermo-mode-subreactions`, `thermo-plot-fate`, `thermo-plot-gibbs`, `input-thermo-temp`, `thermo-jump-400`, `thermo-jump-580`, `thermo-jump-760`, `thermo-chart-svg`, `thermo-regime-badge`
- **Comparison Matrix:** `matrix-filter-{all,permanence,energy,process,economics}`, `matrix-scenario-select`, `comparison-matrix`
- **Concept Briefing:** `briefing-tab-{operators,engineers,investors}`, `reference-disclaimer`
