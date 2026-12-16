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
  ambient_air: '#4b5563',
  depleted_air: '#6b7280',
  co2_wet: '#b45309',
  h2o_condensate: '#1d4ed8',
  co2_dry: '#be1522',
  co2_dry_ice: '#99101b',
  co2_recycle: '#c2410c',
  co2_stored: '#156d45',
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
    selectedStageId === id ? '#be1522' : '#c3c4c5';

  const unitFill = (id: TumCarbonStageId): string =>
    selectedStageId === id ? 'rgba(190, 21, 34, 0.05)' : '#fafafa';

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
      <rect x={x} y={y} width={w} height="6" rx="3" fill={accent} opacity="0.92" />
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
          fill="#b45309"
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
        <path d={d} fill="none" stroke={color} strokeWidth="2.5" opacity="0.32" />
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
      viewBox="0 0 1060 400"
      className={`plant-pid-svg ${isFlowAnimated ? '' : 'plant-pid-svg--paused'}`.trim()}
      data-testid="tum-carbon-pid-svg"
      role="img"
      aria-label={pidCopy.svgAriaLabel}
    >
      <rect x="0" y="0" width="1060" height="400" fill="#ffffff" />

      {/* Subtle boundary boxes */}
      <rect
        x="16"
        y="16"
        width="1028"
        height="368"
        rx="12"
        fill="none"
        stroke="var(--border-subtle)"
        strokeDasharray="4 4"
      />

      {/* Ambient air inlet -> TC-100 */}
      {renderFlowPath('ambient_air', 'M 28 185 L 155 185', 90, 152, 'middle')}

      {/* Exhaust depleted air up from TC-100 */}
      {renderFlowPath('depleted_air', 'M 232 138 L 232 58', 244, 82, 'start')}

      {/* Wet CO2 TC-100 -> TC-200 */}
      <line
        x1="358"
        y1="185"
        x2="358"
        y2="244"
        stroke="#b45309"
        strokeWidth="1"
        strokeDasharray="2 3"
        opacity="0.65"
      />
      {renderFlowPath('co2_wet', 'M 310 185 L 405 185', 358, 258, 'middle')}

      {/* Condensate H2O down from TC-200 */}
      {renderFlowPath('h2o_condensate', 'M 482 232 L 482 330', 494, 294, 'start')}

      {/* Dried CO2 TC-200 -> TC-300 */}
      <line
        x1="608"
        y1="185"
        x2="608"
        y2="244"
        stroke="#be1522"
        strokeWidth="1"
        strokeDasharray="2 3"
        opacity="0.65"
      />
      {renderFlowPath('co2_dry', 'M 560 185 L 655 185', 608, 258, 'middle')}

      {/* Recycle slip loop from TC-300 -> TC-200 */}
      {renderFlowPath(
        'co2_recycle',
        'M 732 138 L 732 78 L 482 78 L 482 138',
        608,
        50,
        'middle',
      )}

      {/* Dry ice CO2(s) TC-300 -> TC-400 */}
      <line
        x1="855"
        y1="185"
        x2="855"
        y2="244"
        stroke="#99101b"
        strokeWidth="1"
        strokeDasharray="2 3"
        opacity="0.65"
      />
      {renderFlowPath('co2_dry_ice', 'M 810 185 L 900 185', 855, 258, 'middle')}

      {/* Stored CO2(s) out from TC-400 */}
      {renderFlowPath('co2_stored', 'M 970 232 L 970 330', 958, 294, 'end')}

      {/* Process Units TC-100 .. TC-400 */}
      {renderUnit(
        'dac-intake',
        'TC-100',
        stageCopy['dac-intake'].shortName,
        'CO₂, N₂, O₂, H₂O',
        155,
        138,
        155,
        94,
        '#262628',
      )}

      {renderUnit(
        'co2-separation',
        'TC-200',
        stageCopy['co2-separation'].shortName,
        'CO₂(g) + H₂O(l)',
        405,
        138,
        155,
        94,
        '#b45309',
      )}

      {renderUnit(
        'dry-ice-capture',
        'TC-300',
        stageCopy['dry-ice-capture'].shortName,
        'CO₂(g) ⇌ CO₂(s)',
        655,
        138,
        155,
        94,
        '#be1522',
        dryIceYieldPct <= 0 ? '0% CO₂(s)' : undefined,
      )}

      {renderUnit(
        'permanent-storage',
        'TC-400',
        stageCopy['permanent-storage'].shortName,
        'CO₂(s) → Sink',
        900,
        138,
        140,
        94,
        '#156d45',
      )}

      {/* Boundary Annotations */}
      <text x="232" y="44" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {pidCopy.exhaustLabel}
      </text>
      <text x="482" y="352" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {pidCopy.condensateLabel}
      </text>
      <text x="970" y="352" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
        {pidCopy.sinkLabel}
      </text>
    </svg>
  );
}
