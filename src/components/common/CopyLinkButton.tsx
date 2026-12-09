import { Check, Link2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '../../state/clipboard';
import { useSimulation } from '../../state/SimulationContext';
import { buildShareableBoschUrl, type BoschUrlStateSnapshot } from '../../state/urlConfig';
import { useWorkbench } from '../../state/WorkbenchContext';

export interface CopyLinkButtonProps {
  testId: string;
  className?: string;
  buildUrl?: () => string;
  ariaLabel?: string;
}

export function CopyLinkButton({ testId, className, buildUrl, ariaLabel }: CopyLinkButtonProps) {
  const { t } = useWorkbench();
  const { inputs, reactorTempC, operatingScenario, isEmergencyShutdown, isFlowRunning } =
    useSimulation();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    let url: string;
    if (buildUrl) {
      url = buildUrl();
    } else {
      const snapshot: BoschUrlStateSnapshot = {
        inputs,
        reactorTempC,
        operatingScenario,
        isEmergencyShutdown,
        isFlowRunning,
      };

      url =
        typeof window !== 'undefined'
          ? buildShareableBoschUrl(
              window.location.pathname,
              snapshot,
              window.location.search,
              window.location.origin,
            )
          : buildShareableBoschUrl('/bosch', snapshot);
    }

    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 2000);
    }
  }, [buildUrl, inputs, isEmergencyShutdown, isFlowRunning, operatingScenario, reactorTempC]);

  return (
    <button
      type="button"
      className={className ? `btn ${className}` : 'btn'}
      data-testid={testId}
      data-copied={copied ? 'true' : 'false'}
      aria-label={ariaLabel ?? t.shell.header.copyLinkAriaLabel}
      onClick={handleCopy}
    >
      {copied ? (
        <Check size={15} aria-hidden="true" />
      ) : (
        <Link2 size={15} aria-hidden="true" />
      )}
      <span>{copied ? t.shell.header.linkCopiedLabel : t.shell.header.copyLinkLabel}</span>
    </button>
  );
}
