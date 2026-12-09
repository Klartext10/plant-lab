import type { KeyboardEvent } from 'react';
import type {
  Language,
  PlantModuleId,
  PlantTopologySnapshot,
  StreamFlowSpec,
  StreamId,
} from '../../domain/types';
import { formatMassFlowKgH, formatPowerMw } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';

export interface PlantPidSvgProps {
  topology: PlantTopologySnapshot;
  selectedModuleId: PlantModuleId;
  onSelectModule: (id: PlantModuleId) => void;
  highlightedStreamId: StreamId | null;
  onToggleStreamHighlight: (id: StreamId) => void;
  isFlowAnimated: boolean;
  lang: Language;
  t: TranslationDictionary;
}

const STREAM_COLOR_VARS: Record<StreamId, string> = {
  flue_gas: 'var(--accent-thermal)',
  co2_pure: 'var(--accent-primary)',
  green_h2: 'var(--accent-hydrogen)',
  syngas: 'var(--accent-syngas)',
  h2o_recycle: 'var(--accent-h2o)',
  solid_carbon: 'var(--accent-carbon)',
  waste_heat: 'var(--accent-heat)',
};

function formatStreamBadge(stream: StreamFlowSpec | undefined, lang: Language): string {
  if (!stream) return '';
  if (stream.thermalPowerMw !== null) {
    return `${formatPowerMw(stream.thermalPowerMw, lang, 2)} th`;
  }
  if (stream.massFlowKgPerHr !== null) {
    return formatMassFlowKgH(stream.massFlowKgPerHr, lang, 0);
  }
  return '';
}

