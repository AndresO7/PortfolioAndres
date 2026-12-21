let supported: boolean | null = null;

/**
 * Whether this browser can draw the 3D scenes. Search crawlers, locked-down
 * machines and some remote desktops can't; they get still images instead.
 */
export function hasWebGL() {
  if (supported === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      supported = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}
