import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Users,
  Eye,
  Smartphone,
  Monitor,
  Tablet,
  RefreshCw,
  Zap,
  Globe,
  Database,
  Copy,
  Check,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";
import {
  fetchAnalyticsStats,
  subscribeToRealtimeVisits,
  type AnalyticsStats,
  type PageViewRecord,
} from "@/lib/visitor-tracker";
import { isSupabaseConfigured } from "@/lib/supabase";
import { toast } from "sonner";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const SUPABASE_ANALYTICS_SQL = `-- SQL setup for Realtime Page Visit Analytics in Supabase
CREATE TABLE IF NOT EXISTS public.page_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path TEXT NOT NULL,
    page_title TEXT,
    referrer TEXT,
    user_agent TEXT,
    device_type TEXT DEFAULT 'desktop',
    session_id TEXT NOT NULL,
    visitor_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_ping_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON public.page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_path ON public.page_views(path);
CREATE INDEX IF NOT EXISTS idx_page_views_session ON public.page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_last_ping ON public.page_views(last_ping_at DESC);

-- Enable RLS
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Security Policies
DROP POLICY IF EXISTS "Allow public insert page_views" ON public.page_views;
CREATE POLICY "Allow public insert page_views" 
ON public.page_views FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update page_views ping" ON public.page_views;
CREATE POLICY "Allow public update page_views ping" 
ON public.page_views FOR UPDATE 
TO anon, authenticated 
USING (true) 
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public select page_views" ON public.page_views;
CREATE POLICY "Allow public select page_views" 
ON public.page_views FOR SELECT 
TO anon, authenticated 
USING (true);

-- Enable Supabase Realtime Publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.page_views;`;

