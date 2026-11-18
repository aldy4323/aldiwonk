import { supabase } from "./supabase";

export interface PageViewRecord {
  id: string;
  path: string;
  page_title: string;
  referrer: string;
  user_agent: string;
  device_type: "mobile" | "tablet" | "desktop";
  session_id: string;
  visitor_id: string;
  created_at: string;
  last_ping_at: string;
}

const LOCAL_STORAGE_VISITS_KEY = "aldiwonk_local_page_views_v1";
const VISITOR_ID_KEY = "aldiwonk_visitor_id";
const SESSION_ID_KEY = "aldiwonk_session_id";

// Get or generate persistent Visitor ID
export function getVisitorId(): string {
  if (typeof window === "undefined") return "server";
  let vid = localStorage.getItem(VISITOR_ID_KEY);
  if (!vid) {
    vid = "v_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
    localStorage.setItem(VISITOR_ID_KEY, vid);
  }
  return vid;
}

// Get or generate active Session ID
export function getSessionId(): string {
  if (typeof window === "undefined") return "server";
  let sid = sessionStorage.getItem(SESSION_ID_KEY);
  if (!sid) {
    sid = "s_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
    sessionStorage.setItem(SESSION_ID_KEY, sid);
  }
  return sid;
}

// Detect device type
export function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  const width = window.innerWidth;

  if (
    /(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua) ||
    (width >= 640 && width < 1024)
  ) {
    return "tablet";
  }
  if (
    /Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(
      ua,
    ) ||
    width < 640
  ) {
    return "mobile";
  }
  return "desktop";
}

// Local storage fallback helper
function saveLocalVisit(record: PageViewRecord) {
  if (typeof window === "undefined") return;
  try {
    const existingStr = localStorage.getItem(LOCAL_STORAGE_VISITS_KEY);
    let list: PageViewRecord[] = existingStr ? JSON.parse(existingStr) : [];
    list.unshift(record);
    if (list.length > 500) list = list.slice(0, 500);
    localStorage.setItem(LOCAL_STORAGE_VISITS_KEY, JSON.stringify(list));

    // Broadcast event to other open tabs locally
    window.dispatchEvent(new CustomEvent("aldiwonk_realtime_visit", { detail: record }));
  } catch (err) {
    console.warn("Failed to save local page view:", err);
  }
}

export function getLocalVisits(): PageViewRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const existingStr = localStorage.getItem(LOCAL_STORAGE_VISITS_KEY);
    return existingStr ? JSON.parse(existingStr) : [];
  } catch (err) {
    return [];
  }
}

// 1. Record Page View Event
export async function trackPageView(path: string, pageTitle?: string): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const visitor_id = getVisitorId();
  const session_id = getSessionId();
  const device_type = getDeviceType();
  const referrer = document.referrer || "Direct / Bookmark";
  const user_agent = navigator.userAgent || "";
  const title = pageTitle || document.title || path;
  const nowStr = new Date().toISOString();

  const tempId = "pv_" + Math.random().toString(36).substring(2, 9);
  const record: PageViewRecord = {
    id: tempId,
    path,
    page_title: title,
    referrer,
    user_agent,
    device_type,
    session_id,
    visitor_id,
    created_at: nowStr,
    last_ping_at: nowStr,
  };

  // Always save locally for fallback / instant response
  saveLocalVisit(record);

  // 1. Try first-party /api/track endpoint first (completely bypasses ad blockers & CORS)
  try {
    const res = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.id) {
        return json.id;
      }
    }
  } catch (_apiErr) {
    // Continue to direct Supabase fallback
  }

  if (!supabase) return tempId;

  try {
    const { data, error } = await supabase
      .from("page_views")
      .insert({
        path,
        page_title: title,
        referrer,
        user_agent,
        device_type,
        session_id,
        visitor_id,
        created_at: nowStr,
        last_ping_at: nowStr,
      })
      .select("id")
      .single();

    if (error) {
      console.warn(
        "[VisitorTracker] Supabase insert warning (falling back to local):",
        error.message,
      );
      return tempId;
    }

    return data?.id || tempId;
  } catch (err) {
    console.warn("[VisitorTracker] Track error:", err);
    return tempId;
  }
}

// 2. Ping Active Session Heartbeat (Call every 30s)
export async function pingActiveSession(pageViewId: string | null, path: string): Promise<void> {
  if (typeof window === "undefined") return;

  const session_id = getSessionId();
  const nowStr = new Date().toISOString();

  // Update local storage ping
  try {
    const list = getLocalVisits();
    const target = list.find((v) => v.id === pageViewId || v.session_id === session_id);
    if (target) {
      target.last_ping_at = nowStr;
      localStorage.setItem(LOCAL_STORAGE_VISITS_KEY, JSON.stringify(list));
    }
  } catch (_err) {
    // Ignore local ping error
  }

  // 1. Try first-party ping endpoint
  try {
    fetch("/api/track/ping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: pageViewId, session_id }),
      keepalive: true,
    }).catch(() => {});
  } catch (_e) {}

  if (!supabase) return;

  try {
    if (pageViewId && !pageViewId.startsWith("pv_")) {
      await supabase.from("page_views").update({ last_ping_at: nowStr }).eq("id", pageViewId);
    } else {
      // Ping latest row by session_id
      await supabase
        .from("page_views")
        .update({ last_ping_at: nowStr })
        .eq("session_id", session_id)
        .order("created_at", { ascending: false })
        .limit(1);
    }
  } catch (_err) {
    // Ignore ping error
  }
}

