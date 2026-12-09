export type Vec3Tuple = readonly [number, number, number];

export interface CameraGoal {
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface OrbitLimitsConfig {
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
}

export interface CameraFlyBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  minTargetY: number;
  baseSpeed: number;
  boostMultiplier: number;
  verticalSpeed: number;
  dampingRate: number;
}

export const DEFAULT_CAMERA_FLY_BOUNDS: CameraFlyBounds = {
  minX: -18,
  maxX: 18,
  minY: 0.75,
  maxY: 16,
  minZ: -16,
  maxZ: 18,
  minTargetY: 0.1,
  baseSpeed: 7.5,
  boostMultiplier: 2.1,
  verticalSpeed: 5.5,
  dampingRate: 9.0,
};

export interface HudPosition {
  x: number;
  y: number;
}

export interface HudBounds {
  containerWidth: number;
  containerHeight: number;
  panelWidth: number;
  panelHeight: number;
  padding?: number;
}

export const DEFAULT_HUD_POSITION: HudPosition = { x: 10, y: 10 };

export function clampHudPosition(pos: HudPosition, bounds: HudBounds): HudPosition {
  const pad = bounds.padding ?? 8;
  const safeX = Number.isFinite(pos.x) ? pos.x : DEFAULT_HUD_POSITION.x;
  const safeY = Number.isFinite(pos.y) ? pos.y : DEFAULT_HUD_POSITION.y;

  if (bounds.containerWidth <= 0 || bounds.containerHeight <= 0) {
    return {
      x: Math.max(pad, Math.round(safeX)),
      y: Math.max(pad, Math.round(safeY)),
    };
  }

  const maxX = Math.max(pad, bounds.containerWidth - Math.max(0, bounds.panelWidth) - pad);
  const maxY = Math.max(pad, bounds.containerHeight - Math.max(0, bounds.panelHeight) - pad);

  return {
    x: Math.min(maxX, Math.max(pad, Math.round(safeX))),
    y: Math.min(maxY, Math.max(pad, Math.round(safeY))),
  };
}

export type FlightKeyId =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'PageUp'
  | 'PageDown'
  | 'KeyE'
  | 'KeyQ';

export function normalizeFlightKey(key: string, code?: string): FlightKeyId | null {
  if (
    key === 'ArrowUp' ||
    key === 'ArrowDown' ||
    key === 'ArrowLeft' ||
    key === 'ArrowRight' ||
    key === 'PageUp' ||
    key === 'PageDown'
  ) {
    return key;
  }
  if (code === 'KeyE' || key === 'e' || key === 'E') {
    return 'KeyE';
  }
  if (code === 'KeyQ' || key === 'q' || key === 'Q') {
    return 'KeyQ';
  }
  return null;
}

export function shouldIgnoreFlightKeyEvent(target: EventTarget | null): boolean {
  if (!target || typeof (target as { tagName?: unknown }).tagName !== 'string') {
    return false;
  }
  const el = target as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
    return true;
  }
  if (typeof el.closest === 'function') {
    if (
      el.closest(
        '[data-hud-drag-handle="true"], [data-testid="plant3d-hud-drag-handle"], [role="tablist"], [role="radiogroup"], [role="slider"]',
      )
    ) {
      return true;
    }
  }
  return false;
}

export function computeClampedFlightStep(
  cameraPos: Vec3Tuple,
  targetPos: Vec3Tuple,
  rawDelta: Vec3Tuple,
  bounds: CameraFlyBounds = DEFAULT_CAMERA_FLY_BOUNDS,
): { camera: Vec3Tuple; target: Vec3Tuple; appliedDelta: Vec3Tuple } {
  const minDx = Math.max(bounds.minX - cameraPos[0], bounds.minX - targetPos[0]);
  const maxDx = Math.min(bounds.maxX - cameraPos[0], bounds.maxX - targetPos[0]);

  const minDy = Math.max(bounds.minY - cameraPos[1], bounds.minTargetY - targetPos[1]);
  const maxDy = bounds.maxY - cameraPos[1];

  const minDz = Math.max(bounds.minZ - cameraPos[2], bounds.minZ - targetPos[2]);
  const maxDz = Math.min(bounds.maxZ - cameraPos[2], bounds.maxZ - targetPos[2]);

  const clampAxis = (val: number, lo: number, hi: number): number => {
    if (lo > hi) return 0;
    return Math.min(hi, Math.max(lo, val));
  };

  const dx = clampAxis(rawDelta[0], minDx, maxDx);
  const dy = clampAxis(rawDelta[1], minDy, maxDy);
  const dz = clampAxis(rawDelta[2], minDz, maxDz);

  return {
    camera: [cameraPos[0] + dx, cameraPos[1] + dy, cameraPos[2] + dz],
    target: [targetPos[0] + dx, targetPos[1] + dy, targetPos[2] + dz],
    appliedDelta: [dx, dy, dz],
  };
}

export type GraphicsQuality = 'high' | 'eco';

export interface GraphicsQualityPreset {
  dpr: [number, number];
  particleDensityScale: number;
  enableShadows: boolean;
  enableSecondaryLights: boolean;
}

export const GRAPHICS_QUALITY_PRESETS: Record<GraphicsQuality, GraphicsQualityPreset> = {
  high: {
    dpr: [1, 2],
    particleDensityScale: 1,
    enableShadows: true,
    enableSecondaryLights: true,
  },
  eco: {
    dpr: [1, 1],
    particleDensityScale: 0.45,
    enableShadows: false,
    enableSecondaryLights: false,
  },
};
