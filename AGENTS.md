# AGENTS.md — Plant Lab Engineering Rules & Architecture Contract

Verbindliche Projektregeln für alle Code-Änderungen, Erweiterungen und Reviews in **Plant Lab** (`Klartext10/plant-lab`, Anlagen: **Bosch `/bosch`** und **Linde `/linde`** sowie zukünftige Anlagen auf dem Multi-Plant-Portal `/`).

---

## 1. Tech-Stack & Architektur

- **Core Stack:** Vite 8 + React 19 + TypeScript (`strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals`, `noUnusedParameters`) + CSS Design Tokens (`src/styles/tokens.css`, `src/styles/global.css`; Tailwind-kompatible Utility-/Token-Struktur, keine ungestylten Roh-HTML-Elemente) + Three.js (`@react-three/fiber`, `@react-three/drei`) + Vitest (`jsdom`) + Playwright.
- **Multi-Plant-Struktur:**
  - Portal-Einstieg `/` über `src/data/plants.ts` und `src/views/PlantLabPortalView.tsx`.
  - Anlagen-Routen (`/bosch`, `/linde`) mit isolierten Domain-Engines (`src/domain/`, `src/utils/`) und Contexts (`SimulationContext.tsx`, `LindePlantContext.tsx`).
- **Shared-3D-Shell-Muster (`src/components/shared/`):**
  - Wiederverwendbare 3D-Infrastruktur für alle Anlagen: `FullscreenViewportStage`, `FloatingHudPanel`, `GlassSideDrawer`, `FreeFlyCameraRig`, `PlantStudioEnvironment`, `FluidFlowPiping`, `FloatingSensorPins`, `OperatorChallengePanel`, `EconomicsExplorerPanel`, `LiveSankeyDiagram`, `viewportMath`.
  - **Zentrale PBR-Materialien & Studio-Beleuchtung:** Alle PBR-Texturen liegen unter `public/textures/` und werden zentral über `src/components/shared/pbrMaterials.ts` und `PlantStudioEnvironment.tsx` (inkl. `RoomEnvironment` + `PMREMGenerator`) geladen und gepflegt.
  - **Lazy-Loading:** Schwere 3D-Views (`Plant3DView`, `Linde3DView`, neue 3D-Anlagen) werden in `src/App.tsx` zwingend per `React.lazy` + `Suspense` + `Plant3DErrorBoundary` nachgeladen.

---

## 2. Wissenschaftliche Integrität & Ehrlichkeit

- **Stöchiometrie & Massenerhaltung:** Jede Stoffstrom- und Bilanzberechnung muss exakte Massenerhaltung erfüllen (`Input = Output`, `|Δ| < 1e-6`). Änderungen an Bilanz- oder Sankey-Modellen erfordern zwingend Vitest-Tests (`simulatorEngine.test.ts`, `thermodynamicsAndPlant.test.ts`, `lindePhysics.test.ts`, `sankeyData.test.ts`).
- **Referenzmodell-Kennzeichnung:** Alle Auslegungs-, Container-/Modulgrößen-, OPEX-, CAPEX-, Erlös- und Break-even-Werte sind ausdrücklich als *technisches / wirtschaftliches Referenzmodell* (Richtwerte, keine verbindliche Projektkalkulation) zu kennzeichnen (`economicsModel.test.ts`).
- **Keine erfundenen Fakten:** Keine erfundenen Kundenlogos, Zertifikate, Referenzen oder unbestätigten Leistungszusagen.

---

## 3. Chemische Typografie & i18n-Parität

- **Verbindliche Typografie:** Durchgängige Verwendung korrekter Unicode-Sub- und Superscripts in allen UI-Texten, Labels, Tooltips, SVG-Diagrammen und Exporten:
  - `CO₂`, `H₂`, `H₂O`, `N₂`, `O₂`, `Ar`, `CH₄`, `SO₂`, `H₂S`, `C(s)`, `ΔH°`, `ΔH°₂₉₈`, `Δp`, `ΔT`, `μ_JT`, `°C`.
  - Klartext-Abkürzungen wie `CO2`, `H2`, `H2O`, `O2`, `N2`, `SO2`, `CH4` sind in UI-Strings und Übersetzungsdateien verboten (über `ChemText` und automatisierte Regex-Tests abgesichert).
- **100 % DE/EN-Parität:** Alle Übersetzungsstrukturen unter `src/i18n/de/` und `src/i18n/en/` müssen exakt struktur- und schlüsselgleich bleiben. `src/domain/__tests__/i18nParity.test.ts` darf niemals umgangen oder gelockert werden.
- **Locale-Formatierung:** Zahlen und Einheiten ausschließlich über `src/i18n/formatters.ts` formatieren (`de-DE` vs. `en-US`, kein `-0`).

---

## 4. 3D-Standards & Performance

- **Ressourcenfreigabe:** Sämtliche WebGL-Geometrien, Materialien, Texturen und `PMREMGenerator`/`RoomEnvironment`-Instanzen müssen deterministisch über `dispose()` freigegeben werden (`webglLifecycle.ts`, Shared-Hooks).
- **Verlustfreier Modus-Reset:** Beim Umschalten von **X-Ray**, **Thermografie**, **Störfall-Szenarien** oder **Operator Challenge** müssen ursprüngliche Materialien, Opazitäten, Farben und Anlagenparameter verlustfrei wiederhergestellt werden.
- **Geometrie- & Rohrleitungsqualität:** Keine offenen bzw. unangeschlossenen Rohrenden in 3D-Piping-Layouts; Flansche, Ventile und Strömungsrichtung müssen konsistent mit dem P&ID sein.
- **Kompatibilität & Rendering-Disziplin:** Alle 3D-Features müssen den Qualitätsmodus **Hoch / Sparsam** (`high` / `eco`), **Dark / Light Mode**, **Vollbildmodus** sowie einen geordneten **WebGL-Fallback** (u. a. für `jsdom`-Tests) unterstützen. 3D-zu-2D-Overlays (z. B. `FloatingSensorPins`) aktualisieren DOM-Transforms direkt im `useFrame`-Loop ohne pro Frame React-Re-Renders auszulösen.

---

## 5. Verifikation vor jedem Commit

Vor jedem Commit und Push müssen folgende Befehle fehlerfrei durchlaufen:

```bash
npm run typecheck
npm test
npm run build
```

Regeln für TypeScript (`tsconfig.app.json`):
- Reine Typ-Imports immer mit `import type { ... }` schreiben (`verbatimModuleSyntax: true`).
- Keine TypeScript-`enum`s oder Parameter-Properties verwenden (`erasableSyntaxOnly: true`).
