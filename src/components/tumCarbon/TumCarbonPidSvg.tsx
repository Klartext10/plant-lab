import type { KeyboardEvent } from 'react';
import type { TumCarbonStageId } from '../../domain/tumCarbonModel';
import type {
  TumCarbonStreamId,
  TumCarbonStreamSnapshot,
} from '../../domain/tumCarbonPhysics';
import type { Language } from '../../domain/types';
import { formatMassFlowKgH, formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';

export const TUM_CARBON_STREAM_COLORS: Record<TumCarbonStreamId, string> = {
  ambient_air: 'var(--accent-carbon)',
  depleted_air: 'var(--text-muted)',
  co2_wet: 'var(--accent-thermal)',
  h2o_condensate: 'var(--accent-h2o)',
  co2_dry: 'var(--accent-syngas)',
  co2_dry_ice: 'var(--accent-primary)',
  co2_recycle: 'var(--accent-sabatier)',
  co2_stored: 'var(--accent-hydrogen)',
};

export interface TumCarbonPidSvgProps {
  streams: readonly TumCarbonStreamSnapshot[];
  selectedStageId: TumCarbonStageId;
  onSelectStage: (id: TumCarbonStageId) => void;
  highlightedStreamId: TumCarbonStreamId | null;
  onToggleStreamHighlight: (id: TumCarbonStreamId) => void;
  isFlowAnimated: boolean;
  dryIceYieldPct: number;
  lang: Language;
  t: TranslationDictionary;
}

export function TumCarbonPidSvg({
  streams,
  selectedStageId,
  onSelectStage,
  highlightedStreamId,
  onToggleStreamHighlight,
  isFlowAnimated,
  dryIceYieldPct,
  lang,
  t,
}: TumCarbonPidSvgProps) {
  const pidCopy = t.tumCarbon.pid;
  const stageCopy = t.tumCarbon.pathway.stages;

  const streamMap = new Map<TumCarbonStreamId, TumCarbonStreamSnapshot>(
    streams.map((s) => [s.id, s]),
  );

  const handleUnitKeyDown = (event: KeyboardEvent<SVGGElement>, id: TumCarbonStageId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectStage(id);
    }
  };

  const streamGroupClass = (streamId: TumCarbonStreamId): string => {
    if (!highlightedStreamId) return 'pid-stream-group';
    return highlightedStreamId === streamId
      ? 'pid-stream-group'
      : 'pid-stream-group pid-stream-group--dimmed';
  };

  const unitStroke = (id: TumCarbonStageId): string =>
    selectedStageId === id ? 'var(--accent-primary)' : 'var(--border-strong)';

  const unitFill = (id: TumCarbonStageId): string =>
    selectedStageId === id ? 'var(--bg-surface-2)' : 'var(--bg-surface-1)';

  const unitStrokeWidth = (id: TumCarbonStageId): number => (selectedStageId === id ? 2.5 : 1.5);

  const formatStreamFlow = (id: TumCarbonStreamId): string => {
    const stream = streamMap.get(id);
    if (!stream) return '';
    const dec = stream.massFlowKgPerHr >= 100 ? 0 : 2;
    return `${formatMassFlowKgH(stream.massFlowKgPerHr, lang, dec)} · ${formatTemperatureC(stream.tempHintC, lang, 0)}`;
  };

  const renderUnit = (
    id: TumCarbonStageId,
    tag: string,
    title: string,
    subLabel: string,
    x: number,
    y: number,
    w: number,
    h: number,
    accent: string,
    statusBadge?: string,
  ) => (
    <g
      key={id}
      className="pid-unit"
      role="button"
      tabIndex={0}
      data-testid={`tum-carbon-pid-unit-${tag}`}
      aria-pressed={selectedStageId === id}
      aria-label={`${tag} ${title}`}
      onClick={() => onSelectStage(id)}
      onKeyDown={(e) => handleUnitKeyDown(e, id)}
    >
      <rect
        className="pid-unit__frame"
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill={unitFill(id)}
        stroke={unitStroke(id)}
        strokeWidth={unitStrokeWidth(id)}
      />
      <rect x={x} y={y} width={w} height="6" rx="3" fill={accent} opacity="0.88" />
      <text
        x={x + 12}
        y={y + 26}
        fill={accent}
        fontFamily="var(--font-mono)"
        fontSize="12"
        fontWeight="700"
      >
        {tag}
      </text>
      {statusBadge && (
        <text
          x={x + w - 10}
          y={y + 26}
          textAnchor="end"
          fill="var(--accent-thermal)"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fontWeight="700"
        >
          {statusBadge}
        </text>
      )}
      <text
        x={x + 12}
        y={y + 48}
        fill="var(--text-primary)"
        fontSize="13"
        fontWeight="700"
      >
        {title}
      </text>
      <text
        x={x + 12}
        y={y + 68}
        fill="var(--text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
      >
        {subLabel}
      </text>
    </g>
  );

  const renderFlowPath = (
    streamId: TumCarbonStreamId,
    d: string,
    labelX: number,
    labelY: number,
    labelAnchor: 'start' | 'middle' | 'end' = 'middle',
    reverse = false,
  ) => {
    const color = TUM_CARBON_STREAM_COLORS[streamId];
    const label = pidCopy.streams[streamId].shortLabel;
    const flowText = formatStreamFlow(streamId);
    const stream = streamMap.get(streamId);
    const activeFlow = (stream?.massFlowKgPerHr ?? 0) > 0;

    return (
      <g
        key={streamId}
        className={streamGroupClass(streamId)}
        style={{ cursor: 'pointer' }}
        onClick={() => onToggleStreamHighlight(streamId)}
      >
        <path d={d} fill="none" stroke={color} strokeWidth="2.5" opacity="0.35" />
        {activeFlow && (
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            className={`pid-stream-flow ${reverse ? 'pid-stream-flow--reverse' : ''}`.trim()}
          />
        )}
        <text
          x={labelX}
          y={labelY}
          textAnchor={labelAnchor}
          fill={color}
          fontSize="10.5"
          fontWeight="700"
        >
          {label}
        </text>
        <text
          x={labelX}
          y={labelY + 13}
          textAnchor={labelAnchor}
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize="10"
        >
          {flowText}
        </text>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 980 390"
      className={`plant-pid-svg ${isFlowAnimated ? '' : 'plant-pid-svg--paused'}`.trim()}
      data-testid="tum-carbon-pid-svg"
      role="img"
      aria-label={pidCopy.svgAriaLabel}
    >
      <rect x="0" y="0" width="980" height="390" fill="var(--bg-canvas)" />

      {/* Subtle boundary boxes */}
      <rect
        x="16"
        y="16"
        width="948"
        height="358"
        rx="12"
        fill="none"
        stroke="var(--border-subtle)"
        strokeDasharray="4 4"
      />

      {/* Ambient air inlet -> TC-100 */}
      {renderFlowPath('ambient_air', 'M 32 185 L 120 185', 74, 156, 'middle')}

      {/* Exhaust depleted air up from TC-100 */}
      {renderFlowPath('depleted_air', 'M 205 138 L 205 58', 216, 80, 'start')}

      {/* Wet CO2 TC-100 -> TC-200 */}
      {renderFlowPath('co2_wet', 'M 290 185 L 350 185', 320, 156, 'middle')}

      {/* Condensate H2O down from TC-200 */}
      {renderFlowPath('h2o_condensate', 'M 435 232 L 435 325', 446, 286, 'start')}

      {/* Dried CO2 TC-200 -> TC-300 */}
      {renderFlowPath('co2_dry', 'M 520 185 L 580 185', 550, 156, 'middle')}

      {/* Recycle slip loop from TC-300 -> TC-200 */}
      {renderFlowPath(
        'co2_recycle',
        'M 665 138 L 665 78 L 435 78 L 435 138',
        550,
        52,
        'middle',
      )}

      {/* Dry ice CO2(s) TC-300 -> TC-400 */}
      {renderFlowPath('co2_dry_ice', 'M 750 185 L 800 185', 775, 156, 'middle')}

      {/* Stored CO2(s) out from TC-400 */}
      {renderFlowPath('co2_stored', 'M 885 232 L 885 325', 874, 286, 'end')}

      {/* Process Units TC-100 .. TC-400 */}
      {renderUnit(
        'dac-intake',
        'TC-100',
        stageCopy['dac-intake'].shortName,
        'CO₂, N₂, O₂, H₂O',
        120,
        138,
        170,
        94,
        'var(--accent-primary)',
      )}

      {renderUnit(
        'co2-separation',
        'TC-200',
        stageCopy['co2-separation'].shortName,
        'CO₂(g) + H₂O(l)',
        350,
        138,
        170,
        94,
        'var(--accent-thermal)',
      )}

      {renderUnit(
        'dry-ice-capture',
        'TC-300',
        stageCopy['dry-ice-capture'].shortName,
        'CO₂(g) ⇌ CO₂(s)',
        580,
        138,
        170,
        94,
        'var(--accent-syngas)',
        dryIceYieldPct <= 0 ? '0% CO₂(s)' : undefined,
      )}

      {renderUnit(
        'permanent-storage',
        'TC-400',
        stageCopy['permanent-storage'].shortName,
        'CO₂(s) → Sink',
        800,
        138,
        150,
        94,
        'var(--accent-hydrogen)',
      )}

      {/* Boundary Annotations */}
      <text x="205" y="44" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {pidCopy.exhaustLabel}
      </text>
      <text x="435" y="346" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {pidCopy.condensateLabel}
      </text>
      <text x="885" y="346" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {pidCopy.sinkLabel}
      </text>
    </svg>
  );
}