// Analytics Stats Interface
export interface AnalyticsStats {
  activeLiveCount: number;
  todayViewsCount: number;
  totalViewsCount: number;
  todayUniqueCount: number;
  totalUniqueCount: number;
  topPages: { path: string; views: number; percentage: number }[];
  deviceBreakdown: { type: string; count: number; percentage: number }[];
  recentVisits: PageViewRecord[];
  hourlyTrend: { hour: string; views: number }[];
}

// 3. Fetch Full Analytics Stats (Supabase + Local Fallback)
export async function fetchAnalyticsStats(): Promise<AnalyticsStats> {
  let visits: PageViewRecord[] = [];
  let exactTotalCount: number | null = null;
  let exactTodayCount: number | null = null;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTodayIso = new Date(startOfToday).toISOString();
  const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000).getTime();

  if (supabase) {
    try {
      const [allVisitsRes, todayCountRes] = await Promise.all([
        supabase
          .from("page_views")
          .select("*", { count: "exact" })
          .order("created_at", { ascending: false })
          .limit(1000),
        supabase
          .from("page_views")
          .select("*", { count: "exact", head: true })
          .gte("created_at", startOfTodayIso),
      ]);

      if (!allVisitsRes.error && allVisitsRes.data && allVisitsRes.data.length > 0) {
        visits = allVisitsRes.data as PageViewRecord[];
        if (typeof allVisitsRes.count === "number") {
          exactTotalCount = allVisitsRes.count;
        }
      } else {
        visits = getLocalVisits();
      }

      if (!todayCountRes.error && typeof todayCountRes.count === "number") {
        exactTodayCount = todayCountRes.count;
      }
    } catch (_err) {
      visits = getLocalVisits();
    }
  } else {
    visits = getLocalVisits();
  }

  // Active Live Visitors: Pinged within last 2 minutes
  const activeSessions = new Set<string>();
  visits.forEach((v) => {
    const pingTime = new Date(v.last_ping_at || v.created_at).getTime();
    if (pingTime >= twoMinutesAgo) {
      activeSessions.add(v.session_id);
    }
  });

  const totalViewsCount = exactTotalCount ?? visits.length;
  const todayVisits = visits.filter((v) => new Date(v.created_at).getTime() >= startOfToday);
  const todayViewsCount = exactTodayCount ?? todayVisits.length;

  // Unique Visitors
  const totalUniqueSet = new Set(visits.map((v) => v.visitor_id || v.session_id));
  const todayUniqueSet = new Set(todayVisits.map((v) => v.visitor_id || v.session_id));

  // Top Pages Breakdown
  const pathCounts: Record<string, number> = {};
  visits.forEach((v) => {
    const p = v.path || "/";
    pathCounts[p] = (pathCounts[p] || 0) + 1;
  });

  const topPages = Object.entries(pathCounts)
    .map(([path, views]) => ({
      path,
      views,
      percentage: Math.round((views / (totalViewsCount || 1)) * 100),
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  // Device Breakdown
  const deviceCounts: Record<"mobile" | "desktop" | "tablet", number> = {
    mobile: 0,
    desktop: 0,
    tablet: 0,
  };
  visits.forEach((v) => {
    const d = (v.device_type || "desktop") as "mobile" | "desktop" | "tablet";
    if (deviceCounts[d] !== undefined) {
      deviceCounts[d] += 1;
    }
  });

  const deviceBreakdown = [
    {
      type: "Mobile",
      count: deviceCounts.mobile,
      percentage: Math.round((deviceCounts.mobile / (totalViewsCount || 1)) * 100),
    },
    {
      type: "Desktop",
      count: deviceCounts.desktop,
      percentage: Math.round((deviceCounts.desktop / (totalViewsCount || 1)) * 100),
    },
    {
      type: "Tablet",
      count: deviceCounts.tablet,
      percentage: Math.round((deviceCounts.tablet / (totalViewsCount || 1)) * 100),
    },
  ];

  // Hourly Trend for Today (00:00 to current hour)
  const hourlyCounts: Record<number, number> = {};
  const currentHour = now.getHours();
  for (let i = 0; i <= currentHour; i++) {
    hourlyCounts[i] = 0;
  }
  todayVisits.forEach((v) => {
    const h = new Date(v.created_at).getHours();
    if (hourlyCounts[h] !== undefined) {
      hourlyCounts[h]++;
    }
  });

  const hourlyTrend = Object.entries(hourlyCounts).map(([h, views]) => ({
    hour: `${String(h).padStart(2, "0")}:00`,
    views,
  }));

  return {
    activeLiveCount: activeSessions.size,
    todayViewsCount,
    totalViewsCount,
    todayUniqueCount: todayUniqueSet.size,
    totalUniqueCount: totalUniqueSet.size,
    topPages,
    deviceBreakdown,
    recentVisits: visits.slice(0, 20),
    hourlyTrend,
  };
}

// 4. Realtime Subscription Listener for Admin
export function subscribeToRealtimeVisits(onNewVisit: (visit: PageViewRecord) => void): () => void {
  let unsubscribeSupabase: (() => void) | null = null;

  const handleLocalEvent = (e: Event) => {
    const customEv = e as CustomEvent<PageViewRecord>;
    if (customEv.detail) {
      onNewVisit(customEv.detail);
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("aldiwonk_realtime_visit", handleLocalEvent);
  }

  const client = supabase;
  if (client) {
    const channel = client
      .channel("realtime_page_views_admin")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "page_views",
        },
        (payload) => {
          if (payload.new) {
            onNewVisit(payload.new as PageViewRecord);
          }
        },
      )
      .subscribe();

    unsubscribeSupabase = () => {
      client.removeChannel(channel);
    };
  }

  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("aldiwonk_realtime_visit", handleLocalEvent);
    }
    if (unsubscribeSupabase) {
      unsubscribeSupabase();
    }
  };
}
