import type { KeyboardEvent } from 'react';
import type {
  LindeModuleId,
  LindeStreamFlowSpec,
  LindeStreamId,
  LindeTopologySnapshot,
} from '../../domain/lindePlantModel';
import type { Language } from '../../domain/types';
import { formatMassFlowKgH } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';

export const LINDE_STREAM_COLOR_VARS: Record<LindeStreamId, string> = {
  ambient_air: 'var(--accent-carbon)',
  compressed_air: 'var(--accent-thermal)',
  purified_air: 'var(--accent-syngas)',
  cold_hp_air: 'var(--accent-primary)',
  cold_return_gas: 'var(--accent-hydrogen)',
  lox_liquid: 'var(--accent-h2o)',
  lin_liquid: 'var(--accent-primary)',
};

export interface LindePidSvgProps {
  topology: LindeTopologySnapshot;
  selectedModuleId: LindeModuleId;
  onSelectModule: (id: LindeModuleId) => void;
  highlightedStreamId: LindeStreamId | null;
  onToggleStreamHighlight: (id: LindeStreamId) => void;
  isFlowAnimated: boolean;
  lang: Language;
  t: TranslationDictionary;
}

export function LindePidSvg({
  topology,
  selectedModuleId,
  onSelectModule,
  highlightedStreamId,
  onToggleStreamHighlight,
  isFlowAnimated,
  lang,
  t,
}: LindePidSvgProps) {
  const copy = t.linde.explorer;
  const isDouble = topology.mode === 'double-linde';
  const isIcing = topology.operatingScenario === 'molsieb-icing';
  const isBlowdown = topology.operatingScenario === 'blowdown';

  const streamMap = new Map<LindeStreamId, LindeStreamFlowSpec>(
    topology.streams.map((stream) => [stream.id, stream]),
  );

  const handleUnitKeyDown = (event: KeyboardEvent<SVGGElement>, id: LindeModuleId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectModule(id);
    }
  };

  const streamGroupClass = (streamId: LindeStreamId): string => {
    if (!highlightedStreamId) return 'pid-stream-group';
    return highlightedStreamId === streamId
      ? 'pid-stream-group'
      : 'pid-stream-group pid-stream-group--dimmed';
  };

  const unitStroke = (id: LindeModuleId): string =>
    selectedModuleId === id ? 'var(--accent-primary)' : 'var(--border-strong)';

  const unitFill = (id: LindeModuleId): string =>
    selectedModuleId === id ? 'var(--bg-surface-2)' : 'var(--bg-surface-1)';

  const unitStrokeWidth = (id: LindeModuleId): number => (selectedModuleId === id ? 2.5 : 1.5);

  const flowLabel = (streamId: LindeStreamId): string => {
    const s = streamMap.get(streamId);
    if (!s) return '';
    return `${formatMassFlowKgH(s.massFlowKgPerHr, lang, 0)} · ${s.tempHint}`;
  };

  const renderUnit = (
    id: LindeModuleId,
    tag: string,
    title: string,
    meta: string,
    x: number,
    y: number,
    w: number,
    h: number,
    accent: string,
    extraBadge?: string,
  ) => (
    <g
      key={id}
      className="pid-unit"
      role="button"
      tabIndex={0}
      data-testid={`linde-pid-unit-${tag}`}
      aria-pressed={selectedModuleId === id}
      aria-label={`${tag} ${title}`}
      onClick={() => onSelectModule(id)}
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
      <rect x={x} y={y} width={w} height="6" rx="3" fill={accent} opacity="0.85" />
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
      {extraBadge && (
        <text
          x={x + w - 10}
          y={y + 26}
          textAnchor="end"
          fill="var(--accent-danger)"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fontWeight="700"
        >
          {extraBadge}
        </text>
      )}
      <text
        x={x + 12}
        y={y + 48}
        fill="var(--text-primary)"
        fontSize="13.5"
        fontWeight="700"
      >
        {title}
      </text>
      <text
        x={x + 12}
        y={y + h - 16}
        fill="var(--text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="11"
      >
        {meta}
      </text>
    </g>
  );

  const renderStreamPath = (
    streamId: LindeStreamId,
    d: string,
    labelX: number,
    labelY: number,
    reverse = false,
  ) => {
    const color = LINDE_STREAM_COLOR_VARS[streamId];
    return (
      <g
        key={streamId}
        className={streamGroupClass(streamId)}
        style={{ cursor: 'pointer' }}
        onClick={() => onToggleStreamHighlight(streamId)}
      >
        <path d={d} fill="none" stroke={color} strokeWidth="6" strokeOpacity="0.16" />
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="2.8"
          markerEnd={`url(#linde-arrow-${streamId})`}
          className={`pid-stream-flow ${reverse ? 'pid-stream-flow--reverse' : ''}`.trim()}
        />
        <rect
          x={labelX - 78}
          y={labelY - 12}
          width="156"
          height="20"
          rx="4"
          fill="var(--bg-surface-1)"
          stroke={color}
          strokeWidth="0.9"
          opacity="0.94"
        />
        <text
          x={labelX}
          y={labelY + 2}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
          fontWeight="600"
        >
          {flowLabel(streamId)}
        </text>
      </g>
    );
  };

  const modMap = new Map(topology.modules.map((m) => [m.id, m]));

  return (
    <svg
      viewBox="0 0 1200 680"
      data-testid="linde-pid-svg"
      role="img"
      aria-label={copy.schematic.ariaLabel}
      className={`plant-pid-svg ${isFlowAnimated ? '' : 'plant-pid-svg--paused'}`.trim()}
    >
      <defs>
        <pattern id="linde-pid-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="var(--border-subtle)"
            strokeOpacity="0.35"
            strokeWidth="0.75"
          />
        </pattern>
        {(Object.keys(LINDE_STREAM_COLOR_VARS) as LindeStreamId[]).map((streamId) => (
          <marker
            key={streamId}
            id={`linde-arrow-${streamId}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={LINDE_STREAM_COLOR_VARS[streamId]} />
          </marker>
        ))}
      </defs>

      <rect x="0" y="0" width="1200" height="680" fill="url(#linde-pid-grid)" />

      {/* Insulated Coldbox Perimeter (L-400, L-500, L-600) */}
      <rect
        x="560"
        y="46"
        width="605"
        height="588"
        rx="14"
        fill="var(--surface-primary-soft)"
        fillOpacity="0.32"
        stroke="var(--accent-h2o)"
        strokeWidth="2"
        strokeDasharray="10 6"
      />
      <text
        x="582"
        y="74"
        fill="var(--accent-h2o)"
        fontFamily="var(--font-mono)"
        fontSize="12"
        fontWeight="700"
      >
        {copy.schematic.coldboxBadge} · {copy.schematic.coldboxZoneLabel}
      </text>

      {/* Process Streams */}
      {renderStreamPath('ambient_air', 'M 215 160 L 295 160', 255, 134)}
      {renderStreamPath('compressed_air', 'M 400 225 L 400 320', 400, 273)}
      {renderStreamPath('purified_air', 'M 505 385 L 615 385 L 615 225', 560, 315)}
      {renderStreamPath('cold_hp_air', 'M 835 160 L 920 160', 878, 134)}
      {renderStreamPath(
        'cold_return_gas',
        'M 920 445 L 725 445 L 725 225',
        815,
        476,
      )}
      {renderStreamPath(
        'lox_liquid',
        isDouble ? 'M 985 510 L 985 595' : 'M 1030 510 L 1030 595',
        985,
        558,
      )}
      {isDouble && renderStreamPath('lin_liquid', 'M 1095 510 L 1095 595', 1102, 558)}

      {/* JT Valve -> Separator / Double Column link */}
      <path
        d="M 1030 225 L 1030 330"
        fill="none"
        stroke="var(--accent-h2o)"
        strokeWidth="3"
        markerEnd="url(#linde-arrow-lox_liquid)"
        className="pid-stream-flow"
      />

      {/* Cryo tank symbol hints at bottom of Coldbox */}
      <g>
        <rect
          x="930"
          y="595"
          width="95"
          height="28"
          rx="6"
          fill="var(--bg-surface-2)"
          stroke="var(--accent-h2o)"
          strokeWidth="1.2"
        />
        <text
          x="977"
          y="613"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
        >
          {isDouble ? 'LOX (O₂)' : 'Liquid Air'}
        </text>
        {isDouble && (
          <>
            <rect
              x="1045"
              y="595"
              width="95"
              height="28"
              rx="6"
              fill="var(--bg-surface-2)"
              stroke="var(--accent-primary)"
              strokeWidth="1.2"
            />
            <text
              x="1092"
              y="613"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontFamily="var(--font-mono)"
              fontSize="11"
              fontWeight="700"
            >
              LIN (N₂)
            </text>
          </>
        )}
      </g>

      {/* 6 Process Modules */}
      {renderUnit(
        'air-intake',
        'L-100',
        copy.modules['air-intake'].shortName,
        `${modMap.get('air-intake')?.tempRange ?? ''} · ${modMap.get('air-intake')?.pressureRange ?? ''}`,
        45,
        105,
        170,
        115,
        'var(--accent-carbon)',
      )}

      {renderUnit(
        'compressor',
        'L-200',
        copy.modules.compressor.shortName,
        `${modMap.get('compressor')?.tempRange ?? ''} · ${modMap.get('compressor')?.pressureRange ?? ''}`,
        295,
        100,
        210,
        125,
        'var(--accent-thermal)',
        isBlowdown ? 'OFF' : undefined,
      )}

      {renderUnit(
        'molsieb',
        'L-300',
        copy.modules.molsieb.shortName,
        `${modMap.get('molsieb')?.tempRange ?? ''} · ${modMap.get('molsieb')?.pressureRange ?? ''}`,
        295,
        320,
        210,
        125,
        'var(--accent-syngas)',
        isIcing ? 'ICING!' : undefined,
      )}

      {renderUnit(
        'heat-exchanger',
        'L-400',
        copy.modules['heat-exchanger'].shortName,
        `${modMap.get('heat-exchanger')?.tempRange ?? ''} · PFHE`,
        615,
        100,
        220,
        125,
        'var(--accent-primary)',
        isIcing ? 'Δp HIGH' : undefined,
      )}

      {renderUnit(
        'jt-valve',
        'L-500',
        copy.modules['jt-valve'].shortName,
        `${modMap.get('jt-valve')?.tempRange ?? ''} · h = const.`,
        920,
        100,
        215,
        125,
        'var(--accent-h2o)',
        isBlowdown ? 'VENT' : undefined,
      )}

      {renderUnit(
        'rectification-tanks',
        'L-600',
        copy.modules['rectification-tanks'].shortName,
        isDouble ? '-195,8 / -183,0 °C · Doppelsäule' : '-194,3 °C · Abscheider & Tank',
        920,
        330,
        220,
        180,
        'var(--accent-h2o)',
      )}
    </svg>
  );
}
