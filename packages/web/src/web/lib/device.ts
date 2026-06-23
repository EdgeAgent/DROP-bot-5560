// Anonymous per-browser device identity for Autumn billing (no user accounts).
const KEY = "dropbot_device_id";

export function getDeviceId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = (crypto.randomUUID?.() ?? `dev_${Date.now()}_${Math.random().toString(36).slice(2)}`);
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

// Patch fetch once so EVERY request to our API carries the device id header.
// Autumn's client uses fetch internally and exposes no header hook, so we wrap it.
let patched = false;
export function installDeviceHeader() {
  if (patched) return;
  patched = true;
  const orig = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      const isApi = url.startsWith("/api/") || url.includes("/api/");
      if (isApi) {
        const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
        headers.set("x-device-id", getDeviceId());
        return orig(input, { ...init, headers });
      }
    } catch {}
    return orig(input, init);
  };
}