export function PlantPidSvg({
  topology,
  selectedModuleId,
  onSelectModule,
  highlightedStreamId,
  onToggleStreamHighlight,
  isFlowAnimated,
  lang,
  t,
}: PlantPidSvgProps) {
  const isSBosch = topology.reactorMode === 's-bosch';
  const copy = t.plantSimulator.plantExplorer;

  const streamMap = new Map<StreamId, StreamFlowSpec>(
    topology.streams.map((stream) => [stream.id, stream]),
  );

  const handleUnitKeyDown = (event: KeyboardEvent<SVGGElement>, id: PlantModuleId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectModule(id);
    }
  };

  const streamGroupClass = (streamId: StreamId): string => {
    if (!highlightedStreamId) return 'pid-stream-group';
    return highlightedStreamId === streamId
      ? 'pid-stream-group'
      : 'pid-stream-group pid-stream-group--dimmed';
  };

  const unitStroke = (id: PlantModuleId): string =>
    selectedModuleId === id ? 'var(--accent-primary)' : 'var(--border-strong)';

  const unitFill = (id: PlantModuleId): string =>
    selectedModuleId === id ? 'var(--bg-surface-2)' : 'var(--bg-surface-1)';

  const unitStrokeWidth = (id: PlantModuleId): number => (selectedModuleId === id ? 2.5 : 1.5);

  const markerId = (streamId: StreamId): string => `arrow-${streamId}`;

  return (
    <svg
      viewBox="0 0 1200 680"
      data-testid="plant-pid-svg"
      role="img"
      aria-label={copy.schematic.ariaLabel}
      className={`plant-pid-svg ${isFlowAnimated ? '' : 'plant-pid-svg--paused'}`.trim()}
    >
      <defs>
        <pattern id="pid-blueprint-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="var(--border-subtle)"
            strokeOpacity="0.35"
            strokeWidth="0.75"
          />
        </pattern>
        {(Object.keys(STREAM_COLOR_VARS) as StreamId[]).map((id) => (
          <marker
            key={id}
            id={markerId(id)}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={STREAM_COLOR_VARS[id]} />
          </marker>
        ))}
      </defs>

      {/* Subtle blueprint grid */}
      <rect x="0" y="0" width="1200" height="680" fill="url(#pid-blueprint-grid)" />

      {/* Top topology watermark banner */}
      <g>
        <rect
          x="20"
          y="16"
          width="330"
          height="30"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke="var(--border-subtle)"
        />
        <text
          x="34"
          y="36"
          fill="var(--text-secondary)"
          fontSize="12"
          fontWeight="600"
          fontFamily="var(--font-mono)"
        >
          {isSBosch ? 'CARBOLITH · s-BOSCH (2-STAGE)' : 'CARBOLITH · 1-STAGE BOSCH'}
        </text>
      </g>

      {/* Boundary input/output annotations */}
      <g>
        <rect
          x="14"
          y="164"
          width="46"
          height="58"
          rx="4"
          fill="var(--surface-thermal-soft)"
          stroke="var(--accent-thermal)"
          strokeWidth="1"
        />
        <text
          x="37"
          y="189"
          textAnchor="middle"
          fill="var(--accent-thermal)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          STACK
        </text>
        <text
          x="37"
          y="206"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          CO₂
        </text>
        <line x1="37" y1="98" x2="37" y2="164" stroke="var(--border-subtle)" strokeDasharray="3 3" />
        <text x="14" y="92" fill="var(--text-secondary)" fontSize="11" fontWeight="600">
          {copy.schematic.flueGasSourceLabel}
        </text>
      </g>

      {/* Depleted flue gas vent above U-200 */}
      <g>
        <line
          x1="418"
          y1="95"
          x2="418"
          y2="46"
          stroke="var(--border-strong)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <polygon points="418,38 413,48 423,48" fill="var(--border-strong)" />
        <text
          x="418"
          y="30"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
          fontWeight="600"
        >
          {copy.schematic.depletedGasLabel} (N₂ / H₂O)
        </text>
      </g>

      {/* O₂ vent below U-300 */}
      <g>
        <line
          x1="382"
          y1="620"
          x2="382"
          y2="652"
          stroke="var(--accent-hydrogen)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <polygon points="382,660 377,650 387,650" fill="var(--accent-hydrogen)" />
        <text
          x="396"
          y="654"
          fill="var(--text-secondary)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          {copy.schematic.oxygenCoProductLabel} (O₂)
        </text>
      </g>

      {/* ==================== STREAM PIPES (under modules or cleanly routed) ==================== */}

      {/* 1. Flue Gas: Stack -> U-100 -> U-200 */}
      <g
        className={streamGroupClass('flue_gas')}
        onClick={() => onToggleStreamHighlight('flue_gas')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d="M 60 193 L 78 193 M 258 193 L 315 193"
          fill="none"
          stroke={STREAM_COLOR_VARS.flue_gas}
          strokeWidth="5"
          strokeOpacity="0.28"
        />
        <path
          d="M 60 193 L 78 193 M 258 193 L 315 193"
          fill="none"
          stroke={STREAM_COLOR_VARS.flue_gas}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('flue_gas')})`}
        />
        <line
          x1="286"
          y1="86"
          x2="286"
          y2="193"
          stroke={STREAM_COLOR_VARS.flue_gas}
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <rect
          x="238"
          y="64"
          width="96"
          height="22"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={STREAM_COLOR_VARS.flue_gas}
          strokeWidth="1"
        />
        <text
          x="286"
          y="79"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="600"
        >
          {formatStreamBadge(streamMap.get('flue_gas'), lang)}
        </text>
      </g>

      {/* 2. Pure CO₂: U-200 -> U-400 / U-400A */}
      <g
        className={streamGroupClass('co2_pure')}
        onClick={() => onToggleStreamHighlight('co2_pure')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d={isSBosch ? 'M 520 170 L 598 170' : 'M 520 170 L 632 170'}
          fill="none"
          stroke={STREAM_COLOR_VARS.co2_pure}
          strokeWidth="5"
          strokeOpacity="0.28"
        />
        <path
          d={isSBosch ? 'M 520 170 L 598 170' : 'M 520 170 L 632 170'}
          fill="none"
          stroke={STREAM_COLOR_VARS.co2_pure}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('co2_pure')})`}
        />
        <line
          x1="556"
          y1="66"
          x2="556"
          y2="170"
          stroke={STREAM_COLOR_VARS.co2_pure}
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <rect
          x="502"
          y="42"
          width="108"
          height="24"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={STREAM_COLOR_VARS.co2_pure}
          strokeWidth="1"
        />
        <text
          x="556"
          y="58"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          CO₂ {formatStreamBadge(streamMap.get('co2_pure'), lang)}
        </text>
      </g>

      {/* 3. Green H₂: U-300 -> U-400 / U-400A */}
      <g
        className={streamGroupClass('green_h2')}
        onClick={() => onToggleStreamHighlight('green_h2')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d={
            isSBosch
              ? 'M 520 470 L 560 470 L 560 250 L 598 250'
              : 'M 520 470 L 560 470 L 560 250 L 632 250'
          }
          fill="none"
          stroke={STREAM_COLOR_VARS.green_h2}
          strokeWidth="5"
          strokeOpacity="0.28"
        />
        <path
          d={
            isSBosch
              ? 'M 520 470 L 560 470 L 560 250 L 598 250'
              : 'M 520 470 L 560 470 L 560 250 L 632 250'
          }
          fill="none"
          stroke={STREAM_COLOR_VARS.green_h2}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('green_h2')})`}
        />
        <rect
          x="442"
          y="338"
          width="110"
          height="24"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={STREAM_COLOR_VARS.green_h2}
          strokeWidth="1"
        />
        <text
          x="497"
          y="354"
          textAnchor="middle"
          fill="var(--accent-hydrogen)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          H₂ {formatStreamBadge(streamMap.get('green_h2'), lang)}
        </text>
      </g>

      {/* 4. Waste Heat Recovery: U-500 -> U-200 */}
      <g
        className={streamGroupClass('waste_heat')}
        onClick={() => onToggleStreamHighlight('waste_heat')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d="M 642 448 L 448 448 L 448 302"
          fill="none"
          stroke={STREAM_COLOR_VARS.waste_heat}
          strokeWidth="5"
          strokeOpacity="0.25"
        />
        <path
          d="M 642 448 L 448 448 L 448 302"
          fill="none"
          stroke={STREAM_COLOR_VARS.waste_heat}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('waste_heat')})`}
        />
        <rect
          x="452"
          y="386"
          width="108"
          height="24"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={STREAM_COLOR_VARS.waste_heat}
          strokeWidth="1"
        />
        <text
          x="506"
          y="402"
          textAnchor="middle"
          fill="var(--accent-heat)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          Q̇ {formatStreamBadge(streamMap.get('waste_heat'), lang)}
        </text>
      </g>

      {/* 5. Closed-Loop H₂O Return: U-500 (+ U-400K knockout in s-Bosch) -> U-300 */}
      <g
        className={streamGroupClass('h2o_recycle')}
        onClick={() => onToggleStreamHighlight('h2o_recycle')}
        style={{ cursor: 'pointer' }}
      >
        {/* Reactor steam / effluent down to Condenser U-500 */}
        <path
          d={isSBosch ? 'M 875 300 L 875 425' : 'M 815 305 L 815 425'}
          fill="none"
          stroke={STREAM_COLOR_VARS.h2o_recycle}
          strokeWidth="5"
          strokeOpacity="0.26"
        />
        <path
          d={isSBosch ? 'M 875 300 L 875 425' : 'M 815 305 L 815 425'}
          fill="none"
          stroke={STREAM_COLOR_VARS.h2o_recycle}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('h2o_recycle')})`}
        />

        {/* Interstage knockout condensate in s-Bosch */}
        {isSBosch && (
          <>
            <path
              d="M 762 276 L 762 560 L 525 560"
              fill="none"
              stroke={STREAM_COLOR_VARS.h2o_recycle}
              strokeWidth="4"
              strokeOpacity="0.22"
            />
            <path
              d="M 762 276 L 762 560 L 525 560"
              fill="none"
              stroke={STREAM_COLOR_VARS.h2o_recycle}
              strokeWidth="2"
              className="pid-stream-flow"
              markerEnd={`url(#${markerId('h2o_recycle')})`}
            />
          </>
        )}

        {/* Main H2O recycle U-500 -> U-300 */}
        <path
          d="M 642 560 L 525 560"
          fill="none"
          stroke={STREAM_COLOR_VARS.h2o_recycle}
          strokeWidth="5"
          strokeOpacity="0.28"
        />
        <path
          d="M 642 560 L 525 560"
          fill="none"
          stroke={STREAM_COLOR_VARS.h2o_recycle}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('h2o_recycle')})`}
        />

        <rect
          x="527"
          y="572"
          width="112"
          height="24"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={STREAM_COLOR_VARS.h2o_recycle}
          strokeWidth="1"
        />
        <text
          x="583"
          y="588"
          textAnchor="middle"
          fill="var(--accent-h2o)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          H₂O {formatStreamBadge(streamMap.get('h2o_recycle'), lang)}
        </text>
      </g>

      {/* 6. Syngas / Recycle Loop */}
      <g
        className={streamGroupClass('syngas')}
        onClick={() => onToggleStreamHighlight('syngas')}
        style={{ cursor: 'pointer' }}
      >
        {isSBosch ? (
          <>
            <path
              d="M 702 208 L 724 208 M 800 208 L 826 208"
              fill="none"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="5"
              strokeOpacity="0.3"
            />
            <path
              d="M 702 208 L 724 208 M 800 208 L 826 208"
              fill="none"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="2.5"
              className="pid-stream-flow"
              markerEnd={`url(#${markerId('syngas')})`}
            />
            {/* Recycle gas loop U-500 -> U-400B */}
            <path
              d="M 700 425 L 700 375 L 855 375 L 855 300"
              fill="none"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="4"
              strokeOpacity="0.25"
            />
            <path
              d="M 700 425 L 700 375 L 855 375 L 855 300"
              fill="none"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="2.2"
              className="pid-stream-flow"
              markerEnd={`url(#${markerId('syngas')})`}
            />
            <rect
              x="706"
              y="346"
              width="136"
              height="22"
              rx="4"
              fill="var(--bg-surface-1)"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="1"
            />
            <text
              x="774"
              y="361"
              textAnchor="middle"
              fill="var(--accent-syngas)"
              fontSize="10"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              CO/H₂ {formatStreamBadge(streamMap.get('syngas'), lang)}
            </text>
          </>
        ) : (
          <>
            <path
              d="M 712 425 L 712 312"
              fill="none"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="5"
              strokeOpacity="0.28"
            />
            <path
              d="M 712 425 L 712 312"
              fill="none"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="2.5"
              className="pid-stream-flow"
              markerEnd={`url(#${markerId('syngas')})`}
            />
            <rect
              x="644"
              y="355"
              width="136"
              height="22"
              rx="4"
              fill="var(--bg-surface-1)"
              stroke={STREAM_COLOR_VARS.syngas}
              strokeWidth="1"
            />
            <text
              x="712"
              y="370"
              textAnchor="middle"
              fill="var(--accent-syngas)"
              fontSize="10"
              fontFamily="var(--font-mono)"
              fontWeight="700"
            >
              CO/H₂ · {formatStreamBadge(streamMap.get('syngas'), lang)}
            </text>
          </>
        )}
      </g>

      {/* 7. Solid Carbon: U-400 / U-400B -> U-600 */}
      <g
        className={streamGroupClass('solid_carbon')}
        onClick={() => onToggleStreamHighlight('solid_carbon')}
        style={{ cursor: 'pointer' }}
      >
        <path
          d={isSBosch ? 'M 926 208 L 990 208' : 'M 895 208 L 990 208'}
          fill="none"
          stroke={STREAM_COLOR_VARS.solid_carbon}
          strokeWidth="5"
          strokeOpacity="0.3"
        />
        <path
          d={isSBosch ? 'M 926 208 L 990 208' : 'M 895 208 L 990 208'}
          fill="none"
          stroke={STREAM_COLOR_VARS.solid_carbon}
          strokeWidth="2.5"
          className="pid-stream-flow"
          markerEnd={`url(#${markerId('solid_carbon')})`}
        />
        <line
          x1="964"
          y1="86"
          x2="964"
          y2="208"
          stroke={STREAM_COLOR_VARS.solid_carbon}
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <rect
          x="910"
          y="64"
          width="108"
          height="22"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={STREAM_COLOR_VARS.solid_carbon}
          strokeWidth="1"
        />
        <text
          x="964"
          y="79"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          C(s) {formatStreamBadge(streamMap.get('solid_carbon'), lang)}
        </text>
      </g>

      {/* ==================== 6 CLICKABLE & KEYBOARD-FOCUSABLE PLANT MODULES ==================== */}

      {/* U-100: Flue Gas Pretreatment & Desulfurization */}
      <g
        data-testid="pid-unit-flue-gas-treatment"
        className="pid-unit"
        role="button"
        tabIndex={0}
        aria-pressed={selectedModuleId === 'flue-gas-treatment'}
        aria-label={`U-100 ${copy.modules['flue-gas-treatment'].name}`}
        onClick={() => onSelectModule('flue-gas-treatment')}
        onKeyDown={(e) => handleUnitKeyDown(e, 'flue-gas-treatment')}
      >
        <rect
          className="pid-unit__frame"
          x="78"
          y="102"
          width="180"
          height="184"
          rx="8"
          fill={unitFill('flue-gas-treatment')}
          stroke={unitStroke('flue-gas-treatment')}
          strokeWidth={unitStrokeWidth('flue-gas-treatment')}
        />
        {/* Isometric scrubber + ZnO guard column */}
        <rect
          x="98"
          y="150"
          width="54"
          height="88"
          rx="4"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-thermal)"
          strokeWidth="1.5"
        />
        <line x1="106" y1="172" x2="144" y2="172" stroke="var(--border-strong)" strokeWidth="1.5" />
        <line x1="106" y1="194" x2="144" y2="194" stroke="var(--border-strong)" strokeWidth="1.5" />
        <line x1="106" y1="216" x2="144" y2="216" stroke="var(--border-strong)" strokeWidth="1.5" />
        <rect
          x="170"
          y="162"
          width="66"
          height="76"
          rx="4"
          fill="var(--bg-surface-2)"
          stroke="var(--border-strong)"
          strokeWidth="1.25"
        />
        <text
          x="203"
          y="196"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          ZnO / DeOxo
        </text>
        <text
          x="203"
          y="214"
          textAnchor="middle"
          fill="var(--accent-thermal)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          S &lt; 1 ppmv
        </text>
        <rect
          x="90"
          y="112"
          width="56"
          height="22"
          rx="4"
          fill="var(--surface-thermal-soft)"
          stroke="var(--accent-thermal)"
        />
        <text
          x="118"
          y="127"
          textAnchor="middle"
          fill="var(--accent-thermal)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          U-100
        </text>
        <text x="168" y="262" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {copy.modules['flue-gas-treatment'].shortName}
        </text>
        <text
          x="168"
          y="277"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          40–180 °C · FGD
        </text>
      </g>

      {/* U-200: Point-Source CO₂ Capture */}
      <g
        data-testid="pid-unit-co2-capture"
        className="pid-unit"
        role="button"
        tabIndex={0}
        aria-pressed={selectedModuleId === 'co2-capture'}
        aria-label={`U-200 ${copy.modules['co2-capture'].name}`}
        onClick={() => onSelectModule('co2-capture')}
        onKeyDown={(e) => handleUnitKeyDown(e, 'co2-capture')}
      >
        <rect
          className="pid-unit__frame"
          x="315"
          y="95"
          width="205"
          height="207"
          rx="8"
          fill={unitFill('co2-capture')}
          stroke={unitStroke('co2-capture')}
          strokeWidth={unitStrokeWidth('co2-capture')}
        />
        {/* Absorber & Desorber columns */}
        <rect
          x="338"
          y="144"
          width="56"
          height="108"
          rx="10"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <path
          d="M 344 170 L 388 198 M 388 170 L 344 198 M 344 204 L 388 232 M 388 204 L 344 232"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
        <rect
          x="426"
          y="144"
          width="56"
          height="108"
          rx="10"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <path
          d="M 432 170 L 476 198 M 476 170 L 432 198 M 432 204 L 476 232 M 476 204 L 432 232"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
        <line x1="394" y1="168" x2="426" y2="168" stroke="var(--accent-primary)" strokeWidth="1.5" />
        <line x1="426" y1="226" x2="394" y2="226" stroke="var(--accent-heat)" strokeWidth="1.5" />
        <rect
          x="327"
          y="105"
          width="56"
          height="22"
          rx="4"
          fill="var(--surface-primary-soft)"
          stroke="var(--accent-primary)"
        />
        <text
          x="355"
          y="120"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          U-200
        </text>
        <text
          x="454"
          y="120"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          &gt;99% CO₂
        </text>
        <text x="417" y="275" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {copy.modules['co2-capture'].shortName}
        </text>
        <text
          x="417"
          y="291"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          MEA / PSA · 1,5–2,5 bar
        </text>
      </g>

      {/* U-300: PEM Electrolyzer & Closed H₂O Loop */}
      <g
        data-testid="pid-unit-electrolyzer-water-loop"
        className="pid-unit"
        role="button"
        tabIndex={0}
        aria-pressed={selectedModuleId === 'electrolyzer-water-loop'}
        aria-label={`U-300 ${copy.modules['electrolyzer-water-loop'].name}`}
        onClick={() => onSelectModule('electrolyzer-water-loop')}
        onKeyDown={(e) => handleUnitKeyDown(e, 'electrolyzer-water-loop')}
      >
        <rect
          className="pid-unit__frame"
          x="315"
          y="425"
          width="210"
          height="195"
          rx="8"
          fill={unitFill('electrolyzer-water-loop')}
          stroke={unitStroke('electrolyzer-water-loop')}
          strokeWidth={unitStrokeWidth('electrolyzer-water-loop')}
        />
        {/* PEM cell stack */}
        <rect
          x="336"
          y="474"
          width="88"
          height="92"
          rx="4"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-hydrogen)"
          strokeWidth="1.5"
        />
        {[350, 362, 374, 386, 398, 410].map((px) => (
          <line
            key={px}
            x1={px}
            y1="482"
            x2={px}
            y2="558"
            stroke="var(--accent-hydrogen)"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
        ))}
        {/* DI Water polishing tank */}
        <rect
          x="442"
          y="486"
          width="64"
          height="80"
          rx="6"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-h2o)"
          strokeWidth="1.5"
        />
        <text
          x="474"
          y="524"
          textAnchor="middle"
          fill="var(--accent-h2o)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          DI-H₂O
        </text>
        <text
          x="474"
          y="540"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="9"
          fontFamily="var(--font-mono)"
        >
          ~95% Loop
        </text>
        <rect
          x="327"
          y="435"
          width="56"
          height="22"
          rx="4"
          fill="var(--surface-hydrogen-soft)"
          stroke="var(--accent-hydrogen)"
        />
        <text
          x="355"
          y="450"
          textAnchor="middle"
          fill="var(--accent-hydrogen)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          U-300
        </text>
        <text
          x="456"
          y="450"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          PEM · 60–80 °C
        </text>
        <text x="420" y="592" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {copy.modules['electrolyzer-water-loop'].shortName}
        </text>
        <text
          x="420"
          y="608"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          50–55 kWh/kg H₂
        </text>
      </g>

      {/* U-400: Bosch Reactor System (dynamically morphs 1-stage <-> 2-stage s-Bosch) */}
      <g
        data-testid="pid-unit-bosch-reactor"
        className="pid-unit"
        role="button"
        tabIndex={0}
        aria-pressed={selectedModuleId === 'bosch-reactor'}
        aria-label={`U-400 ${copy.modules['bosch-reactor'].name}`}
        onClick={() => onSelectModule('bosch-reactor')}
        onKeyDown={(e) => handleUnitKeyDown(e, 'bosch-reactor')}
      >
        <rect
          className="pid-unit__frame"
          x="590"
          y="75"
          width="350"
          height="260"
          rx="10"
          fill={unitFill('bosch-reactor')}
          stroke={unitStroke('bosch-reactor')}
          strokeWidth={unitStrokeWidth('bosch-reactor')}
        />

        {isSBosch ? (
          <>
            {/* s-Bosch Stage 1: U-400A RWGS */}
            <rect
              x="602"
              y="114"
              width="100"
              height="182"
              rx="8"
              fill="var(--bg-surface-2)"
              stroke="var(--accent-thermal)"
              strokeWidth="1.6"
            />
            <rect
              x="612"
              y="122"
              width="62"
              height="20"
              rx="4"
              fill="var(--surface-thermal-soft)"
              stroke="var(--accent-thermal)"
            />
            <text
              x="643"
              y="136"
              textAnchor="middle"
              fill="var(--accent-thermal)"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              U-400A
            </text>
            <text x="652" y="168" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">
              RWGS
            </text>
            <text
              x="652"
              y="186"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              800 °C
            </text>
            <text
              x="652"
              y="214"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              CO₂ + H₂
            </text>
            <text
              x="652"
              y="229"
              textAnchor="middle"
              fill="var(--accent-syngas)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              ⇌ CO + H₂O
            </text>
            <text x="652" y="278" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
              {copy.schematic.stage1Label}
            </text>

            {/* s-Bosch Interstage Condenser: U-400K H₂O Knockout */}
            <rect
              x="724"
              y="150"
              width="76"
              height="126"
              rx="8"
              fill="var(--bg-surface-2)"
              stroke="var(--accent-h2o)"
              strokeWidth="1.6"
            />
            <rect
              x="732"
              y="158"
              width="60"
              height="20"
              rx="4"
              fill="var(--bg-surface-1)"
              stroke="var(--accent-h2o)"
            />
            <text
              x="762"
              y="172"
              textAnchor="middle"
              fill="var(--accent-h2o)"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              U-400K
            </text>
            <text
              x="762"
              y="206"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10"
              fontWeight="700"
            >
              H₂O
            </text>
            <text
              x="762"
              y="222"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="10"
            >
              Knockout
            </text>
            <text
              x="762"
              y="246"
              textAnchor="middle"
              fill="var(--accent-h2o)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              35 °C
            </text>

            {/* s-Bosch Stage 2: U-400B Carbon Formation Reactor */}
            <rect
              x="826"
              y="114"
              width="102"
              height="182"
              rx="8"
              fill="var(--bg-surface-2)"
              stroke="var(--accent-primary)"
              strokeWidth="1.6"
            />
            <rect
              x="836"
              y="122"
              width="62"
              height="20"
              rx="4"
              fill="var(--surface-primary-soft)"
              stroke="var(--accent-primary)"
            />
            <text
              x="867"
              y="136"
              textAnchor="middle"
              fill="var(--accent-primary)"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              U-400B
            </text>
            <text x="877" y="168" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">
              CFR
            </text>
            <text
              x="877"
              y="186"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              550 °C · Fe
            </text>
            <text
              x="877"
              y="214"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              CO + H₂
            </text>
            <text
              x="877"
              y="229"
              textAnchor="middle"
              fill="var(--accent-primary)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              ⇌ C(s) + H₂O
            </text>
            <text x="877" y="278" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
              {copy.schematic.stage2Label}
            </text>

            <text x="765" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
              {copy.modules['bosch-reactor'].name} · s-Bosch (2-Stage)
            </text>
            <text
              x="765"
              y="322"
              textAnchor="middle"
              fill="var(--accent-syngas)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              {copy.schematic.knockoutLabel} · Recycle ~2,5:1
            </text>
          </>
        ) : (
          <>
            {/* Classic Single-Stage Bosch Reactor: U-400 ONLY */}
            <rect
              x="632"
              y="112"
              width="264"
              height="188"
              rx="10"
              fill="var(--bg-surface-2)"
              stroke="var(--accent-primary)"
              strokeWidth="1.6"
            />
            <rect
              x="648"
              y="122"
              width="58"
              height="22"
              rx="4"
              fill="var(--surface-primary-soft)"
              stroke="var(--accent-primary)"
            />
            <text
              x="677"
              y="137"
              textAnchor="middle"
              fill="var(--accent-primary)"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-mono)"
            >
              U-400
            </text>
            <text
              x="802"
              y="137"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              500–700 °C · 1–5 bar
            </text>
            {/* Fe catalyst cartridge schematic lines */}
            <rect
              x="666"
              y="158"
              width="196"
              height="74"
              rx="6"
              fill="var(--bg-surface-1)"
              stroke="var(--border-strong)"
              strokeDasharray="6 3"
            />
            <text x="764" y="185" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
              {copy.modules['bosch-reactor'].name}
            </text>
            <text
              x="764"
              y="206"
              textAnchor="middle"
              fill="var(--accent-primary)"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="600"
            >
              CO₂ + 2 H₂ ⇌ C(s) + 2 H₂O(g)
            </text>
            <text
              x="764"
              y="224"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              Fe / Ni / Co · Cat. Cartridges
            </text>
            <text
              x="764"
              y="272"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="11"
              fontFamily="var(--font-mono)"
            >
              Single-Stage Loop · Recycle ~10:1
            </text>
            <text x="764" y="322" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
              {copy.toolbar.singleStageLabel}
            </text>
          </>
        )}
      </g>

      {/* U-500: Heat Exchanger & Condenser */}
      <g
        data-testid="pid-unit-heat-exchanger-condenser"
        className="pid-unit"
        role="button"
        tabIndex={0}
        aria-pressed={selectedModuleId === 'heat-exchanger-condenser'}
        aria-label={`U-500 ${copy.modules['heat-exchanger-condenser'].name}`}
        onClick={() => onSelectModule('heat-exchanger-condenser')}
        onKeyDown={(e) => handleUnitKeyDown(e, 'heat-exchanger-condenser')}
      >
        <rect
          className="pid-unit__frame"
          x="642"
          y="425"
          width="258"
          height="195"
          rx="8"
          fill={unitFill('heat-exchanger-condenser')}
          stroke={unitStroke('heat-exchanger-condenser')}
          strokeWidth={unitStrokeWidth('heat-exchanger-condenser')}
        />
        {/* Heat Exchanger shell & coil */}
        <circle
          cx="712"
          cy="516"
          r="38"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-heat)"
          strokeWidth="1.6"
        />
        <polyline
          points="682,516 696,498 712,534 728,498 742,516"
          fill="none"
          stroke="var(--accent-heat)"
          strokeWidth="2"
        />
        {/* Condenser drum */}
        <rect
          x="778"
          y="474"
          width="96"
          height="84"
          rx="8"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-h2o)"
          strokeWidth="1.6"
        />
        <text
          x="826"
          y="512"
          textAnchor="middle"
          fill="var(--accent-h2o)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          H₂O(g)→H₂O(l)
        </text>
        <text
          x="826"
          y="532"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          25–40 °C
        </text>
        <rect
          x="654"
          y="435"
          width="56"
          height="22"
          rx="4"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-heat)"
        />
        <text
          x="682"
          y="450"
          textAnchor="middle"
          fill="var(--accent-heat)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          U-500
        </text>
        <text
          x="805"
          y="450"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          WT 180–650 °C
        </text>
        <text x="771" y="592" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {copy.modules['heat-exchanger-condenser'].shortName}
        </text>
        <text
          x="771"
          y="608"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          {copy.schematic.heatExportLabel}
        </text>
      </g>

      {/* U-600: Carbon Discharge & Handling */}
      <g
        data-testid="pid-unit-carbon-discharge"
        className="pid-unit"
        role="button"
        tabIndex={0}
        aria-pressed={selectedModuleId === 'carbon-discharge'}
        aria-label={`U-600 ${copy.modules['carbon-discharge'].name}`}
        onClick={() => onSelectModule('carbon-discharge')}
        onKeyDown={(e) => handleUnitKeyDown(e, 'carbon-discharge')}
      >
        <rect
          className="pid-unit__frame"
          x="990"
          y="108"
          width="190"
          height="204"
          rx="8"
          fill={unitFill('carbon-discharge')}
          stroke={unitStroke('carbon-discharge')}
          strokeWidth={unitStrokeWidth('carbon-discharge')}
        />
        {/* Silo & Lockhopper */}
        <path
          d="M 1032 152 L 1138 152 L 1138 220 L 1098 258 L 1072 258 L 1032 220 Z"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-carbon)"
          strokeWidth="1.6"
        />
        <text
          x="1085"
          y="192"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          C(s)
        </text>
        <text
          x="1085"
          y="210"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          N₂-Lockhopper
        </text>
        <rect
          x="1002"
          y="118"
          width="56"
          height="22"
          rx="4"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-carbon)"
        />
        <text
          x="1030"
          y="133"
          textAnchor="middle"
          fill="var(--accent-carbon)"
          fontSize="11"
          fontWeight="700"
          fontFamily="var(--font-mono)"
        >
          U-600
        </text>
        <text x="1085" y="284" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
          {copy.modules['carbon-discharge'].shortName}
        </text>
        <text
          x="1085"
          y="300"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          &lt; 50 °C · Silo / Pellets
        </text>
      </g>

      {/* Solid Carbon output badge below U-600 */}
      <g>
        <line
          x1="1085"
          y1="312"
          x2="1085"
          y2="362"
          stroke="var(--accent-carbon)"
          strokeWidth="2.5"
        />
        <polygon points="1085,372 1079,360 1091,360" fill="var(--accent-carbon)" />
        <rect
          x="992"
          y="378"
          width="186"
          height="42"
          rx="6"
          fill="var(--bg-surface-1)"
          stroke="var(--border-strong)"
        />
        <text
          x="1085"
          y="396"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="11"
          fontWeight="700"
        >
          {copy.schematic.carbonOutputLabel}
        </text>
        <text
          x="1085"
          y="412"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          272,9 kg C(s) / t CO₂
        </text>
      </g>
    </svg>
  );
}
