import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageCircle,
  Search,
  Filter,
  RefreshCw,
  Database,
  ArrowLeft,
  Shield,
  Lock,
  LogOut,
  KeyRound,
  ShieldCheck,
  Download,
  ChevronLeft,
  ChevronRight,
  FileText,
  Radio,
  Palette,
  Globe,
  Activity,
  Crown,
  BookOpen,
} from "lucide-react";

import {
  fetchDiagnosticSubmissions,
  updateSubmissionStatus,
  type DiagnosticSubmission,
  type SubmissionStatus,
} from "@/lib/lead-service";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { waLink, ADMIN_PASSCODE } from "@/lib/site";
import { toast } from "sonner";
import { ContentEditor } from "@/components/admin/content-editor";
import { PixelManager } from "@/components/admin/pixel-manager";
import { MarketingManager } from "@/components/admin/marketing-manager";
import { TemplateSelector } from "@/components/admin/template-selector";
import { LandingPageManager } from "@/components/admin/landing-page-manager";
import { RealtimeAnalytics } from "@/components/admin/realtime-analytics";
import { MembershipManager } from "@/components/admin/membership-manager";
import { LmsManager } from "@/components/admin/lms-manager";
import { formatWaFollowupMessage } from "@/lib/content-store";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Lead Pipeline — Aldi Wonk Aksan" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

const AUTH_STORAGE_KEY = "aldiwonk_admin_auth_v1";
const PAGE_SIZE = 10;

