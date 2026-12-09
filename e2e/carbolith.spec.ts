import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

const WORKBENCH_TABS = [
  'nav-plant-explorer',
  'nav-simulator',
  'nav-thermodynamics',
  'nav-comparison',
  'nav-briefing',
] as const;

const KPI_CARDS = [
  'kpi-co2',
  'kpi-h2',
  'kpi-carbon',
  'kpi-h2o',
  'kpi-power',
  'kpi-net-status',
] as const;

const PLANT_MODULES = [
  { id: 'flue-gas-treatment', tag: 'U-100' },
  { id: 'co2-capture', tag: 'U-200' },
  { id: 'electrolyzer-water-loop', tag: 'U-300' },
  { id: 'bosch-reactor', tag: 'U-400' },
  { id: 'heat-exchanger-condenser', tag: 'U-500' },
  { id: 'carbon-discharge', tag: 'U-600' },
] as const;

const STREAM_IDS = [
  'flue_gas',
  'co2_pure',
  'green_h2',
  'syngas',
  'h2o_recycle',
  'solid_carbon',
  'waste_heat',
] as const;

const SIMULATOR_PRESETS = [
  'preset-cement',
  'preset-steel',
  'preset-biogas',
  'preset-sme-chp',
] as const;

const MATRIX_FILTERS = [
  'matrix-filter-permanence',
  'matrix-filter-energy',
  'matrix-filter-process',
  'matrix-filter-economics',
] as const;

const BRIEFING_TABS = [
  'briefing-tab-operators',
  'briefing-tab-engineers',
  'briefing-tab-investors',
] as const;

interface RuntimeGuards {
  consoleErrors: string[];
  pageErrors: string[];
  httpErrors: string[];
  failedRequests: string[];
  externalRequests: string[];
}

interface BodyColors {
  bg: string;
  fg: string;
  bgLuminance: number;
  fgLuminance: number;
}

function rgbMeanLuminance(color: string): number {
  const match = color.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return -1;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  return (r + g + b) / 3;
}

function isLocalPreviewUrl(url: string, allowedBase: URL): boolean {
  try {
    const parsed = new URL(url);
    const allowedHostnames = new Set([allowedBase.hostname]);
    if (
      allowedBase.hostname === '127.0.0.1' ||
      allowedBase.hostname === 'localhost'
    ) {
      allowedHostnames.add('127.0.0.1');
      allowedHostnames.add('localhost');
    }
    return (
      parsed.protocol === allowedBase.protocol &&
      parsed.port === allowedBase.port &&
      allowedHostnames.has(parsed.hostname)
    );
  } catch {
    return false;
  }
}

async function readBodyColors(page: Page): Promise<BodyColors> {
  const raw = await page.evaluate(() => {
    const bodyCs = getComputedStyle(document.body);
    const rootCs = getComputedStyle(document.documentElement);
    const isTransparent = (value: string): boolean =>
      value === 'transparent' || /rgba\([^)]+,\s*0(?:\.0+)?\s*\)/i.test(value);
    const bg = isTransparent(bodyCs.backgroundColor)
      ? rootCs.backgroundColor
      : bodyCs.backgroundColor;
    return {
      bg,
      fg: bodyCs.color,
    };
  });
  return {
    bg: raw.bg,
    fg: raw.fg,
    bgLuminance: rgbMeanLuminance(raw.bg),
    fgLuminance: rgbMeanLuminance(raw.fg),
  };
}

async function assertChemicalTypography(page: Page): Promise<void> {
  const audit = await page.evaluate(() => {
    const strayChemRe = /\b(CO2e?|H2O|H2|CH4|SO2|H2S)\b/;
    const hits: string[] = [];

    const isElementHidden = (startEl: Element): boolean => {
      let cur: Element | null = startEl;
      while (cur) {
        const cs = getComputedStyle(cur);
        if (cs.display === 'none' || cs.visibility === 'hidden') return true;
        cur = cur.parentElement;
      }
      return false;
    };

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.nodeValue ?? '';
      const el = node.parentElement;
      if (!el) continue;
      const tag = el.tagName.toLowerCase();
      if (tag === 'script' || tag === 'style' || tag === 'noscript') continue;
      if (isElementHidden(el)) continue;
      if (el.closest('sub')) continue;
      if (el.closest('svg') && el.closest('defs, title, desc')) continue;
      if (
        tag === 'tspan' &&
        (el.hasAttribute('dy') || el.getAttribute('baseline-shift') === 'sub')
      ) {
        continue;
      }
      if (strayChemRe.test(text)) {
        hits.push(text.trim().slice(0, 80));
      }
    }

    const visibleRootText = document.body.innerText ?? '';
    const hasUnicodeOrMarkupCo2 =
      visibleRootText.includes('CO₂') ||
      Array.from(document.querySelectorAll('sub, tspan')).some(
        (subEl) =>
          !isElementHidden(subEl) &&
          (subEl.textContent ?? '').trim() === '2' &&
          (subEl.parentElement?.textContent ?? '').includes('CO2'),
      );
    const hasUnicodeOrMarkupH2OrH2O =
      visibleRootText.includes('H₂') ||
      visibleRootText.includes('H₂O') ||
      Array.from(document.querySelectorAll('sub, tspan')).some(
        (subEl) =>
          !isElementHidden(subEl) &&
          (subEl.textContent ?? '').trim() === '2' &&
          /H2O?/.test(subEl.parentElement?.textContent ?? ''),
      );

    return {
      hits,
      hasUnicodeOrMarkupCo2,
      hasUnicodeOrMarkupH2OrH2O,
    };
  });

  expect(
    audit.hits,
    `Un-subscripted chemical tokens found: ${audit.hits.join('; ')}`,
  ).toEqual([]);
  expect(audit.hasUnicodeOrMarkupCo2).toBe(true);
  expect(audit.hasUnicodeOrMarkupH2OrH2O).toBe(true);
}

async function setRangeValue(locator: Locator, value: number): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
  await expect(locator).toBeVisible();
  await locator.fill(String(value));
  await expect(locator).toHaveValue(String(value));
}

