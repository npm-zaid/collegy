export function getBackendCandidates() {
  const envUrl = (process.env.BACKEND_API_URL || "").trim().replace(/\/+$/, "");
  const list = [
    envUrl,
    "https://finale-beacon-backend.vercel.app",
  ].filter(Boolean);
  return [...new Set(list)];
}

export async function proxyBackend(path, options = {}) {
  const candidates = getBackendCandidates();
  let lastError = null;

  for (const base of candidates) {
    const isLocal = base.includes("localhost") || base.includes("127.0.0.1");
    try {
      const res = await fetch(`${base}${path}`, {
        ...options,
        cache: "no-store",
        signal: AbortSignal.timeout(isLocal ? 3000 : 15000),
      });
      // Ignore macOS AirTunes / AirPlay Receiver if someone manually sets localhost:5000
      const serverHeader = (res.headers.get("server") || "").toLowerCase();
      if (serverHeader.includes("airtunes")) {
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("All backend endpoints unreachable");
}

export async function parseProxyJson(res) {
  const text = await res.text();
  if (!text) {
    return {
      success: res.ok,
      message: `Backend returned empty response (HTTP ${res.status})`,
    };
  }
  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      message: `Backend returned non-JSON response (HTTP ${res.status})`,
    };
  }
}
