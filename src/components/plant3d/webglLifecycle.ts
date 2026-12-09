export type WebGLContextKind = 'webgl2' | 'webgl';

export interface WebGLSupportResult {
  supported: boolean;
  contextType: WebGLContextKind | null;
  reason?: string;
}

export interface DisposableLike {
  dispose: () => void;
}

export type CleanupCallback = () => void;

export interface Plant3DDisposableRegistry {
  trackRaf: (rafId: number) => number;
  trackDisposable: <T extends DisposableLike>(resource: T) => T;
  trackCleanup: (cleanup: CleanupCallback) => CleanupCallback;
  disposeAll: () => void;
}

export function detectWebGLSupport(): WebGLSupportResult {
  if (typeof document === 'undefined') {
    return {
      supported: false,
      contextType: null,
      reason: 'DOM document is unavailable.',
    };
  }

  try {
    const canvas = document.createElement('canvas');
    if (typeof canvas.getContext !== 'function') {
      return {
        supported: false,
        contextType: null,
        reason: 'Canvas 2D/WebGL context factory is unavailable.',
      };
    }

    const webgl2 = canvas.getContext('webgl2');
    if (webgl2) {
      return {
        supported: true,
        contextType: 'webgl2',
      };
    }

    const webgl1 = canvas.getContext('webgl');
    if (webgl1) {
      return {
        supported: true,
        contextType: 'webgl',
      };
    }

    return {
      supported: false,
      contextType: null,
      reason: 'Neither WebGL2 nor WebGL1 context could be initialized.',
    };
  } catch (err) {
    return {
      supported: false,
      contextType: null,
      reason: err instanceof Error ? err.message : 'WebGL capability check threw an error.',
    };
  }
}

export function createPlant3DDisposableRegistry(): Plant3DDisposableRegistry {
  const rafIds = new Set<number>();
  const disposables = new Set<DisposableLike>();
  const cleanups = new Set<CleanupCallback>();

  const cancelRaf = (id: number): void => {
    if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(id);
      return;
    }
    if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(id);
    }
  };

  return {
    trackRaf(rafId: number): number {
      rafIds.add(rafId);
      return rafId;
    },

    trackDisposable<T extends DisposableLike>(resource: T): T {
      disposables.add(resource);
      return resource;
    },

    trackCleanup(cleanup: CleanupCallback): CleanupCallback {
      cleanups.add(cleanup);
      return cleanup;
    },

    disposeAll(): void {
      const pendingRafs = Array.from(rafIds);
      rafIds.clear();
      for (const id of pendingRafs) {
        cancelRaf(id);
      }

      const pendingDisposables = Array.from(disposables);
      disposables.clear();
      for (const resource of pendingDisposables) {
        resource.dispose();
      }

      const pendingCleanups = Array.from(cleanups);
      cleanups.clear();
      for (const cleanup of pendingCleanups) {
        cleanup();
      }
    },
  };
}
