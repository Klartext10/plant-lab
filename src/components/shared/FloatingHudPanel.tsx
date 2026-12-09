import { Activity, GripHorizontal, Maximize2, Minimize2, X } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  DEFAULT_HUD_POSITION,
  clampHudPosition,
  type HudPosition,
} from './viewportMath';

export interface FloatingHudPanelLabels {
  dragHandleLabel: string;
  minimizeLabel: string;
  expandLabel: string;
  closeLabel: string;
  reopenLabel: string;
}

export interface FloatingHudPanelTestIds {
  panel?: string;
  dragHandle?: string;
  minimize?: string;
  close?: string;
  reopen?: string;
}

export interface FloatingHudPanelProps {
  containerRef: RefObject<HTMLDivElement | null>;
  title: string;
  statusDotClassName?: string;
  minimizedSummary: ReactNode;
  reopenContent: ReactNode;
  labels: FloatingHudPanelLabels;
  isAlert?: boolean;
  className?: string;
  testIds?: FloatingHudPanelTestIds;
  children: ReactNode;
}

export function FloatingHudPanel({
  containerRef,
  title,
  statusDotClassName = '',
  minimizedSummary,
  reopenContent,
  labels,
  isAlert = false,
  className = '',
  testIds,
  children,
}: FloatingHudPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<HudPosition>(DEFAULT_HUD_POSITION);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const clampCurrentPosition = useCallback(
    (candidate: HudPosition): HudPosition => {
      const containerRect = containerRef.current?.getBoundingClientRect();
      const panelRect = panelRef.current?.getBoundingClientRect();
      return clampHudPosition(candidate, {
        containerWidth: containerRect?.width ?? 0,
        containerHeight: containerRect?.height ?? 0,
        panelWidth: panelRect?.width ?? 0,
        panelHeight: panelRect?.height ?? 0,
        padding: 8,
      });
    },
    [containerRef],
  );

  const reclampWithinBounds = useCallback(() => {
    setPosition((prev) => {
      const next = clampCurrentPosition(prev);
      if (next.x === prev.x && next.y === prev.y) return prev;
      return next;
    });
  }, [clampCurrentPosition]);

  useEffect(() => {
    if (!isOpen) return;
    const rafId =
      typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame(() => reclampWithinBounds())
        : null;

    const handleResize = () => reclampWithinBounds();
    window.addEventListener('resize', handleResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => reclampWithinBounds());
      if (containerRef.current) observer.observe(containerRef.current);
      if (panelRef.current) observer.observe(panelRef.current);
    }

    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [isOpen, isMinimized, containerRef, reclampWithinBounds]);

  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMove = (ev: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag || !drag.active || ev.pointerId !== drag.pointerId) return;
      const dx = ev.clientX - drag.startX;
      const dy = ev.clientY - drag.startY;
      setPosition(clampCurrentPosition({ x: drag.originX + dx, y: drag.originY + dy }));
    };

    const handleGlobalEnd = (ev: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag || ev.pointerId !== drag.pointerId) return;
      dragStateRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handleGlobalMove, true);
    window.addEventListener('pointerup', handleGlobalEnd, true);
    window.addEventListener('pointercancel', handleGlobalEnd, true);
    return () => {
      window.removeEventListener('pointermove', handleGlobalMove, true);
      window.removeEventListener('pointerup', handleGlobalEnd, true);
      window.removeEventListener('pointercancel', handleGlobalEnd, true);
    };
  }, [isDragging, clampCurrentPosition]);

  const handleDragPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic pointer ids in non-browser tests
    }
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: position.x,
      originY: position.y,
    };
    setIsDragging(true);
  };

  const handleDragPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active || e.pointerId !== drag.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setPosition(clampCurrentPosition({ x: drag.originX + dx, y: drag.originY + dy }));
  };

  const handleDragPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    e.stopPropagation();
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      }
    } catch {
      // Ignore synthetic pointer ids
    }
    dragStateRef.current = null;
    setIsDragging(false);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className={`shared-hud-reopen plant3d-hud-reopen ${isAlert ? 'shared-hud-reopen--alert' : ''}`}
        data-testid={testIds?.reopen ?? 'plant3d-hud-reopen'}
        aria-label={labels.reopenLabel}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onClick={() => setIsOpen(true)}
      >
        <span
          className={`shared-hud-status-dot plant3d-hud-status-dot ${statusDotClassName}`.trim()}
          aria-hidden="true"
        />
        <Activity size={13} aria-hidden="true" />
        {reopenContent}
      </button>
    );
  }

  return (
    <div
      ref={panelRef}
      className={`shared-floating-hud ${className} ${isMinimized ? 'shared-floating-hud--minimized plant3d-regime-hud--minimized' : ''} ${isAlert ? 'shared-floating-hud--alert' : ''}`.trim()}
      data-testid={testIds?.panel ?? 'plant3d-regime-hud'}
      data-minimized={isMinimized ? 'true' : 'false'}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div className="shared-hud-header plant3d-hud-header">
        <div
          className={`shared-hud-drag-handle plant3d-hud-drag-handle ${isDragging ? 'is-dragging' : ''}`}
          data-testid={testIds?.dragHandle ?? 'plant3d-hud-drag-handle'}
          data-hud-drag-handle="true"
          role="button"
          tabIndex={0}
          aria-label={labels.dragHandleLabel}
          onPointerDown={handleDragPointerDown}
          onPointerMove={handleDragPointerMove}
          onPointerUp={handleDragPointerEnd}
          onPointerCancel={handleDragPointerEnd}
          onKeyDown={(e) => {
            const step = 16;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x + step, y: prev.y }));
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x - step, y: prev.y }));
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x, y: prev.y + step }));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setPosition((prev) => clampCurrentPosition({ x: prev.x, y: prev.y - step }));
            }
          }}
        >
          <GripHorizontal size={14} className="shared-hud-grip-icon plant3d-hud-grip-icon" aria-hidden="true" />
          <span
            className={`shared-hud-status-dot plant3d-hud-status-dot ${statusDotClassName}`.trim()}
            aria-hidden="true"
          />
          {isMinimized ? (
            <span className="shared-hud-mini-summary plant3d-hud-mini-summary mono tabular-nums">
              {minimizedSummary}
            </span>
          ) : (
            <span className="shared-hud-title plant3d-hud-title">{title}</span>
          )}
        </div>

        <div className="shared-hud-actions plant3d-hud-actions">
          <button
            type="button"
            className="shared-hud-icon-btn plant3d-hud-icon-btn"
            data-testid={testIds?.minimize ?? 'plant3d-hud-minimize'}
            aria-expanded={!isMinimized}
            aria-label={isMinimized ? labels.expandLabel : labels.minimizeLabel}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setIsMinimized((prev) => !prev)}
          >
            {isMinimized ? (
              <Maximize2 size={13} aria-hidden="true" />
            ) : (
              <Minimize2 size={13} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="shared-hud-icon-btn plant3d-hud-icon-btn"
            data-testid={testIds?.close ?? 'plant3d-hud-close'}
            aria-label={labels.closeLabel}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setIsOpen(false)}
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {!isMinimized && children}
    </div>
  );
}
