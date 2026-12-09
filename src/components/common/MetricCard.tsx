import { ChemText } from './ChemText';

export type MetricTone = 'neutral' | 'positive' | 'warning' | 'danger';

export interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  subtext?: string;
  badge?: string;
  tone?: MetricTone;
  compact?: boolean;
  testId?: string;
  className?: string;
}

export function MetricCard({
  label,
  value,
  unit,
  subtext,
  badge,
  tone = 'neutral',
  compact = false,
  testId,
  className,
}: MetricCardProps) {
  return (
    <div
      className={`metric-card ${compact ? 'metric-card--compact' : ''} ${className ?? ''}`.trim()}
      data-tone={tone}
      data-testid={testId}
    >
      <div className="metric-card__header">
        <span className="metric-card__label">
          <ChemText text={label} />
        </span>
        {badge && (
          <>
            {' '}
            <span className="metric-card__badge">{badge}</span>
          </>
        )}
      </div>{' '}
      <div className="metric-card__value-row">
        <span className="metric-card__value mono tabular-nums">{value}</span>
        {unit && (
          <>
            {' '}
            <span className="metric-card__unit">
              <ChemText text={unit} />
            </span>
          </>
        )}
      </div>
      {subtext && (
        <>
          {' '}
          <div className="metric-card__subtext">
            <ChemText text={subtext} />
          </div>
        </>
      )}
    </div>
  );
}