export function RealtimeAnalytics() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [liveEvents, setLiveEvents] = useState<PageViewRecord[]>([]);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAnalyticsStats();
      setStats(data);
      setLiveEvents(data.recentVisits);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat analitik kunjungan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Auto-refresh stats every 10 seconds
    const interval = setInterval(async () => {
      const updated = await fetchAnalyticsStats();
      setStats(updated);
    }, 10000);

    // Subscribe to Realtime Visitor CDC Events
    const unsubscribeRealtime = subscribeToRealtimeVisits((newVisit) => {
      setLastEventId(newVisit.id);
      setLiveEvents((prev) => [newVisit, ...prev.slice(0, 25)]);

      // Update stats immediately
      fetchAnalyticsStats().then((data) => setStats(data));

      toast.info(`⚡ Pengunjung baru di ${newVisit.path}`, {
        description: `Perangkat: ${newVisit.device_type.toUpperCase()} · ${new Date().toLocaleTimeString("id-ID")}`,
        duration: 3000,
      });
    });

    return () => {
      clearInterval(interval);
      unsubscribeRealtime();
    };
  }, []);

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_ANALYTICS_SQL);
    setCopiedSql(true);
    toast.success("SQL Schema Supabase berhasil disalin!");
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const getDeviceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "mobile":
        return <Smartphone className="size-3.5 text-blue-400" />;
      case "tablet":
        return <Tablet className="size-3.5 text-purple-400" />;
      default:
        return <Monitor className="size-3.5 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <Activity className="size-5 text-emerald-400" />
              Realtime Visitor Analytics
            </h2>
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-400 border-emerald-500/40 font-mono text-[11px] animate-pulse flex items-center gap-1.5 px-2.5 py-0.5"
            >
              <span className="size-2 rounded-full bg-emerald-400 inline-block animate-ping" />
              REALTIME LIVE ACTIVE
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Pantau arus pengunjung, halaman populer, dan pengguna aktif secara instan & transparan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSql(!showSql)}
            className="text-xs border-gold/40 text-gold hover:bg-gold/10"
          >
            <Database className="size-3.5 mr-1.5" />
            {showSql ? "Sembunyikan SQL" : "Kode SQL Supabase"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="text-xs"
          >
            <RefreshCw className={`size-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* SQL Setup Banner (Collapsible) */}
      {showSql && (
        <Card className="border-gold/40 bg-gold/5 shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="size-4 text-gold" />
                <CardTitle className="text-sm font-semibold text-foreground">
                  SQL Setup Realtime Analytics di Supabase
                </CardTitle>
              </div>
              <Button
                size="sm"
                onClick={handleCopySql}
                className="bg-gold text-navy hover:bg-gold-soft font-semibold text-xs h-8"
              >
                {copiedSql ? (
                  <Check className="size-3.5 mr-1" />
                ) : (
                  <Copy className="size-3.5 mr-1" />
                )}
                {copiedSql ? "Tersalin!" : "Salin SQL"}
              </Button>
            </div>
            <CardDescription className="text-xs text-muted-foreground">
              Jalankan query SQL berikut di SQL Editor Dashboard Supabase Anda jika tabel{" "}
              <code className="font-mono text-gold">page_views</code> belum dibuat.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="p-3 bg-secondary/80 text-foreground font-mono text-[11px] rounded border border-border overflow-x-auto max-h-56 leading-relaxed">
              {SUPABASE_ANALYTICS_SQL}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1: Live Active Users */}
        <Card className="border-emerald-500/40 bg-emerald-500/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-20 text-emerald-400">
            <Zap className="size-16 -mr-4 -mt-4" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium text-emerald-400 flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-400 inline-block animate-ping" />
              Aktif Sekarang (Live)
            </CardDescription>
            <CardTitle className="text-3xl font-bold font-mono text-emerald-400">
              {stats?.activeLiveCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            Pengunjung aktif dalam 2 menit terakhir
          </CardContent>
        </Card>

        {/* Metric 2: Today Views */}
        <Card className="border-border bg-card/60">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Eye className="size-3.5 text-blue-400" />
              Kunjungan Hari Ini
            </CardDescription>
            <CardTitle className="text-3xl font-bold font-mono text-foreground">
              {stats?.todayViewsCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            {stats?.todayUniqueCount ?? 0} Pengunjung Unik (Unique IP/Visitor)
          </CardContent>
        </Card>

        {/* Metric 3: Total Views */}
        <Card className="border-border bg-card/60">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Globe className="size-3.5 text-gold" />
              Total Kunjungan (All-Time)
            </CardDescription>
            <CardTitle className="text-3xl font-bold font-mono text-foreground">
              {stats?.totalViewsCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground">
            {stats?.totalUniqueCount ?? 0} Total Pengunjung Unik
          </CardContent>
        </Card>

        {/* Metric 4: Supabase Connection Status */}
        <Card className="border-border bg-card/60">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Database className="size-3.5 text-purple-400" />
              Status Realtime Engine
            </CardDescription>
            <div className="pt-1">
              <Badge
                variant={isSupabaseConfigured ? "default" : "secondary"}
                className={
                  isSupabaseConfigured
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                }
              >
                {isSupabaseConfigured ? "✓ Supabase Realtime CDC Active" : "Local Storage Mode"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="text-[11px] text-muted-foreground pt-1">
            {isSupabaseConfigured
              ? "Terkoneksi langsung ke Supabase DB"
              : "Siap sinkronisasi ke Supabase saat terhubung"}
          </CardContent>
        </Card>
      </div>

      {/* Hourly Trend Chart */}
      {stats?.hourlyTrend && stats.hourlyTrend.length > 0 && (
        <Card className="border-border bg-card/60">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <TrendingUp className="size-4 text-gold" />
                  Grafik Kunjungan Jam per Jam (Hari Ini)
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  Distribusi traffic sepanjang hari ini
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.hourlyTrend}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d4af37" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#d4af37" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="hour"
                    stroke="#888888"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "rgba(212,175,55,0.3)",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="views"
                    name="Kunjungan"
                    stroke="#d4af37"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorViews)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grid: Top Pages & Live Stream Stream */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Pages Breakdown */}
        <Card className="border-border bg-card/60">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Globe className="size-4 text-blue-400" />
              Halaman Paling Sering Dikunjungi (Top Pages)
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Peringkat route / landing page berdasarkan jumlah visit
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats?.topPages && stats.topPages.length > 0 ? (
              stats.topPages.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-foreground font-medium flex items-center gap-2">
                      <span className="text-muted-foreground text-[10px]">#{idx + 1}</span>
                      {item.path}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {item.views} visit ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold transition-all duration-500 rounded-full"
                      style={{ width: `${Math.max(item.percentage, 5)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-muted-foreground py-6 text-center">
                Belum ada data kunjungan tercatat.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Device Breakdown */}
        <Card className="border-border bg-card/60">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Smartphone className="size-4 text-purple-400" />
              Perangkat Pengunjung (Device Breakdown)
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Persentase pengunjung berdasarkan jenis perangkat
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats?.deviceBreakdown &&
              stats.deviceBreakdown.map((d, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(d.type)}
                      <span className="text-xs font-medium text-foreground">{d.type}</span>
                    </div>
                    <div className="text-xs font-mono font-bold text-foreground">
                      {d.count} ({d.percentage}%)
                    </div>
                  </div>
                  <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        d.type === "Mobile"
                          ? "bg-blue-500"
                          : d.type === "Desktop"
                            ? "bg-emerald-500"
                            : "bg-purple-500"
                      }`}
                      style={{ width: `${Math.max(d.percentage, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>

      {/* Realtime Live Stream Stream */}
      <Card className="border-border bg-card/60">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="size-4 text-emerald-400" />
                Live Activity Stream (Log Kunjungan Realtime)
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Setiap kali ada pengunjung masuk, log akan muncul secara realtime di bawah ini.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-400">
              ⚡ LIVE STREAM ACTIVE
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {liveEvents.length > 0 ? (
              liveEvents.map((evt, index) => {
                const isNew = evt.id === lastEventId;
                const eventTime = new Date(evt.created_at).toLocaleTimeString("id-ID");
                return (
                  <div
                    key={evt.id + "_" + index}
                    className={`p-2.5 rounded text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 border transition-all duration-500 ${
                      isNew
                        ? "border-emerald-500 bg-emerald-500/10 shadow-lg scale-[1.01]"
                        : "border-border/40 bg-secondary/30 hover:bg-secondary/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{getDeviceIcon(evt.device_type)}</span>
                      <span className="font-mono text-gold font-medium truncate shrink-0">
                        {evt.path}
                      </span>
                      <span className="text-muted-foreground text-[11px] truncate hidden md:inline">
                        — {evt.page_title || evt.path}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-[11px] text-muted-foreground">
                      <span className="capitalize px-1.5 py-0.5 rounded bg-background/50 border border-border/40">
                        {evt.device_type}
                      </span>
                      <span
                        className="truncate max-w-[140px] hidden sm:inline"
                        title={evt.referrer}
                      >
                        {evt.referrer}
                      </span>
                      <span className="font-mono text-foreground font-semibold">{eventTime}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-xs text-muted-foreground py-8 text-center">
                Belum ada aktivitas realtime tercatat. Buka halaman utama di tab baru untuk menguji!
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
