type PagesFunction<Bindings = Record<string, unknown>> = (context: { request: Request; env: Bindings }) => Response | Promise<Response>;

const MAX_MAP_KEYS = 500;

// Ephemeral in-memory storage for Cloudflare worker isolate telemetry
const activeSessions = new Map<string, { path: string; city: string; country: string; timestamp: number }>();
const livePathCounts = new Map<string, number>();
const liveLocationCounts = new Map<string, number>();
const recentEvents: any[] = [];

function incrementBoundedCounter(map: Map<string, number>, key: string) {
  if (!map.has(key) && map.size >= MAX_MAP_KEYS) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) {
      map.delete(oldestKey);
    }
  }
  map.set(key, (map.get(key) || 0) + 1);
}

const json = (body: unknown, status = 200) => Response.json(body, {
  status,
  headers: {
    "Access-Control-Allow-Origin": "https://www.careerwithmohit.online",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  }
});

export const onRequestOptions: PagesFunction = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "https://www.careerwithmohit.online",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    }
  });
};

export const onRequestGet: PagesFunction = async () => {
  const now = Date.now();
  const fiveMinsAgo = now - 5 * 60 * 1000;

  // Clean stale sessions older than 5 minutes
  for (const [id, session] of activeSessions.entries()) {
    if (session.timestamp < fiveMinsAgo) {
      activeSessions.delete(id);
    }
  }

  const activeNowCount = activeSessions.size;

  const topPaths = Array.from(livePathCounts.entries())
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const topLocations = Array.from(liveLocationCounts.entries())
    .map(([city, views]) => ({ city, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const abStats: Record<string, Record<string, { exposures: number; clicks: number }>> = {};
  for (const ev of recentEvents) {
    if (ev.experimentId && ev.variant) {
      const expId = String(ev.experimentId);
      const varId = String(ev.variant);
      if (!abStats[expId]) abStats[expId] = {};
      if (!abStats[expId][varId]) abStats[expId][varId] = { exposures: 0, clicks: 0 };

      if (ev.type === "ab_exposure" || ev.type === "pageview") {
        abStats[expId][varId].exposures += 1;
      }
      if (ev.type === "cta_click") {
        abStats[expId][varId].clicks += 1;
      }
    }
  }

  return json({
    success: true,
    gaId: "G-448JRKP87B",
    gaAdsId: "AW-18483191132",
    activeNow: activeNowCount,
    topLivePaths: topPaths,
    topLiveLocations: topLocations,
    abStats,
    recentEvents: recentEvents.slice(0, 40),
    timestamp: new Date().toISOString()
  });
};

export const onRequestPost: PagesFunction = async ({ request }) => {
  try {
    const payload = await request.json() as Record<string, unknown>;
    const now = Date.now();

    const country = request.headers.get("cf-ipcountry") || "IN";
    let city = "Delhi NCR";
    try {
      city = decodeURIComponent(request.headers.get("cf-ipcity") || "Delhi NCR").slice(0, 60);
    } catch {
      city = "Delhi NCR";
    }
    const region = (request.headers.get("cf-region") || "Delhi").slice(0, 60);
    const userAgent = request.headers.get("user-agent") || "";
    const referer = (request.headers.get("referer") || "").slice(0, 200);

    const sessionId = String(payload.sessionId || request.headers.get("cf-connecting-ip") || crypto.randomUUID()).slice(0, 80);
    const path = String(payload.path || "/").slice(0, 200);
    const allowedTypes = new Set(["pageview", "cta_click", "ab_exposure"]);
    const rawType = typeof payload.type === "string" ? payload.type : "pageview";
    const eventType = allowedTypes.has(rawType) ? rawType : "pageview";

    if (!activeSessions.has(sessionId) && activeSessions.size >= MAX_MAP_KEYS) {
      const oldestId = activeSessions.keys().next().value;
      if (oldestId !== undefined) activeSessions.delete(oldestId);
    }
    activeSessions.set(sessionId, {
      path,
      city,
      country,
      timestamp: now
    });

    incrementBoundedCounter(livePathCounts, path);
    incrementBoundedCounter(liveLocationCounts, city);

    const event = {
      id: crypto.randomUUID(),
      type: eventType,
      path,
      blogSlug: typeof payload.blogSlug === "string" ? payload.blogSlug.slice(0, 140) : null,
      experimentId: typeof payload.experimentId === "string" ? payload.experimentId.slice(0, 80) : null,
      variant: typeof payload.variant === "string" ? payload.variant.slice(0, 40) : null,
      title: typeof payload.title === "string" ? payload.title.slice(0, 160) : "",
      clickElement: typeof payload.clickElement === "string" ? payload.clickElement.slice(0, 100) : null,
      country,
      city,
      region,
      referrer: referer,
      isMobile: /mobile|android|iphone/i.test(userAgent),
      timestamp: new Date().toISOString()
    };

    recentEvents.unshift(event);
    if (recentEvents.length > 300) recentEvents.pop();

    return json({
      success: true,
      eventReceived: event.type,
      activeNow: activeSessions.size
    });
  } catch (err: any) {
    return json({ success: false, error: err?.message || "Invalid tracking payload" }, 400);
  }
};
