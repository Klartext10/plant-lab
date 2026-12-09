import { FreeFlyCameraRig } from '../shared/FreeFlyCameraRig';
import type { CameraGoal } from '../shared/viewportMath';
import {
  CAMERA_FLY_BOUNDS,
  CAMERA_PRESETS,
  ORBIT_LIMITS,
  type CameraPresetId,
} from './plant3dLayout';

export interface Plant3DCameraRigProps {
  presetId: CameraPresetId;
  presetTrigger: number;
  goal?: CameraGoal;
  onManualOverride?: () => void;
}

export function Plant3DCameraRig({
  presetId,
  presetTrigger,
  goal,
  onManualOverride,
}: Plant3DCameraRigProps) {
  return (
    <FreeFlyCameraRig
      goal={goal ?? CAMERA_PRESETS[presetId]}
      goalTrigger={presetTrigger}
      orbitLimits={ORBIT_LIMITS}
      flyBounds={CAMERA_FLY_BOUNDS}
      onManualOverride={onManualOverride}
    />
  );
}


