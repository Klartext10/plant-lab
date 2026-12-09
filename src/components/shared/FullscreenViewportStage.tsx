import { Maximize2, Minimize2 } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

type FullscreenHostElement = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

export interface FullscreenViewportContext {
  isFullscreen: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  toggleFullscreen: () => void;
}

export interface FullscreenViewportStageProps {
  children: (ctx: FullscreenViewportContext) => ReactNode;
  onFullscreenChange?: (active: boolean) => void;
  enterLabel: string;
  exitLabel: string;
  className?: string;
  fullscreenClassName?: string;
  stageTestId?: string;
  toggleTestId?: string;
}

export function FullscreenViewportStage({
  children,
  onFullscreenChange,
  enterLabel,
  exitLabel,
  className = '',
  fullscreenClassName = '',
  stageTestId = 'plant3d-canvas-wrap',
  toggleTestId = 'plant3d-fullscreen-toggle',
}: FullscreenViewportStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const onFullscreenChangeRef = useRef(onFullscreenChange);
  useEffect(() => {
    onFullscreenChangeRef.current = onFullscreenChange;
  }, [onFullscreenChange]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleFullscreenChange = () => {
      const doc = document as FullscreenDocument;
      const fsElement = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      const active = containerRef.current !== null && fsElement === containerRef.current;
      setIsFullscreen(active);
      onFullscreenChangeRef.current?.(active);

      if (active) {
        containerRef.current?.focus({ preventScroll: true });
      }

      if (typeof window !== 'undefined') {
        if (typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(() => {
            window.dispatchEvent(new Event('resize'));
          });
        }
        if (resizeTimeout !== null) {
          clearTimeout(resizeTimeout);
        }
        resizeTimeout = setTimeout(() => {
          window.dispatchEvent(new Event('resize'));
        }, 120);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      if (resizeTimeout !== null) {
        clearTimeout(resizeTimeout);
      }
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    const doc = document as FullscreenDocument;
    const host = containerRef.current as FullscreenHostElement | null;
    if (!host) return;

    const fsElement = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
    try {
      if (fsElement) {
        if (typeof doc.exitFullscreen === 'function') {
          void Promise.resolve(doc.exitFullscreen()).catch(() => {});
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          void Promise.resolve(doc.webkitExitFullscreen()).catch(() => {});
        }
        return;
      }
      if (typeof host.requestFullscreen === 'function') {
        void Promise.resolve(host.requestFullscreen()).catch(() => {});
      } else if (typeof host.webkitRequestFullscreen === 'function') {
        void Promise.resolve(host.webkitRequestFullscreen()).catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial errors
    }
  }, []);

  const stageClasses = [
    'shared-viewport-stage',
    className,
    isFullscreen ? 'shared-viewport-stage--fullscreen' : '',
    isFullscreen && fullscreenClassName ? fullscreenClassName : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={containerRef} tabIndex={-1} className={stageClasses} data-testid={stageTestId}>
      {children({ isFullscreen, containerRef, toggleFullscreen })}

      <button
        type="button"
        className="shared-fullscreen-btn plant3d-fullscreen-btn"
        data-testid={toggleTestId}
        aria-pressed={isFullscreen}
        aria-label={isFullscreen ? exitLabel : enterLabel}
        title={isFullscreen ? exitLabel : enterLabel}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onClick={toggleFullscreen}
      >
        {isFullscreen ? (
          <Minimize2 size={15} aria-hidden="true" />
        ) : (
          <Maximize2 size={15} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
