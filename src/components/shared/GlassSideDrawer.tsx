import { PanelRightClose, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';

export interface GlassSideDrawerProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  title: string;
  ariaLabel: string;
  closeLabel: string;
  openLabel: string;
  className?: string;
  drawerTestId?: string;
  closeTestId?: string;
  reopenTestId?: string;
  children: ReactNode;
}

export function GlassSideDrawer({
  isOpen,
  onOpen,
  onClose,
  title,
  ariaLabel,
  closeLabel,
  openLabel,
  className = '',
  drawerTestId = 'plant3d-sim-controls',
  closeTestId = 'plant3d-fs-controls-close',
  reopenTestId = 'plant3d-fs-controls-reopen',
  children,
}: GlassSideDrawerProps) {
  if (!isOpen) {
    return (
      <button
        type="button"
        className="shared-glass-reopen plant3d-fs-controls-reopen"
        data-testid={reopenTestId}
        aria-label={openLabel}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onClick={onOpen}
      >
        <SlidersHorizontal size={14} aria-hidden="true" />
        <span>{openLabel}</span>
      </button>
    );
  }

  return (
    <aside
      className={`shared-glass-drawer ${className}`.trim()}
      data-testid={drawerTestId}
      data-fullscreen-drawer="true"
      aria-label={ariaLabel}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div className="shared-glass-drawer__head plant3d-fs-drawer-head">
        <span className="shared-glass-drawer__title plant3d-fs-drawer-title">
          <SlidersHorizontal size={13} aria-hidden="true" />
          <span>{title}</span>
        </span>
        <button
          type="button"
          className="shared-hud-icon-btn plant3d-hud-icon-btn"
          data-testid={closeTestId}
          aria-label={closeLabel}
          title={closeLabel}
          onClick={onClose}
        >
          <PanelRightClose size={14} aria-hidden="true" />
        </button>
      </div>
      {children}
    </aside>
  );
}
