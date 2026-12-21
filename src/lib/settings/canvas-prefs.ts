/** 画布偏好先落在本地，后面接真实画布时再换成服务端配置。 */
export const CANVAS_PREFS_KEY = "wf.settings.canvas";

export interface CanvasPrefs {
  showGrid: boolean;
  snapToGrid: boolean;
  showMinimap: boolean;
  defaultZoom: 50 | 75 | 100 | 125;
}

export const DEFAULT_CANVAS_PREFS: CanvasPrefs = {
  showGrid: true,
  snapToGrid: true,
  showMinimap: true,
  defaultZoom: 100,
};

export const NODE_PREFS_KEY = "wf.settings.nodes";

export interface NodePrefs {
  defaultTimeoutSec: 30 | 60 | 120;
  retryOnFailure: boolean;
  continueOnError: boolean;
}

export const DEFAULT_NODE_PREFS: NodePrefs = {
  defaultTimeoutSec: 60,
  retryOnFailure: true,
  continueOnError: false,
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readCanvasPrefs(): CanvasPrefs {
  return readJson(CANVAS_PREFS_KEY, DEFAULT_CANVAS_PREFS);
}

export function writeCanvasPrefs(prefs: CanvasPrefs) {
  writeJson(CANVAS_PREFS_KEY, prefs);
}

export function readNodePrefs(): NodePrefs {
  return readJson(NODE_PREFS_KEY, DEFAULT_NODE_PREFS);
}

export function writeNodePrefs(prefs: NodePrefs) {
  writeJson(NODE_PREFS_KEY, prefs);
}