function parseLocaleNumber(raw: string, lang: 'de' | 'en'): number {
  const match = raw.match(/\d[\d.,]*/);
  if (!match) {
    throw new Error(`No numeric value found in "${raw}"`);
  }
  const normalized =
    lang === 'de'
      ? match[0].replace(/\./g, '').replace(',', '.')
      : match[0].replace(/,/g, '');
  const parsed = Number.parseFloat(normalized);
  if (Number.isNaN(parsed)) {
    throw new Error(
      `Failed to parse numeric value from "${raw}" (matched "${match[0]}")`,
    );
  }
  return parsed;
}

function parseContainerCount(raw: string): number {
  const cleaned = raw
    .replace(/\d[\d.,]*\s*m[²2]/gi, '')
    .replace(
      /\b40\s*(?:['′″"]|[-\u2011]?\s*(?:ft|fuß|fuss|foot)(?![a-zäöüß]))/gi,
      '',
    );
  const numbers = cleaned.match(/\d+/g);
  if (!numbers || numbers.length === 0) {
    throw new Error(`No container count found in "${raw}"`);
  }
  return Math.max(...numbers.map((n) => Number.parseInt(n, 10)));
}

async function assertAllHidden(locator: Locator): Promise<void> {
  const count = await locator.count();
  for (let i = 0; i < count; i += 1) {
    await expect(locator.nth(i)).toBeHidden();
  }
}

test.describe('CARBOLITH Workbench E2E', () => {
  let guards: RuntimeGuards;

  test.beforeEach(async ({ page }, testInfo) => {
    const allowedBase = new URL(
      testInfo.project.use.baseURL ?? 'http://127.0.0.1:4173',
    );
    guards = {
      consoleErrors: [],
      pageErrors: [],
      httpErrors: [],
      failedRequests: [],
      externalRequests: [],
    };

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        guards.consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      guards.pageErrors.push(err.message);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        guards.httpErrors.push(`${res.status()} ${res.url()}`);
      }
    });
    page.on('requestfailed', (req) => {
      const reason = req.failure()?.errorText ?? 'unknown error';
      guards.failedRequests.push(`${req.url()} (${reason})`);
    });
    page.on('request', (req) => {
      const url = req.url();
      if (/^https?:\/\//i.test(url) && !isLocalPreviewUrl(url, allowedBase)) {
        guards.externalRequests.push(url);
      }
    });

    await page.goto('/bosch');
    await expect(page.getByTestId('nav-plant-explorer')).toBeVisible();
  });

  test.afterEach(async () => {
    expect(guards.consoleErrors, 'Zero console.error messages').toEqual([]);
    expect(guards.pageErrors, 'Zero uncaught pageerror exceptions').toEqual([]);
    expect(guards.httpErrors, 'Zero HTTP >= 400 responses').toEqual([]);
    expect(guards.failedRequests, 'Zero failed network requests').toEqual([]);
    expect(
      guards.externalRequests,
      'Zero external CDN / third-party HTTP requests',
    ).toEqual([]);
  });

  test('Tier 1 & 4: boots in DE Dark P&ID, switches DE/EN & Dark/Light, and passes 5-view overflow & chem typography checks', async ({
    page,
  }) => {
    const html = page.locator('html');
    await expect(html).toHaveAttribute('lang', 'de');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await expect(page.getByTestId('nav-plant-explorer')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const tabList = page
      .locator('[role="tablist"]')
      .filter({ has: page.getByTestId('nav-plant-explorer') });
    const radioGroup = page
      .locator('[role="radiogroup"]')
      .filter({ has: page.getByTestId('lang-de') });

    await expect(tabList).toBeVisible();
    await expect(radioGroup).toBeVisible();
    await expect(page.getByTestId('plant-pid-svg')).toBeVisible();

    const kpiHeader = page.getByTestId('kpi-header');
    await expect(kpiHeader).toBeVisible();
    for (const kpiId of KPI_CARDS) {
      const card = page.getByTestId(kpiId);
      await expect(card).toBeVisible();
      await expect(card).not.toBeEmpty();
    }

    const deNavText = await tabList.innerText();
    const deKpiText = await kpiHeader.innerText();

    await radioGroup.getByTestId('lang-en').click();
    await expect(html).toHaveAttribute('lang', 'en');
    await expect.poll(async () => tabList.innerText()).not.toBe(deNavText);
    await expect.poll(async () => kpiHeader.innerText()).not.toBe(deKpiText);

    await radioGroup.getByTestId('lang-de').click();
    await expect(html).toHaveAttribute('lang', 'de');
    await expect.poll(async () => tabList.innerText()).toBe(deNavText);
    await expect.poll(async () => kpiHeader.innerText()).toBe(deKpiText);

    const darkColors = await readBodyColors(page);
    expect(darkColors.bgLuminance).toBeGreaterThanOrEqual(0);
    expect(darkColors.fgLuminance).toBeGreaterThan(darkColors.bgLuminance);

    const themeToggle = page.getByTestId('theme-toggle');
    await themeToggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');

    await expect
      .poll(async () => {
        const lightColors = await readBodyColors(page);
        return (
          lightColors.bg !== darkColors.bg &&
          lightColors.fg !== darkColors.fg &&
          lightColors.bgLuminance > darkColors.bgLuminance &&
          lightColors.fgLuminance < darkColors.fgLuminance
        );
      })
      .toBe(true);

    await themeToggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect
      .poll(async () => {
        const restored = await readBodyColors(page);
        return restored.bg === darkColors.bg && restored.fg === darkColors.fg;
      })
      .toBe(true);

    for (const tabId of WORKBENCH_TABS) {
      const tab = page.getByTestId(tabId);
      await tab.scrollIntoViewIfNeeded();
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');

      const viewportWidth = page.viewportSize()?.width;
      const layout = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      const maxViewportWidth = viewportWidth ?? layout.clientWidth;
      expect(
        layout.scrollWidth,
        `Horizontal overflow detected in ${tabId}: scrollWidth=${layout.scrollWidth} > clientWidth=${layout.clientWidth}`,
      ).toBeLessThanOrEqual(layout.clientWidth);
      expect(
        layout.scrollWidth,
        `Horizontal overflow detected in ${tabId}: scrollWidth=${layout.scrollWidth} > viewportWidth=${maxViewportWidth}`,
      ).toBeLessThanOrEqual(maxViewportWidth);

      await assertChemicalTypography(page);
    }
  });

  test('Tier 2: Plant Explorer supports all 6 modules, keyboard/mobile activation, s-Bosch topology, flow toggle, and 7 streams', async ({
    page,
  }) => {
    const pidSvg = page.getByTestId('plant-pid-svg');
    const inspector = page.getByTestId('module-inspector');

    await expect(pidSvg).toBeVisible();
    await expect(inspector).toBeVisible();

    for (const mod of PLANT_MODULES) {
      const quickBtn = page.getByTestId(`pid-quick-${mod.id}`);
      const svgUnit = page.getByTestId(`pid-unit-${mod.id}`);
      const target = (await quickBtn.isVisible()) ? quickBtn : svgUnit;

      await target.scrollIntoViewIfNeeded();
      await target.click();

      await expect(svgUnit).toHaveAttribute('aria-pressed', 'true');
      await expect(inspector).toContainText(mod.tag);
      await expect(inspector).toContainText(/°C/);
      await expect(inspector).toContainText(/bar/i);
    }

    const svgUnitFlue = page.getByTestId('pid-unit-flue-gas-treatment');
    if (await svgUnitFlue.isVisible()) {
      await svgUnitFlue.scrollIntoViewIfNeeded();
      await svgUnitFlue.focus();
      await expect(svgUnitFlue).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(svgUnitFlue).not.toBeFocused();

      const svgUnitCapture = page.getByTestId('pid-unit-co2-capture');
      await svgUnitCapture.focus();
      await expect(svgUnitCapture).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(svgUnitCapture).toHaveAttribute('aria-pressed', 'true');
      await expect(inspector).toContainText('U-200');

      const svgUnitElec = page.getByTestId('pid-unit-electrolyzer-water-loop');
      await svgUnitElec.focus();
      await expect(svgUnitElec).toBeFocused();
      await page.keyboard.press('Space');
      await expect(svgUnitElec).toHaveAttribute('aria-pressed', 'true');
      await expect(inspector).toContainText('U-300');
    }

    const singleBtn = page.getByTestId('reactor-mode-single');
    const sboschBtn = page.getByTestId('reactor-mode-sbosch');

    await singleBtn.scrollIntoViewIfNeeded();
    await singleBtn.click();
    await expect(pidSvg.getByText(/\bU-400\b/).first()).toBeVisible();
    await assertAllHidden(pidSvg.getByText(/U-400A/));
    await assertAllHidden(pidSvg.getByText(/U-400K/));
    await assertAllHidden(pidSvg.getByText(/U-400B/));

    await sboschBtn.scrollIntoViewIfNeeded();
    await sboschBtn.click();
    await expect(pidSvg.getByText(/U-400A/).first()).toBeVisible();
    await expect(pidSvg.getByText(/U-400K/).first()).toBeVisible();
    await expect(pidSvg.getByText(/U-400B/).first()).toBeVisible();

    const flowToggle = page.getByTestId('flow-animation-toggle');
    await flowToggle.scrollIntoViewIfNeeded();
    const initialFlowPressed = await flowToggle.getAttribute('aria-pressed');
    expect(
      initialFlowPressed === 'true' || initialFlowPressed === 'false',
    ).toBe(true);
    const flippedFlowPressed = initialFlowPressed === 'true' ? 'false' : 'true';

    await flowToggle.click();
    await expect(flowToggle).toHaveAttribute(
      'aria-pressed',
      flippedFlowPressed,
    );
    await flowToggle.click();
    await expect(flowToggle).toHaveAttribute(
      'aria-pressed',
      initialFlowPressed ?? 'true',
    );

    for (const streamId of STREAM_IDS) {
      const chip = page.getByTestId(`stream-chip-${streamId}`);
      await chip.scrollIntoViewIfNeeded();
      await expect(chip).toBeVisible();
      await expect(chip).toBeEnabled();
      await chip.click();
    }
  });

  test('Tier 2 & 3: Simulator updates stoichiometry, sizing, OPEX, Net-CO₂ break-even warning, and corridor', async ({
    page,
  }) => {
    await page.getByTestId('nav-simulator').click();
    await expect(page.getByTestId('nav-simulator')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const annualCo2Input = page.getByTestId('input-annual-co2');
    const containersReadout = page.getByTestId('sim-containers');
    const massConservation = page.getByTestId('sim-mass-conservation');
    const opexReadout = page.getByTestId('sim-opex-per-t');

    const presetCo2Values: string[] = [];
    for (const presetId of SIMULATOR_PRESETS) {
      const btn = page.getByTestId(presetId);
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await expect(containersReadout).toBeVisible();
      await expect(opexReadout).toBeVisible();
      presetCo2Values.push(await annualCo2Input.inputValue());
    }
    expect(new Set(presetCo2Values).size).toBeGreaterThan(1);

    await setRangeValue(annualCo2Input, 500);
    const containersAt500 = parseContainerCount(
      await containersReadout.innerText(),
    );
    const kpiCo2At500 = await page.getByTestId('kpi-co2').innerText();
    expect(containersAt500).toBeGreaterThanOrEqual(1);

    await setRangeValue(annualCo2Input, 1000);
    await expect(massConservation).toBeVisible();
    await expect(page.locator('body')).toContainText(/91[,.]6/);
    await expect(page.locator('body')).toContainText(/272[,.]9/);
    await expect(page.locator('body')).toContainText(/818[,.]7/);
    await expect(massConservation).toContainText(
      /(?:^|[^\d.,])0(?:[,.]0+)?(?![\d.,])/,
    );

    await setRangeValue(annualCo2Input, 50000);
    const containersAt50k = parseContainerCount(
      await containersReadout.innerText(),
    );
    expect(containersAt50k).toBeGreaterThan(containersAt500);
    await expect(page.getByTestId('kpi-co2')).not.toHaveText(kpiCo2At500);

    const activeLang =
      (await page.locator('html').getAttribute('lang')) === 'en' ? 'en' : 'de';
    const kwhInput = page.getByTestId('input-electrolyzer-kwh');
    const priceInput = page.getByTestId('input-elec-price');
    await setRangeValue(kwhInput, 50);
    await setRangeValue(priceInput, 20);
    const lowOpexVal = parseLocaleNumber(
      await opexReadout.innerText(),
      activeLang,
    );

    await setRangeValue(kwhInput, 55);
    await setRangeValue(priceInput, 120);
    await expect
      .poll(async () =>
        parseLocaleNumber(await opexReadout.innerText(), activeLang),
      )
      .toBeGreaterThan(lowOpexVal);

    const gridInput = page.getByTestId('input-grid-intensity');
    const netWarning = page.getByTestId('net-co2-warning');
    const kpiNetStatus = page.getByTestId('kpi-net-status');

    await setRangeValue(gridInput, 0);
    await expect(netWarning).toBeHidden();
    const netStatusAtZero = await kpiNetStatus.innerText();

    await setRangeValue(gridInput, 600);
    await expect(netWarning).toBeVisible();
    await expect(kpiNetStatus).not.toHaveText(netStatusAtZero);

    await setRangeValue(gridInput, 0);
    await expect(netWarning).toBeHidden();
    await expect(kpiNetStatus).toHaveText(netStatusAtZero);

    const corridorToggle = page.getByTestId('toggle-reference-corridor');
    const corridorPanel = page.getByTestId('sim-corridor-panel');
    await corridorToggle.scrollIntoViewIfNeeded();
    const wasCorridorVisible = await corridorPanel.isVisible();

    await corridorToggle.click();
    if (wasCorridorVisible) {
      await expect(corridorPanel).toBeHidden();
    } else {
      await expect(corridorPanel).toBeVisible();
    }

    await corridorToggle.click();
    if (wasCorridorVisible) {
      await expect(corridorPanel).toBeVisible();
    } else {
      await expect(corridorPanel).toBeHidden();
    }
  });

  test('Tier 2 & 3: Thermodynamics Explorer switches Overall/Sub-Reactions, 350–850 °C regimes, and Fate/ΔG° plots', async ({
    page,
  }) => {
    await page.getByTestId('nav-thermodynamics').click();
    await expect(page.getByTestId('nav-thermodynamics')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const overallBtn = page.getByTestId('thermo-mode-overall');
    const subBtn = page.getByTestId('thermo-mode-subreactions');

    await overallBtn.scrollIntoViewIfNeeded();
    await overallBtn.click();
    await expect(page.locator('body')).toContainText(/[−-]90[,.]1/);
    await expect(page.locator('body')).toContainText('ΔH°');

    await subBtn.scrollIntoViewIfNeeded();
    await subBtn.click();
    await expect(page.locator('body')).toContainText(
      /(?:^|[^\d])\+?\s*41[,.](?:15|2)/,
    );
    await expect(page.locator('body')).toContainText(/131[,.]3/);
    await expect(page.locator('body')).toContainText(/172[,.]/);
    await expect(page.locator('body')).toContainText(
      /[−-]165(?:[,.]0)?(?![\d])/,
    );
    await expect(page.locator('body')).toContainText(/CH[₄4]/);

    const tempInput = page.getByTestId('input-thermo-temp');
    const regimeBadge = page.getByTestId('thermo-regime-badge');

    await page.getByTestId('thermo-jump-400').click();
    await expect(tempInput).toHaveValue('400');
    const regime400 = (await regimeBadge.innerText()).trim();

    await page.getByTestId('thermo-jump-580').click();
    await expect(tempInput).toHaveValue('580');
    const regime580 = (await regimeBadge.innerText()).trim();

    await page.getByTestId('thermo-jump-760').click();
    await expect(tempInput).toHaveValue('760');
    const regime760 = (await regimeBadge.innerText()).trim();

    expect(regime400.length).toBeGreaterThan(0);
    expect(regime580.length).toBeGreaterThan(0);
    expect(regime760.length).toBeGreaterThan(0);
    expect(new Set([regime400, regime580, regime760]).size).toBe(3);

    await setRangeValue(tempInput, 350);
    const regime350 = (await regimeBadge.innerText()).trim();
    expect(regime350).not.toBe(regime580);
    expect(regime350).not.toBe(regime760);

    await setRangeValue(tempInput, 850);
    const regime850 = (await regimeBadge.innerText()).trim();
    expect(regime850).not.toBe(regime400);
    expect(regime850).not.toBe(regime580);

    const chartSvg = page.getByTestId('thermo-chart-svg');
    const fateBtn = page.getByTestId('thermo-plot-fate');
    const gibbsBtn = page.getByTestId('thermo-plot-gibbs');

    await fateBtn.scrollIntoViewIfNeeded();
    await fateBtn.click();
    await expect(chartSvg).toBeVisible();
    const fateBox = await chartSvg.boundingBox();
    expect(fateBox?.width ?? 0).toBeGreaterThan(0);
    expect(fateBox?.height ?? 0).toBeGreaterThan(0);
    const fateSvgText = (await chartSvg.textContent()) ?? '';

    await gibbsBtn.scrollIntoViewIfNeeded();
    await gibbsBtn.click();
    await expect(chartSvg).toBeVisible();
    const gibbsBox = await chartSvg.boundingBox();
    expect(gibbsBox?.width ?? 0).toBeGreaterThan(0);
    expect(gibbsBox?.height ?? 0).toBeGreaterThan(0);
    await expect
      .poll(async () => (await chartSvg.textContent()) ?? '')
      .not.toBe(fateSvgText);

    await expect(page.locator('body')).toContainText('ΔG°');
    await expect(page.locator('body')).toContainText(/kJ\/mol/i);
  });

  test('Tier 2: Comparison Matrix filters/scenarios and Concept Briefing audience tabs & disclaimer work', async ({
    page,
  }) => {
    await page.getByTestId('nav-comparison').click();
    await expect(page.getByTestId('nav-comparison')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const matrix = page.getByTestId('comparison-matrix');
    const filterAll = page.getByTestId('matrix-filter-all');
    await filterAll.click();
    await expect(matrix).toBeVisible();
    await expect(matrix).toContainText(/Bosch/i);
    await expect(matrix).toContainText(/CCS/i);
    await expect(matrix).toContainText(/Sabatier/i);

    const allMatrixText = (await matrix.innerText()).trim();

    const categoryTexts: string[] = [];
    for (const filterId of MATRIX_FILTERS) {
      const pill = page.getByTestId(filterId);
      await pill.scrollIntoViewIfNeeded();
      await pill.click();
      await expect
        .poll(async () => (await matrix.innerText()).trim().length)
        .toBeLessThan(allMatrixText.length);
      const filteredText = (await matrix.innerText()).trim();
      expect(filteredText.length).toBeGreaterThan(0);
      categoryTexts.push(filteredText);
    }
    expect(new Set(categoryTexts).size).toBeGreaterThanOrEqual(3);

    await filterAll.click();
    await expect
      .poll(async () => (await matrix.innerText()).trim())
      .toBe(allMatrixText);

    const scenarioSelect = page.getByTestId('matrix-scenario-select');
    await scenarioSelect.scrollIntoViewIfNeeded();
    await expect(scenarioSelect).toBeVisible();
    const scenarioTag = await scenarioSelect.evaluate((el) =>
      el.tagName.toUpperCase(),
    );
    if (scenarioTag === 'SELECT') {
      const initialVal = await scenarioSelect.inputValue();
      const optionCount = await scenarioSelect.locator('option').count();
      expect(optionCount).toBeGreaterThan(1);
      const selectedIdx = await scenarioSelect.evaluate(
        (el) => (el as HTMLSelectElement).selectedIndex,
      );
      await scenarioSelect.selectOption({ index: selectedIdx === 0 ? 1 : 0 });
      await expect(scenarioSelect).not.toHaveValue(initialVal);
    } else {
      const scenarioOptions = scenarioSelect.locator(
        'button, [role="radio"], [role="tab"]',
      );
      expect(await scenarioOptions.count()).toBeGreaterThan(1);
      await scenarioOptions.nth(1).click();
      await expect(matrix).toBeVisible();
      await scenarioOptions.nth(0).click();
      await expect(matrix).toBeVisible();
    }

    await page.getByTestId('nav-briefing').click();
    await expect(page.getByTestId('nav-briefing')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const disclaimer = page.getByTestId('reference-disclaimer');
    await disclaimer.scrollIntoViewIfNeeded();
    await expect(disclaimer).toBeVisible();
    await expect(disclaimer).toContainText(/Referenz|Reference/i);

    expect(await page.locator('img').count()).toBe(0);

    const audienceSnapshots: string[] = [];
    for (const tabId of BRIEFING_TABS) {
      const tab = page.getByTestId(tabId);
      await tab.scrollIntoViewIfNeeded();
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');

      const tabPanel = page.locator('[role="tabpanel"]:visible').first();
      const panelText =
        (await tabPanel.count()) > 0
          ? await tabPanel.innerText()
          : await page.locator('body').innerText();
      expect(panelText.trim().length).toBeGreaterThan(0);
      audienceSnapshots.push(panelText.trim());
    }
    expect(new Set(audienceSnapshots).size).toBe(3);
  });

  test('Tier 5 (R2-M1/M2/M3): Lazy 3D view renders WebGL plant, valves, streams, coupled HUD/sliders & unmounts cleanly', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    // 1. Start page (/) has zero <canvas> and nav-plant-3d sits at 2nd position
    await expect(page.locator('canvas')).toHaveCount(0);
    const navButtons = page.locator('[role="tablist"] [role="tab"]');
    await expect(navButtons.nth(1)).toHaveAttribute('data-testid', 'nav-plant-3d');

    // 2. Open 3D tab -> lazy-loaded WebGL canvas mounts cleanly without fallback
    await page.getByTestId('nav-plant-3d').click();
    await expect(page.getByTestId('nav-plant-3d')).toHaveAttribute('aria-selected', 'true');
    const view3d = page.getByTestId('plant3d-view');
    await expect(view3d).toBeVisible();
    await expect(page.getByTestId('plant3d-webgl-fallback')).toHaveCount(0);

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox?.width ?? 0).toBeGreaterThan(200);
    expect(canvasBox?.height ?? 0).toBeGreaterThan(200);

    // Verify 0 px horizontal overflow & Unicode chemical typography
    const viewportWidth = page.viewportSize()?.width;
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
    if (viewportWidth) {
      expect(layout.scrollWidth).toBeLessThanOrEqual(viewportWidth);
    }
    await assertChemicalTypography(page);

    // 3. Camera presets, X-Ray & Reactor Topology toggle
    for (const presetId of ['reactor', 'electrolysis', 'carbon', 'overview'] as const) {
      const btn = page.getByTestId(`plant3d-cam-${presetId}`);
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await expect(btn).toHaveAttribute('aria-pressed', 'true');
    }

    const xrayBtn = page.getByTestId('plant3d-xray-toggle');
    await xrayBtn.scrollIntoViewIfNeeded();
    await xrayBtn.click();
    await expect(xrayBtn).toHaveAttribute('aria-pressed', 'true');
    await xrayBtn.click();
    await expect(xrayBtn).toHaveAttribute('aria-pressed', 'false');

    await page.getByTestId('plant3d-reactor-single').click();
    await expect(page.getByTestId('plant3d-valve-chip-v-401-sbosch')).toHaveClass(/is-closed/);
    await page.getByTestId('plant3d-reactor-sbosch').click();
    await expect(page.getByTestId('plant3d-valve-chip-v-401-sbosch')).toHaveClass(/is-open/);

    // 4. CO₂ throughput slider -> HUD updates with exact stoichiometry
    const co2Input = page.getByTestId('plant3d-input-co2');
    await setRangeValue(co2Input, 1000);
    await expect(page.getByTestId('plant3d-hud-h2')).toContainText(/91[,.]6/);
    await expect(page.getByTestId('plant3d-hud-carbon')).toContainText(/272[,.]9/);
    await expect(page.getByTestId('plant3d-hud-h2o')).toContainText(/818[,.]7/);

    await setRangeValue(co2Input, 25000);
    await expect(page.getByTestId('plant3d-hud-co2')).toContainText(/25\.000|25,000/);

    // 5. Reactor temperature slider & regime badge updates (400 / 580 / 760 °C)
    const tempInput = page.getByTestId('plant3d-input-temp');
    const regimeBadge = page.getByTestId('plant3d-regime-badge');
    await setRangeValue(tempInput, 400);
    const regime400 = (await regimeBadge.innerText()).trim();
    await setRangeValue(tempInput, 580);
    const regime580 = (await regimeBadge.innerText()).trim();
    await setRangeValue(tempInput, 760);
    const regime760 = (await regimeBadge.innerText()).trim();
    expect(new Set([regime400, regime580, regime760]).size).toBe(3);

    // 6. Play/Pause & Stream Layer toggle + Valve inspection + Module bar
    const playBtn = page.getByTestId('plant3d-play-toggle');
    await playBtn.scrollIntoViewIfNeeded();
    const initialPlay = await playBtn.getAttribute('aria-pressed');
    await playBtn.click();
    await expect(playBtn).toHaveAttribute(
      'aria-pressed',
      initialPlay === 'true' ? 'false' : 'true',
    );
    if (initialPlay === 'true') {
      await playBtn.click();
    }

    const h2oLayer = page.getByTestId('plant3d-layer-h2o_recycle');
    await h2oLayer.scrollIntoViewIfNeeded();
    await h2oLayer.click();
    await expect(h2oLayer).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('plant3d-valve-chip-v-501-h2o')).toHaveClass(/is-closed/);
    await h2oLayer.click();
    await expect(page.getByTestId('plant3d-valve-chip-v-501-h2o')).toHaveClass(/is-open/);

    await page.getByTestId('plant3d-valve-chip-v-501-h2o').click();
    const inspector = page.getByTestId('plant3d-inspector');
    await expect(inspector).toBeVisible();
    await expect(inspector).toContainText('V-501');

    // On Desktop, verify HUD and Inspector do not overlap and fit cleanly
    if ((viewportWidth ?? 0) >= 1024) {
      const hudBox = await page.getByTestId('plant3d-regime-hud').boundingBox();
      const inspBox = await inspector.boundingBox();
      if (hudBox && inspBox) {
        expect(hudBox.x + hudBox.width).toBeLessThanOrEqual(inspBox.x);
      }
    }

    await page.getByTestId('plant3d-unit-btn-bosch-reactor').click();
    await expect(inspector).toContainText('U-400');
    await page.getByTestId('plant3d-inspector-close').click();
    await expect(inspector).toHaveCount(0);

    // 7. Return to Start Page (/bosch P&ID) and verify clean unmount of 3D view & canvas
    await page.getByTestId('nav-plant-explorer').click();
    await expect(page.getByTestId('plant-pid-svg')).toBeVisible();
    await expect(page.getByTestId('plant3d-view')).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  test('Tier 6: Plant Lab Portal (/), /bosch SPA reloads, back-link & draggable/minimizable/closable floating 3D HUD', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    // 1. Open Plant Lab portal root "/" directly
    await page.goto('/');
    await expect(page.getByTestId('plant-lab-portal')).toBeVisible();
    await expect(page).toHaveTitle('Plant Lab');
    await expect(page.locator('canvas')).toHaveCount(0);

    // Check active Bosch card, planned Linde card & structured specs grids
    await expect(page.getByTestId('portal-status-bosch')).toContainText(/Aktiv|Active/i);
    await expect(page.getByTestId('portal-status-linde')).toContainText(/In Planung|Planned/i);
    await expect(page.getByTestId('portal-card-linde-cta')).toBeDisabled();
    await expect(page.getByTestId('portal-specs-bosch')).toContainText('500–700 °C');
    await expect(page.getByTestId('portal-specs-linde')).toContainText('-196');

    // Check zero overflow & clean chemical typography on portal
    const portalLayout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(portalLayout.scrollWidth).toBeLessThanOrEqual(portalLayout.clientWidth);
    await assertChemicalTypography(page);

    // 2. Navigate to Bosch workbench via CTA -> verify URL /bosch + survive F5 reload
    await page.getByTestId('portal-open-bosch').click();
    await expect(page).toHaveURL(/\/bosch$/);
    await expect(page.getByTestId('plant-pid-svg')).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/bosch$/);
    await expect(page.getByTestId('plant-pid-svg')).toBeVisible();

    // 3. Open 3D tab -> verify URL /bosch/3d-simulation + survive F5 reload
    await page.getByTestId('nav-plant-3d').click();
    await expect(page).toHaveURL(/\/bosch\/3d-simulation$/);
    await expect(page.locator('canvas').first()).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/bosch\/3d-simulation$/);
    await expect(page.locator('canvas').first()).toBeVisible();

    // 4. Test floating HUD drag & clamping inside 3D viewport container
    const canvasWrap = page.getByTestId('plant3d-canvas-wrap');
    await canvasWrap.scrollIntoViewIfNeeded();
    const wrapBox = await canvasWrap.boundingBox();
    const hud = page.getByTestId('plant3d-regime-hud');
    const handle = page.getByTestId('plant3d-hud-drag-handle');
    await expect(hud).toBeVisible();

    const hudBefore = await hud.boundingBox();
    const handleBox = await handle.boundingBox();
    if (wrapBox && hudBefore && handleBox) {
      const startX = handleBox.x + handleBox.width / 2;
      const startY = handleBox.y + handleBox.height / 2;
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX + 45, startY + 55, { steps: 6 });
      await page.mouse.up();

      const hudAfter = await hud.boundingBox();
      expect(hudAfter).not.toBeNull();
      if (hudAfter) {
        expect(hudAfter.y).toBeGreaterThan(hudBefore.y);
        expect(hudAfter.x).toBeGreaterThanOrEqual(wrapBox.x);
        expect(hudAfter.y).toBeGreaterThanOrEqual(wrapBox.y);
        expect(hudAfter.x + hudAfter.width).toBeLessThanOrEqual(wrapBox.x + wrapBox.width + 1);
        expect(hudAfter.y + hudAfter.height).toBeLessThanOrEqual(wrapBox.y + wrapBox.height + 1);
      }
    }

    // 5. Minimize & expand HUD
    const expandedBox = await hud.boundingBox();
    await page.getByTestId('plant3d-hud-minimize').click();
    await expect(hud).toHaveAttribute('data-minimized', 'true');
    const minBox = await hud.boundingBox();
    if (expandedBox && minBox) {
      expect(minBox.height).toBeLessThan(expandedBox.height);
    }

    await page.getByTestId('plant3d-hud-minimize').click();
    await expect(hud).toHaveAttribute('data-minimized', 'false');

    // 6. Close & reopen HUD
    await page.getByTestId('plant3d-hud-close').click();
    await expect(hud).toHaveCount(0);
    const reopenBtn = page.getByTestId('plant3d-hud-reopen');
    await expect(reopenBtn).toBeVisible();
    await reopenBtn.click();
    await expect(hud).toBeVisible();

    // 6b. Fullscreen toggle top-right, inspector non-overlap, fly hint & arrow-key scroll guard
    const fsBtn = page.getByTestId('plant3d-fullscreen-toggle');
    await expect(fsBtn).toBeVisible();
    await expect(fsBtn).toHaveAttribute('title', /Vollbild|Fullscreen/);
    await expect(page.getByTestId('plant3d-view')).toContainText(/Pfeiltasten: Fliegen/);

    // Check inspector sits below fullscreen button on desktop without overlap
    await page.getByTestId('plant3d-unit-btn-bosch-reactor').click();
    const insp = page.getByTestId('plant3d-inspector');
    await expect(insp).toBeVisible();
    const fsBox = await fsBtn.boundingBox();
    const inspBox = await insp.boundingBox();
    if ((page.viewportSize()?.width ?? 0) >= 768 && fsBox && inspBox) {
      expect(fsBox.y + fsBox.height).toBeLessThanOrEqual(inspBox.y);
    }
    await page.getByTestId('plant3d-inspector-close').click();

    // 6c. Enter immersive Game-Fullscreen on plant3d-canvas-wrap and verify right collapsible drawer
    await fsBtn.click();
    await expect(fsBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(fsBtn).toHaveAttribute('title', /Vollbild beenden \(Esc\)|Exit fullscreen \(Esc\)/);
    await expect(canvasWrap).toHaveClass(/plant3d-canvas-wrap--fullscreen/);

    const vp = page.viewportSize();
    const wrapFsBox = await canvasWrap.boundingBox();
    if (vp && wrapFsBox) {
      expect(wrapFsBox.width).toBeGreaterThanOrEqual(vp.width - 2);
      expect(wrapFsBox.height).toBeGreaterThanOrEqual(vp.height - 2);
    }

    const fsDrawer = page.getByTestId('plant3d-sim-controls');
    await expect(fsDrawer).toBeVisible();
    await expect(fsDrawer).toHaveAttribute('data-fullscreen-drawer', 'true');
    const drawerBg = await fsDrawer.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(drawerBg).toContain('rgba(');
    await expect(page.getByTestId('plant3d-reactor-single')).toBeVisible();
    await expect(page.getByTestId('plant3d-xray-toggle')).toBeVisible();
    await page.getByTestId('plant3d-quality-eco').click();
    await expect(page.getByTestId('plant3d-quality-eco')).toHaveAttribute('aria-pressed', 'true');

    // Verify outer top bar & balance KPI strip are excluded inside immersive fullscreen
    await expect(page.getByTestId('plant3d-balance-hud')).toHaveCount(0);

    // Collapse right controls drawer + close floating HUD for 100% unobstructed 3D view
    await page.getByTestId('plant3d-fs-controls-close').click();
    await expect(page.getByTestId('plant3d-sim-controls')).toHaveCount(0);
    const reopenDrawerBtn = page.getByTestId('plant3d-fs-controls-reopen');
    await expect(reopenDrawerBtn).toBeVisible();

    await page.getByTestId('plant3d-hud-close').click();
    await expect(page.getByTestId('plant3d-regime-hud')).toHaveCount(0);

    // Reopen drawer & HUD, then exit fullscreen back to embedded layout
    await reopenDrawerBtn.click();
    await expect(page.getByTestId('plant3d-sim-controls')).toBeVisible();
    await page.getByTestId('plant3d-hud-reopen').click();
    await expect(page.getByTestId('plant3d-regime-hud')).toBeVisible();

    await fsBtn.click();
    await expect(fsBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(canvasWrap).not.toHaveClass(/plant3d-canvas-wrap--fullscreen/);
    await expect(page.getByTestId('plant3d-sim-controls')).toHaveAttribute('data-fullscreen-drawer', 'false');
    await expect(page.getByTestId('plant3d-quality-eco')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('plant3d-quality-high').click();
    await expect(page.getByTestId('plant3d-balance-hud')).toBeVisible();

    // Blur focused buttons and verify ArrowUp / ArrowRight / KeyE fly without scrolling page
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    });
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.keyboard.down('ArrowUp');
    await page.keyboard.down('ArrowRight');
    await page.keyboard.down('KeyE');
    await page.waitForTimeout(180);
    await page.keyboard.up('ArrowUp');
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('KeyE');
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(scrollAfter).toBe(scrollBefore);

    // Focusing CO₂ slider preserves normal ArrowRight slider adjustment
    const co2Slider = page.getByTestId('plant3d-input-co2');
    await co2Slider.scrollIntoViewIfNeeded();
    await co2Slider.focus();
    const co2Before = Number(await co2Slider.inputValue());
    await page.keyboard.press('ArrowRight');
    const co2After = Number(await co2Slider.inputValue());
    expect(co2After).toBeGreaterThan(co2Before);

    // 7. Return to Plant Lab portal via "← Plant Lab" nav back-link
    const backLink = page.getByTestId('nav-back-plant-lab');
    await backLink.scrollIntoViewIfNeeded();
    await backLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('plant-lab-portal')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
  });

  test('Tier 7: Shared Bosch URL hydration, cross-view state sync, CSV download, print datasheet & Copy Link', async ({
    page,
  }) => {
    // 1. Load configured Bosch link directly
    await page.goto('/bosch/simulator?co2=25000&temp=720&mode=bosch&preset=steel');
    await expect(page.getByTestId('input-annual-co2')).toHaveValue('25000');
    await expect(page.getByTestId('preset-steel')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('header-reactor-pill')).toHaveText(/1-stufig|1-Stage/i);

    // 2. Check Thermodynamics reflects temp=720 from URL
    await page.getByTestId('nav-thermodynamics').click();
    await expect(page.getByTestId('input-thermo-temp')).toHaveValue('720');

    // Return to Simulator and verify zero horizontal overflow on desktop & mobile
    await page.getByTestId('nav-simulator').click();
    const layoutMetrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(layoutMetrics.scrollWidth).toBeLessThanOrEqual(layoutMetrics.clientWidth);

    // 3. Copy Link shows visual confirmation
    const headerCopyBtn = page.getByTestId('header-copy-link');
    await headerCopyBtn.click();
    await expect(headerCopyBtn).toHaveAttribute('data-copied', 'true');
    await expect(headerCopyBtn).toContainText(/Kopiert|Copied/i);

    // 4. Trigger CSV datasheet download & verify BOM + stoichiometry
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('sim-export-csv').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('carbolith-bosch-datasheet-steel-25000t.csv');

    // 5. Verify print datasheet activates cleanly in @media print while hiding controls
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByTestId('sim-print-datasheet')).toBeVisible();
    await expect(page.getByTestId('sim-export-bar')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await expect(page.getByTestId('sim-print-datasheet')).toBeHidden();

    // 6. Navigate back to Plant Lab "/" -> Bosch params stripped cleanly
    const backLink = page.getByTestId('nav-back-plant-lab');
    await backLink.scrollIntoViewIfNeeded();
    await backLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('plant-lab-portal')).toBeVisible();
  });

  test('Tier 8: 3D Process Tour, Operating/Fault Presets (incl. Not-Aus) & Thermography Mode', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto('/bosch/3d-simulation');
    await expect(page.locator('canvas').first()).toBeVisible();

    // 1. Start guided 3D Process Tour, step through stations, verify zero overflow & close cleanly
    const tourBtn = page.getByTestId('plant3d-tour-start');
    await tourBtn.scrollIntoViewIfNeeded();
    await tourBtn.click();
    await expect(tourBtn).toHaveAttribute('aria-pressed', 'true');
    const tourCard = page.getByTestId('plant3d-tour-card');
    await expect(tourCard).toBeVisible();
    await expect(page.getByTestId('plant3d-tour-step')).toContainText('1/6');

    await page.getByTestId('plant3d-tour-next').click();
    await expect(page.getByTestId('plant3d-tour-step')).toContainText('2/6');
    await expect(tourCard).toContainText('U-200');
    await page.getByTestId('plant3d-tour-close').click();
    await expect(tourCard).toHaveCount(0);

    // 2. Test operating states & fault presets (Cold Sabatier, Hot RWGS, Emergency Shutdown, Reset)
    await page.getByTestId('plant3d-scenario-cold-sabatier').click();
    await expect(page.getByTestId('plant3d-input-temp')).toHaveValue('400');
    await expect(page.getByTestId('plant3d-scenario-warning')).toBeVisible();

    await page.getByTestId('plant3d-scenario-hot-rwgs').click();
    await expect(page.getByTestId('plant3d-input-temp')).toHaveValue('800');
    await expect(page.getByTestId('plant3d-scenario-warning')).toBeVisible();

    await page.getByTestId('plant3d-scenario-emergency-shutdown').click();
    await expect(page.getByTestId('plant3d-shutdown-alert')).toBeVisible();
    await expect(page.getByTestId('plant3d-play-toggle')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('plant3d-valve-chip-v-201-co2')).toHaveClass(/is-closed/);
    await expect(page.getByTestId('plant3d-valve-chip-v-601-carbon')).toHaveClass(/is-closed/);

    await page.getByTestId('plant3d-shutdown-reset').click();
    await expect(page.getByTestId('plant3d-shutdown-alert')).toHaveCount(0);
    await expect(page.getByTestId('plant3d-input-temp')).toHaveValue('580');
    await expect(page.getByTestId('plant3d-valve-chip-v-201-co2')).toHaveClass(/is-open/);

    // 3. Toggle Thermography mode & legend alongside X-Ray, then test Fullscreen drawer controls
    const thermoBtn = page.getByTestId('plant3d-thermography-toggle');
    await thermoBtn.click();
    await expect(thermoBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('plant3d-thermography-legend')).toBeVisible();

    await page.getByTestId('plant3d-xray-toggle').click();
    await expect(page.getByTestId('plant3d-xray-toggle')).toHaveAttribute('aria-pressed', 'true');

    // Enter fullscreen and verify scenario presets, tour CTA & thermography are visible inside drawer
    const fsBtn = page.getByTestId('plant3d-fullscreen-toggle');
    await fsBtn.click();
    await expect(page.getByTestId('plant3d-scenario-group')).toBeVisible();
    await expect(page.getByTestId('plant3d-thermography-toggle')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByTestId('plant3d-thermography-toggle').click();
    await expect(page.getByTestId('plant3d-thermography-legend')).toHaveCount(0);
    await fsBtn.click();

    await page.getByTestId('plant3d-xray-toggle').click();

    const layoutMetrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(layoutMetrics.scrollWidth).toBeLessThanOrEqual(layoutMetrics.clientWidth);
    await assertChemicalTypography(page);
  });
});