function AdminDashboard() {
  const [loginMode, setLoginMode] = useState<"supabase" | "passcode">("supabase");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passcode, setPasscode] = useState("");
  const [email, setEmail] = useState("aldyaksan@gmail.com");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "membership" | "lms" | "crm" | "analytics" | "content" | "pixels" | "marketing" | "template" | "landing-pages"
  >("membership");

  const [submissions, setSubmissions] = useState<DiagnosticSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [testFilter, setTestFilter] = useState<string>("all");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Check auth session on mount
  useEffect(() => {
    const storedAuth = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (storedAuth === "true") {
      setIsAuthenticated(true);
      loadData();
    }
  }, []);

  // Reset page to 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, testFilter]);

  const handleExportCSV = () => {
    if (filteredSubmissions.length === 0) {
      toast.error("Tidak ada data lead untuk di-export");
      return;
    }
    const headers = [
      "ID",
      "Nama Lengkap",
      "Email",
      "No WhatsApp",
      "Jenis Test",
      "Skor",
      "Max Skor",
      "Hasil Diagnosa",
      "Status",
      "Catatan",
      "Tanggal Dibuat",
    ];
    const rows = filteredSubmissions.map((s) => [
      s.id,
      `"${s.initial_name.replace(/"/g, '""')}"`,
      `"${(s.email || "-").replace(/"/g, '""')}"`,
      `"${s.phone_number.replace(/"/g, '""')}"`,
      `"${s.test_type}"`,
      s.score,
      s.max_score,
      `"${s.level_title.replace(/"/g, '""')}"`,
      `"${s.status}"`,
      `"${(s.notes || "").replace(/"/g, '""')}"`,
      `"${new Date(s.created_at).toLocaleString("id-ID")}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Lead_Submissions_AldiWonk_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Berhasil mengunduh ${filteredSubmissions.length} data lead ke CSV`);
  };

  // Check auth session on mount
  useEffect(() => {
    const storedAuth = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (storedAuth === "true") {
      setIsAuthenticated(true);
      loadData();
    }
  }, []);

  const handlePasscodeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsAuthenticating(true);

    if (passcode.trim() === ADMIN_PASSCODE) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      setIsAuthenticated(true);
      toast.success("Akses Praktisi Disetujui");
      loadData();
    } else {
      setAuthError("Kode keamanan tidak valid. Silakan coba lagi.");
      toast.error("Kode keamanan salah");
    }
    setIsAuthenticating(false);
  };

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError("");
    setIsAuthenticating(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setAuthError(
            `Email ${email} telah terdaftar di Supabase! Harap konfirmasi via link email yang dikirim ke inbox/spam ${email}, atau gunakan login Kode Passcode Admin.`,
          );
        } else {
          setAuthError(error.message);
        }
        toast.error("Gagal login Supabase: " + error.message);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
        setIsAuthenticated(true);
        toast.success("Login Supabase Berhasil");
        loadData();
      }
    } catch (err: any) {
      setAuthError(err.message || "Terjadi kesalahan saat login");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    if (supabase) {
      supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    toast.info("Anda telah keluar dari Ruang Praktisi");
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchDiagnosticSubmissions();
      setSubmissions(data);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data lead");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: SubmissionStatus) => {
    const success = await updateSubmissionStatus(id, newStatus);
    if (success) {
      toast.success("Status lead berhasil diperbarui");
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item)),
      );
    }
  };

  const handleSaveNotes = async (id: string) => {
    const success = await updateSubmissionStatus(
      id,
      submissions.find((s) => s.id === id)?.status || "new",
      noteText,
    );
    if (success) {
      toast.success("Catatan praktisi berhasil disimpan");
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, notes: noteText } : item)),
      );
      setEditingNoteId(null);
    }
  };

  // Render Login Screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center p-6 text-ivory">
        <Card className="w-full max-w-md border-gold/30 bg-card/90 backdrop-blur-lg shadow-2xl">
          <CardHeader className="text-center space-y-3 pb-4">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-gold/10 border border-gold/40 text-gold">
              <ShieldCheck className="size-7" />
            </div>
            <div>
              <CardTitle className="font-display text-2xl text-foreground">
                Ruang Praktisi Terproteksi
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-1">
                Aldi Wonk Aksan — Pemulihan Trauma & Hipnoterapi
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-sm border border-gold/20 bg-secondary/50 p-3.5 text-xs text-muted-foreground flex items-center gap-2.5">
              <Lock className="size-4 text-gold shrink-0" />
              <span>
                Akses dibatasi hanya untuk praktisi terotorisasi. Klien & data diproteksi 100%.
              </span>
            </div>

            {authError && (
              <div className="rounded-sm border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
                <AlertTriangle className="size-4 shrink-0 text-amber-500" />
                <span>{authError}</span>
              </div>
            )}

            <div className="flex border-b border-border mb-4">
              <button
                type="button"
                onClick={() => {
                  setLoginMode("supabase");
                  setAuthError("");
                }}
                className={`flex-1 py-2 text-xs font-medium border-b-2 transition-colors ${
                  loginMode === "supabase"
                    ? "border-gold text-gold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Login Admin Supabase
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode("passcode");
                  setAuthError("");
                }}
                className={`flex-1 py-2 text-xs font-medium border-b-2 transition-colors ${
                  loginMode === "passcode"
                    ? "border-gold text-gold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Login Kode Passcode
              </button>
            </div>

            {loginMode === "supabase" && isSupabaseConfigured ? (
              <form onSubmit={handleSupabaseLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-email" className="text-xs font-medium text-foreground">
                    Email Admin Supabase
                  </label>
                  <Input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    placeholder="aldyaksan@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="admin-password" className="text-xs font-medium text-foreground">Password Admin</label>
                  <Input
                    id="admin-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isAuthenticating}
                  className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold"
                >
                  <KeyRound aria-hidden="true" className="size-4 mr-2" />
                  {isAuthenticating ? "Memverifikasi…" : "Masuk ke Dashboard Admin"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handlePasscodeLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-passcode" className="text-xs font-medium text-foreground">
                    Kode Keamanan Admin (Passcode)
                  </label>
                  <Input
                    id="admin-passcode"
                    name="passcode"
                    type="password"
                    autoComplete="current-password"
                    spellCheck={false}
                    placeholder="Masukkan kode akses admin…"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isAuthenticating}
                  className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold"
                >
                  <KeyRound aria-hidden="true" className="size-4 mr-2" />
                  {isAuthenticating ? "Memverifikasi…" : "Masuk ke Dashboard Praktisi"}
                </Button>
              </form>
            )}

            <div className="text-center pt-2">
              <Link
                to="/"
                className="text-xs text-muted-foreground hover:text-gold transition-colors inline-flex items-center gap-1"
              >
                <ArrowLeft className="size-3" /> Kembali ke Landing Page
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredSubmissions = submissions.filter((item) => {
    const matchesSearch =
      item.initial_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone_number.includes(searchTerm) ||
      item.level_title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesTest = testFilter === "all" || item.test_type === testFilter;
    return matchesSearch && matchesStatus && matchesTest;
  });

  const totalSubmissions = submissions.length;
  const highRiskCount = submissions.filter(
    (s) => s.level_title.includes("Berat") || s.level_title.includes("Rendah"),
  ).length;
  const contactedCount = submissions.filter((s) => s.status === "contacted").length;
  const scheduledCount = submissions.filter((s) => s.status === "scheduled").length;

  const totalPages = Math.ceil(filteredSubmissions.length / PAGE_SIZE) || 1;
  const paginatedSubmissions = filteredSubmissions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const TABS: { id: typeof activeTab; label: string; icon: React.ReactNode }[] = [
    { id: "membership", label: "Membership Konsultasi", icon: <Crown className="size-4" /> },
    { id: "lms", label: "Pusat Edukasi (LMS)", icon: <BookOpen className="size-4 text-rose-500" /> },
    { id: "crm", label: "CRM & Lead Pipeline", icon: <Users className="size-4 text-primary" /> },
    { id: "analytics", label: "Realtime Analytics", icon: <Activity className="size-4" /> },
    { id: "landing-pages", label: "Landing Page", icon: <Globe className="size-4" /> },
    { id: "content", label: "Content Editor", icon: <FileText className="size-4" /> },
    { id: "pixels", label: "Pixel & Tracking", icon: <Radio className="size-4" /> },
    { id: "marketing", label: "Marketing", icon: <MessageCircle className="size-4" /> },
    { id: "template", label: "Template", icon: <Palette className="size-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-md sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-6">
          {/* Top bar */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Link to="/" className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="size-5" />
              </Link>
              <div className="h-4 w-px bg-border" />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-base font-semibold">
                    Admin Panel — Aldi Wonk Aksan
                  </h1>
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] text-gold border-gold/40"
                  >
                    <Shield className="size-3 mr-1" /> Ruang Praktisi
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant={isSupabaseConfigured ? "default" : "secondary"}
                className="text-xs flex items-center gap-1.5"
              >
                <Database className="size-3" />
                {isSupabaseConfigured ? "Supabase" : "Local Mode"}
              </Badge>
              {activeTab === "crm" && (
                <>
                  <Button size="sm" variant="outline" onClick={handleExportCSV}>
                    <Download className="size-3.5 mr-1" />
                    Export CSV
                  </Button>
                  <Button size="sm" variant="outline" onClick={loadData} disabled={isLoading}>
                    <RefreshCw className={`size-3.5 mr-1 ${isLoading ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                </>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={handleLogout}
                className="text-destructive hover:bg-destructive/10"
              >
                <LogOut className="size-3.5 mr-1" />
                Keluar
              </Button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-1 pb-0 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "border-gold text-gold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Non-CRM tabs */}
        {activeTab === "membership" && <MembershipManager />}
        {activeTab === "lms" && <LmsManager />}
        {activeTab === "analytics" && <RealtimeAnalytics />}
        {activeTab === "landing-pages" && <LandingPageManager />}
        {activeTab === "content" && <ContentEditor />}
        {activeTab === "pixels" && <PixelManager />}
        {activeTab === "marketing" && <MarketingManager />}
        {activeTab === "template" && <TemplateSelector />}

        {/* CRM Tab */}
        {activeTab === "crm" && (
          <div className="space-y-8">
            {/* Metrics Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Test Masuk
                  </CardTitle>
                  <Users className="size-4 text-accent-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{totalSubmissions}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Lead test diagnostik terdaftar
                  </p>
                </CardContent>
              </Card>

              <Card className="border-amber-500/30 bg-amber-500/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-amber-500">
                    Kasus Luka Berat / Alert
                  </CardTitle>
                  <AlertTriangle className="size-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display text-amber-500">
                    {highRiskCount}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Perlu empati & prioritas respon
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Sudah Di-Follow Up
                  </CardTitle>
                  <CheckCircle2 className="size-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{contactedCount}</div>
                  <p className="text-xs text-muted-foreground mt-1">Telah dihubungi via WhatsApp</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Jadwal Konsultasi
                  </CardTitle>
                  <Clock className="size-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display">{scheduledCount}</div>
                  <p className="text-xs text-muted-foreground mt-1">Menunggu sesi 1-on-1</p>
                </CardContent>
              </Card>
            </div>

            {/* Filter Bar */}
            <Card className="p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="relative flex-1">
                  <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    aria-label="Cari inisial nama, nomor WhatsApp, atau hasil"
                    placeholder="Cari inisial nama, nomor WhatsApp, atau hasil…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Filter className="size-3.5" /> Filter:
                  </div>
                  <Select value={testFilter} onValueChange={setTestFilter}>
                    <SelectTrigger className="w-[160px] text-xs">
                      <SelectValue placeholder="Jenis Test" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Test</SelectItem>
                      <SelectItem value="luka-batin">Luka Batin</SelectItem>
                      <SelectItem value="pernikahan">Pernikahan</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[160px] text-xs">
                      <SelectValue placeholder="Status Lead" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="new">Baru (New)</SelectItem>
                      <SelectItem value="contacted">Sudah Dihubungi</SelectItem>
                      <SelectItem value="scheduled">Jadwal Sesi</SelectItem>
                      <SelectItem value="completed">Selesai</SelectItem>
                      <SelectItem value="archived">Diarsipkan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            {/* Submissions List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">
                  Daftar Hasil Test Diagnostik Klien ({filteredSubmissions.length})
                </h2>
                <span className="text-xs text-muted-foreground font-mono">
                  Halaman {currentPage} dari {totalPages}
                </span>
              </div>

              {isLoading ? (
                <Card className="p-12 text-center text-muted-foreground">
                  <RefreshCw aria-hidden="true" className="size-6 animate-spin mx-auto mb-2 opacity-50" />
                  Memuat data lead…
                </Card>
              ) : filteredSubmissions.length === 0 ? (
                <Card className="p-12 text-center text-muted-foreground space-y-2">
                  <p className="font-display text-lg">Belum Ada Submisi Lead</p>
                  <p className="text-xs max-w-md mx-auto">
                    Setiap kali ada pengunjung yang menyelesaikan test diagnostik mandiri di landing
                    page, data hasil test akan otomatis muncul di sini.
                  </p>
                </Card>
              ) : (
                <>
                  <div className="grid gap-4">
                    {paginatedSubmissions.map((sub) => {
                      const isHighRisk =
                        sub.level_title.includes("Berat") ||
                        sub.level_title.includes("Rendah") ||
                        sub.level_title.includes("Sangat Tinggi");

                      const formattedMsg = formatWaFollowupMessage({
                        nama: sub.initial_name !== "-" ? sub.initial_name : "",
                        test: sub.test_type,
                        hasil: sub.level_title,
                      });
                      const waFollowUpMsg = waLink(formattedMsg, sub.phone_number);

                      return (
                        <Card
                          key={sub.id}
                          className={`transition-colors ${
                            isHighRisk ? "border-amber-500/40 bg-amber-500/5" : ""
                          }`}
                        >
                          <div className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            {/* Left: Client info & score */}
                            <div className="space-y-2 max-w-2xl">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  variant={sub.test_type === "luka-batin" ? "default" : "outline"}
                                  className="text-xs font-mono"
                                >
                                  {sub.test_type === "luka-batin"
                                    ? "LUKA BATIN"
                                    : "AUDIT PERNIKAHAN"}
                                </Badge>

                                <Badge
                                  className={`text-xs ${
                                    isHighRisk
                                      ? "bg-amber-500 text-black font-semibold"
                                      : "bg-secondary text-secondary-foreground"
                                  }`}
                                >
                                  {sub.level_title}
                                </Badge>

                                <span className="text-xs text-muted-foreground font-mono">
                                  {new Date(sub.created_at).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                                <h3 className="font-display text-lg font-semibold">
                                  Nama:{" "}
                                  <span className="text-gold font-bold">{sub.initial_name}</span>
                                </h3>
                                {sub.email && sub.email !== "-" && (
                                  <span className="text-xs font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border border-border">
                                    📧 {sub.email}
                                  </span>
                                )}
                                <span className="text-sm font-mono text-muted-foreground">
                                  WA: {sub.phone_number}
                                </span>
                                <span className="text-xs font-mono bg-background/80 px-2.5 py-1 rounded border">
                                  Skor: {sub.score} / {sub.max_score}
                                </span>
                              </div>

                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {sub.verdict}
                              </p>

                              {/* Practitioner Notes Section */}
                              <div className="pt-2">
                                {editingNoteId === sub.id ? (
                                  <div className="space-y-2 max-w-xl">
                                    <Textarea
                                      placeholder="Tulis catatan perkembangan klien di sini…"
                                      value={noteText}
                                      onChange={(e) => setNoteText(e.target.value)}
                                      className="text-xs"
                                    />
                                    <div className="flex items-center gap-2">
                                      <Button size="sm" onClick={() => handleSaveNotes(sub.id)}>
                                        Simpan Catatan
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setEditingNoteId(null)}
                                      >
                                        Batal
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 text-xs">
                                    <span className="text-muted-foreground italic">
                                      {sub.notes ? `Catatan: "${sub.notes}"` : "Belum ada catatan."}
                                    </span>
                                    <Button
                                      size="sm"
                                      variant="link"
                                      className="h-auto p-0 text-xs text-gold"
                                      onClick={() => {
                                        setEditingNoteId(sub.id);
                                        setNoteText(sub.notes || "");
                                      }}
                                    >
                                      {sub.notes ? "Edit Note" : "+ Tambah Note"}
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right: Actions & Status */}
                            <div className="flex flex-wrap items-center gap-3 border-t pt-4 lg:border-t-0 lg:pt-0">
                              <Select
                                value={sub.status}
                                onValueChange={(val) =>
                                  handleStatusChange(sub.id, val as SubmissionStatus)
                                }
                              >
                                <SelectTrigger className="w-[150px] text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="new">🔴 Baru</SelectItem>
                                  <SelectItem value="contacted">🟡 Dihubungi</SelectItem>
                                  <SelectItem value="scheduled">🔵 Sesi Terjadwal</SelectItem>
                                  <SelectItem value="completed">🟢 Selesai</SelectItem>
                                  <SelectItem value="archived">⚪ Arsip</SelectItem>
                                </SelectContent>
                              </Select>

                              <Button
                                asChild
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                              >
                                <a href={waFollowUpMsg} target="_blank" rel="noopener noreferrer">
                                  <MessageCircle className="size-4 mr-1.5" /> Follow Up WA
                                </a>
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-border pt-4 mt-6">
                      <p className="text-xs text-muted-foreground font-mono">
                        Menampilkan {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
                        {Math.min(currentPage * PAGE_SIZE, filteredSubmissions.length)} dari{" "}
                        {filteredSubmissions.length} lead
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                        >
                          <ChevronLeft className="size-4 mr-1" /> Sebelum
                        </Button>
                        <span className="text-xs font-mono font-medium px-2 py-1 bg-secondary rounded border">
                          {currentPage} / {totalPages}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={currentPage >= totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                        >
                          Selanjutnya <ChevronRight className="size-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
