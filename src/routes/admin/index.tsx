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
  Menu,
  X,
  ExternalLink,
  Sparkles,
  LayoutDashboard,
  Eye,
  EyeOff,
} from "lucide-react";
import logoImg from "@/assets/logo.png";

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
import { SambutanManager } from "@/components/admin/sambutan-manager";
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
  const [showPassword, setShowPassword] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [activeTab, setActiveTab] = useState<
    | "membership"
    | "sambutan"
    | "lms"
    | "crm"
    | "analytics"
    | "content"
    | "pixels"
    | "marketing"
    | "template"
    | "landing-pages"
  >("membership");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [submissions, setSubmissions] = useState<DiagnosticSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Lead data is readable only with a Supabase login (RLS), not with the passcode.
  const [needsSupabaseLogin, setNeedsSupabaseLogin] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [testFilter, setTestFilter] = useState<string>("all");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loginWithSupabase = async (emailToUse: string, passwordToUse: string) => {
    if (!supabase) return;
    setAuthError("");
    setIsAuthenticating(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password: passwordToUse,
      });

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setAuthError(
            `Email ${emailToUse} telah terdaftar di Supabase! Harap konfirmasi via link email yang dikirim ke inbox/spam ${emailToUse}, atau gunakan login Kode Passcode Admin.`,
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

  // Check auth session on mount & auto-handle query params if redirected
  useEffect(() => {
    const initAuth = async () => {
      // 1. Check existing session in sessionStorage
      const storedAuth = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (storedAuth === "true") {
        setIsAuthenticated(true);
        loadData();
        return;
      }

      // 2. Check active Supabase session
      if (supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data?.session) {
            sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
            setIsAuthenticated(true);
            loadData();
            return;
          }
        } catch (e) {
          console.warn("Failed checking Supabase session:", e);
        }
      }

      // 3. Check URL query parameters (e.g. if redirected or entered via GET)
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const urlEmail = params.get("email");
        const urlPassword = params.get("password");

        if (urlEmail) setEmail(urlEmail);
        if (urlPassword) setPassword(urlPassword);

        // Always clean sensitive credentials from the address bar for security
        if (urlEmail || urlPassword) {
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);

          // If both were in the URL, attempt seamless auto-login
          if (urlEmail && urlPassword && supabase) {
            loginWithSupabase(urlEmail, urlPassword);
          }
        }
      }
    };

    initAuth();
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
    await loginWithSupabase(email, password);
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
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      setNeedsSupabaseLogin(!session);
      const data = session ? await fetchDiagnosticSubmissions() : [];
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
              <form
                action="#"
                method="POST"
                onSubmit={handleSupabaseLogin}
                className="space-y-4"
              >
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
                  <label htmlFor="admin-password" className="text-xs font-medium text-foreground">
                    Password Admin
                  </label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Masukkan password admin…"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 transition-colors"
                      aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={isAuthenticating}
                  className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold"
                >
                  <KeyRound aria-hidden="true" className="size-4 mr-2" />
                  {isAuthenticating ? "Memverifikasi…" : "Masuk ke Dashboard Admin"}
                </Button>
                <p className="text-[11px] text-center text-muted-foreground">
                  Jika lupa password Supabase, Anda dapat beralih ke tab{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setLoginMode("passcode");
                      setAuthError("");
                    }}
                    className="text-gold underline hover:text-gold/80"
                  >
                    Login Kode Passcode
                  </button>
                </p>
              </form>
            ) : (
              <form
                action="#"
                method="POST"
                onSubmit={handlePasscodeLogin}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label htmlFor="admin-passcode" className="text-xs font-medium text-foreground">
                    Kode Keamanan Admin (Passcode)
                  </label>
                  <div className="relative">
                    <Input
                      id="admin-passcode"
                      name="passcode"
                      type={showPasscode ? "text" : "password"}
                      autoComplete="current-password"
                      spellCheck={false}
                      placeholder="Masukkan kode akses admin…"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode(!showPasscode)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 transition-colors"
                      aria-label={showPasscode ? "Sembunyikan passcode" : "Lihat passcode"}
                    >
                      {showPasscode ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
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
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      item.initial_name.toLowerCase().includes(searchLower) ||
      item.phone_number.includes(searchTerm) ||
      item.level_title.toLowerCase().includes(searchLower) ||
      (item.verdict && item.verdict.toLowerCase().includes(searchLower)) ||
      (item.notes && item.notes.toLowerCase().includes(searchLower));
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesTest =
      testFilter === "all" ||
      item.test_type === testFilter ||
      (testFilter === "pendampingan-3hari" &&
        (item.test_type === "pendampingan-3hari" ||
          item.test_type === "trial-3hari" ||
          item.test_type === "trial" ||
          item.level_title.toLowerCase().includes("trial")));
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

  type TabType =
    | "membership"
    | "lms"
    | "sambutan"
    | "crm"
    | "analytics"
    | "content"
    | "pixels"
    | "marketing"
    | "template"
    | "landing-pages";

  interface NavItem {
    id: TabType;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | undefined;
  }

  interface NavGroup {
    groupName: string;
    items: NavItem[];
  }

  const NAV_GROUPS: NavGroup[] = [
    {
      groupName: "Operasional & Klien",
      items: [
        {
          id: "membership",
          label: "Membership & Akses",
          description: "Masa aktif, data pelanggan & sinkronisasi WhatsApp",
          icon: Crown,
          badge: "VIP",
        },
        {
          id: "crm",
          label: "CRM Lead Pipeline",
          description: "Hasil tes diagnostik mandiri & follow-up WhatsApp privat",
          icon: Users,
          badge: filteredSubmissions.length > 0 ? `${filteredSubmissions.length}` : undefined,
        },
        {
          id: "lms",
          label: "Pusat Edukasi (LMS)",
          description: "Kurikulum pemulihan, modul video, materi audio mandiri",
          icon: BookOpen,
        },
        {
          id: "sambutan",
          label: "Ruang Sambutan WA",
          description: "Video pembuka, audio relaksasi & lead calon klien grup",
          icon: Sparkles,
          badge: "Free",
        },
        {
          id: "analytics",
          label: "Realtime Analytics",
          description: "Statistik pengunjung langsung, konversi & traffic live",
          icon: Activity,
        },
      ],
    },
    {
      groupName: "Website & Publikasi",
      items: [
        {
          id: "landing-pages",
          label: "Landing Page Studio",
          description: "Generator landing page dinamis, tema & publikasi slug",
          icon: Globe,
        },
        {
          id: "content",
          label: "Content Editor",
          description: "Modifikasi narasi beranda, studi kasus anonim & FAQ",
          icon: FileText,
        },
        {
          id: "template",
          label: "Pilihan Desain & Tema",
          description: "Tema estetika visual, palet warna & tipografi authority",
          icon: Palette,
        },
      ],
    },
    {
      groupName: "Marketing & Integrasi",
      items: [
        {
          id: "marketing",
          label: "Marketing Broadcast",
          description: "Otomasi email edukasi berkala & siaran pesan massal",
          icon: MessageCircle,
        },
        {
          id: "pixels",
          label: "Pixel & Tracking",
          description: "Konfigurasi Meta Pixel, Google Analytics 4, TikTok & GTM",
          icon: Radio,
        },
      ],
    },
  ];

  const fallbackTab: NavItem = {
    id: "membership",
    label: "Membership & Akses",
    description: "Masa aktif, data pelanggan & sinkronisasi WhatsApp",
    icon: Crown,
    badge: "VIP",
  };

  const currentTab: NavItem =
    NAV_GROUPS.flatMap((g) => g.items).find((t) => t.id === activeTab) ?? fallbackTab;
  const CurrentIcon = currentTab.icon;

  const renderSidebarNavigation = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand & Identity Header */}
      <div className="p-4 border-b border-ivory/10 space-y-3">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-3 p-1 rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <img
              src={logoImg}
              alt="AWA Logo"
              width={36}
              height={36}
              className="size-9 object-contain rounded-lg border border-gold/40 shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <span className="font-display font-bold text-sm tracking-tight text-ivory block truncate">
                Aldi Wonk Aksan
              </span>
              <span className="font-mono text-[9px] text-gold uppercase tracking-wider block truncate">
                Ruang Praktisi · VIP
              </span>
            </div>
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1.5 rounded-md text-ivory/70 hover:text-ivory hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label="Tutup menu"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>

        {/* Connection Status Pill */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/25 border border-ivory/5 text-[11px]">
          <div className="flex items-center gap-2">
            <span
              className={`size-2 rounded-full shrink-0 ${
                isSupabaseConfigured
                  ? "bg-emerald-400 shadow-sm shadow-emerald-400/50 animate-pulse"
                  : "bg-amber-400"
              }`}
            />
            <span className="text-ivory/80 font-mono text-[10.5px]">
              {isSupabaseConfigured ? "Supabase Cloud" : "Mode Lokal"}
            </span>
          </div>
          <span className="text-[9.5px] text-ivory/40 uppercase font-mono">
            {isSupabaseConfigured ? "Online" : "Offline"}
          </span>
        </div>
      </div>

      {/* Grouped Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.groupName} className="space-y-1">
            <p className="px-3 text-[10px] font-mono uppercase tracking-wider text-ivory/40 font-semibold mb-1.5">
              {group.groupName}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (isMobile) setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isActive
                      ? "bg-gold text-navy font-semibold shadow-md shadow-gold/10"
                      : "text-ivory/70 hover:text-ivory hover:bg-ivory/10"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`size-4 shrink-0 ${isActive ? "text-navy" : "text-ivory/70"}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold shrink-0 ${
                        isActive ? "bg-navy/20 text-navy" : "bg-ivory/15 text-gold"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-ivory/10 space-y-1.5 bg-black/15">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="w-full justify-start text-xs text-ivory/70 hover:text-gold hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <a href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden="true" className="size-3.5 mr-2 shrink-0" />
            <span className="truncate">Lihat Web Publik</span>
          </a>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <LogOut aria-hidden="true" className="size-3.5 mr-2 shrink-0" />
          <span className="truncate">Keluar Ruang Admin</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 bg-navy text-ivory border-r border-ivory/10 shadow-xl">
        {renderSidebarNavigation(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sliding Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-navy text-ivory border-r border-ivory/10 flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden shadow-2xl ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderSidebarNavigation(true)}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col lg:pl-64 xl:pl-72 min-h-screen">
        {/* Workspace Top Bar */}
        <header className="sticky top-0 z-20 border-b border-border/80 bg-card/85 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg border border-border text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Toggle navigation menu"
              >
                <Menu aria-hidden="true" className="size-5" />
              </button>

              <div className="size-9 rounded-lg bg-gold/15 border border-gold/30 flex items-center justify-center text-gold shrink-0 hidden sm:flex">
                <CurrentIcon aria-hidden="true" className="size-4" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-base sm:text-lg font-bold text-foreground truncate">
                    {currentTab.label}
                  </h1>
                  {currentTab.badge && (
                    <Badge
                      variant="outline"
                      className="text-[10px] font-mono border-gold/40 text-gold hidden xs:inline-flex"
                    >
                      {currentTab.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate hidden md:block">
                  {currentTab.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeTab === "crm" && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleExportCSV}
                    className="text-xs h-8 focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <Download aria-hidden="true" className="size-3.5 mr-1.5" />
                    <span className="hidden sm:inline">Export CSV</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={loadData}
                    disabled={isLoading}
                    className="text-xs h-8 focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <RefreshCw
                      aria-hidden="true"
                      className={`size-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`}
                    />
                    <span className="hidden sm:inline">Refresh</span>
                  </Button>
                </>
              )}

              <Button
                asChild
                size="sm"
                variant="outline"
                className="text-xs h-8 hidden sm:inline-flex border-border/80 focus-visible:ring-2 focus-visible:ring-gold"
              >
                <a href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink aria-hidden="true" className="size-3.5 mr-1.5" />
                  Web Publik
                </a>
              </Button>

              <div
                className="size-8 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center text-gold font-display text-xs font-bold shrink-0"
                title="Praktisi Terotorisasi: Aldi Wonk Aksan"
              >
                AW
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {/* Non-CRM Sub-Views */}
          {activeTab === "membership" && <MembershipManager />}
          {activeTab === "lms" && <LmsManager />}
          {activeTab === "sambutan" && <SambutanManager />}
          {activeTab === "analytics" && <RealtimeAnalytics />}
          {activeTab === "landing-pages" && <LandingPageManager />}
          {activeTab === "content" && <ContentEditor />}
          {activeTab === "pixels" && <PixelManager />}
          {activeTab === "marketing" && <MarketingManager />}
          {activeTab === "template" && <TemplateSelector />}

          {/* CRM Tab View */}
          {activeTab === "crm" && (
            <div className="space-y-6">
              {/* Metrics Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="border-border/80 shadow-xs hover:border-border transition-colors">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider font-mono">
                      Total Test Masuk
                    </CardTitle>
                    <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Users aria-hidden="true" className="size-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold font-display tabular-nums">
                      {totalSubmissions}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Lead diagnostik terdata</p>
                  </CardContent>
                </Card>

                <Card className="border-amber-500/30 bg-amber-500/5 shadow-xs">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium text-amber-500 uppercase tracking-wider font-mono">
                      Luka Berat / Alert
                    </CardTitle>
                    <div className="size-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-500">
                      <AlertTriangle aria-hidden="true" className="size-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold font-display text-amber-500 tabular-nums">
                      {highRiskCount}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Prioritas tinggi respon empati
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-emerald-500/30 bg-emerald-500/5 shadow-xs">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium text-emerald-600 uppercase tracking-wider font-mono">
                      Sudah Di-Follow Up
                    </CardTitle>
                    <div className="size-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 aria-hidden="true" className="size-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold font-display text-emerald-600 tabular-nums">
                      {contactedCount}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Telah dihubungi via WhatsApp
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-blue-500/30 bg-blue-500/5 shadow-xs">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium text-blue-600 uppercase tracking-wider font-mono">
                      Jadwal Konsultasi
                    </CardTitle>
                    <div className="size-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-600">
                      <Clock aria-hidden="true" className="size-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold font-display text-blue-600 tabular-nums">
                      {scheduledCount}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Menunggu sesi privat 1-on-1
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Filter & Search Bar */}
              <Card className="p-4 border-border/80 shadow-xs">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="relative flex-1">
                    <Search
                      aria-hidden="true"
                      className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      aria-label="Cari inisial nama, nomor WhatsApp, atau hasil"
                      placeholder="Cari inisial nama, nomor WhatsApp, atau hasil…"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                      <Filter aria-hidden="true" className="size-3.5" /> Filter:
                    </div>
                    <Select value={testFilter} onValueChange={setTestFilter}>
                      <SelectTrigger className="w-[150px] text-xs h-9">
                        <SelectValue placeholder="Jenis Test" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Test / Lead</SelectItem>
                        <SelectItem value="luka-batin">Luka Batin</SelectItem>
                        <SelectItem value="pernikahan">Pernikahan</SelectItem>
                        <SelectItem value="pendampingan-3hari">🎁 Pendampingan 3 Hari (Trial)</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[150px] text-xs h-9">
                        <SelectValue placeholder="Status Lead" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Semua Status</SelectItem>
                        <SelectItem value="new">🔴 Baru (New)</SelectItem>
                        <SelectItem value="contacted">🟡 Sudah Dihubungi</SelectItem>
                        <SelectItem value="scheduled">🔵 Jadwal Sesi</SelectItem>
                        <SelectItem value="completed">🟢 Selesai</SelectItem>
                        <SelectItem value="archived">⚪ Diarsipkan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </Card>

              {/* Submissions List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    Daftar Hasil Test Diagnostik Klien ({filteredSubmissions.length})
                  </h2>
                  <span className="text-xs text-muted-foreground font-mono">
                    Halaman {currentPage} dari {totalPages}
                  </span>
                </div>

                {isLoading ? (
                  <Card className="p-12 text-center text-muted-foreground">
                    <RefreshCw
                      aria-hidden="true"
                      className="size-6 animate-spin mx-auto mb-2 opacity-50"
                    />
                    Memuat data lead…
                  </Card>
                ) : filteredSubmissions.length === 0 ? (
                  <Card className="p-12 text-center text-muted-foreground space-y-2">
                    <p className="font-display text-base font-semibold text-foreground">
                      {needsSupabaseLogin ? "Login Admin Supabase Diperlukan" : "Belum Ada Submisi Lead"}
                    </p>
                    <p className="text-xs max-w-md mx-auto">
                      {needsSupabaseLogin
                        ? "Data lead hanya bisa dibaca dengan login email admin Supabase, tidak dengan passcode. Keluar, lalu masuk lewat tab Login Admin Supabase."
                        : "Setiap kali ada pengunjung yang mengisi latihan refleksi, datanya otomatis muncul di sini."}
                    </p>
                  </Card>
                ) : (
                  <>
                    <div className="grid gap-3.5">
                      {paginatedSubmissions.map((sub) => {
                        const isHighRisk =
                          sub.level_title.includes("Berat") ||
                          sub.level_title.includes("Rendah") ||
                          sub.level_title.includes("Sangat Tinggi");

                        const isTrial =
                          sub.test_type === "pendampingan-3hari" ||
                          sub.test_type === "trial-3hari" ||
                          sub.test_type === "trial" ||
                          sub.level_title.toLowerCase().includes("trial");

                        const formattedMsg = isTrial
                          ? `Halo Kak/Bunda ${sub.initial_name !== "-" ? sub.initial_name : ""}, saya Coach Aldi Wonk Aksan. Saya melihat Bunda sudah mendaftar Program Pendampingan Batin 3 Hari Gratis. Apakah sudah siap untuk memulai panduan Hari ke-1 hari ini?`
                          : formatWaFollowupMessage({
                              nama: sub.initial_name !== "-" ? sub.initial_name : "",
                              test: sub.test_type,
                              hasil: sub.level_title,
                            });
                        const waFollowUpMsg = waLink(formattedMsg, sub.phone_number);

                        return (
                          <Card
                            key={sub.id}
                            className={`transition-colors shadow-xs ${
                              isHighRisk
                                ? "border-amber-500/40 bg-amber-500/5"
                                : isTrial
                                ? "border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50"
                                : "border-border/80 hover:border-border"
                            }`}
                          >
                            <div className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                              {/* Left: Client info & score */}
                              <div className="space-y-2.5 max-w-2xl">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge
                                    variant={
                                      sub.test_type === "luka-batin"
                                        ? "default"
                                        : isTrial
                                        ? "secondary"
                                        : "outline"
                                    }
                                    className={`text-xs font-mono ${
                                      isTrial
                                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold"
                                        : ""
                                    }`}
                                  >
                                    {sub.test_type === "luka-batin"
                                      ? "LUKA BATIN"
                                      : isTrial
                                      ? "🎁 TRIAL 3 HARI"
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
                                  <h3 className="font-display text-base font-semibold">
                                    Klien:{" "}
                                    <span className="text-gold font-bold">{sub.initial_name}</span>
                                  </h3>
                                  {sub.email && sub.email !== "-" && (
                                    <span className="text-xs font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border border-border">
                                      📧 {sub.email}
                                    </span>
                                  )}
                                  <span className="text-xs font-mono text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border border-border">
                                    WA: {sub.phone_number}
                                  </span>
                                  <span className="text-xs font-mono bg-background px-2.5 py-0.5 rounded border font-semibold tabular-nums">
                                    Skor: {sub.score} / {sub.max_score}
                                  </span>
                                </div>

                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  {sub.verdict}
                                </p>

                                {/* Practitioner Notes Section */}
                                <div className="pt-1">
                                  {editingNoteId === sub.id ? (
                                    <div className="space-y-2 max-w-xl">
                                      <Textarea
                                        placeholder="Tulis catatan perkembangan klien di sini…"
                                        value={noteText}
                                        onChange={(e) => setNoteText(e.target.value)}
                                        className="text-xs"
                                      />
                                      <div className="flex items-center gap-2">
                                        <Button
                                          size="sm"
                                          onClick={() => handleSaveNotes(sub.id)}
                                          className="text-xs h-7 bg-gold text-navy hover:bg-gold-soft font-semibold"
                                        >
                                          Simpan Catatan
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => setEditingNoteId(null)}
                                          className="text-xs h-7"
                                        >
                                          Batal
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 text-xs">
                                      <span className="text-muted-foreground italic">
                                        {sub.notes
                                          ? `Catatan: "${sub.notes}"`
                                          : "Belum ada catatan."}
                                      </span>
                                      <Button
                                        size="sm"
                                        variant="link"
                                        className="h-auto p-0 text-xs text-gold font-medium"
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
                              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4 lg:border-t-0 lg:pt-0 shrink-0">
                                <Select
                                  value={sub.status}
                                  onValueChange={(val) =>
                                    handleStatusChange(sub.id, val as SubmissionStatus)
                                  }
                                >
                                  <SelectTrigger className="w-[140px] text-xs h-9">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="new">🔴 Baru</SelectItem>
                                    <SelectItem value="contacted">🟡 Dihubungi</SelectItem>
                                    <SelectItem value="scheduled">🔵 Jadwal Sesi</SelectItem>
                                    <SelectItem value="completed">🟢 Selesai</SelectItem>
                                    <SelectItem value="archived">⚪ Arsip</SelectItem>
                                  </SelectContent>
                                </Select>

                                <Button
                                  asChild
                                  size="sm"
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium h-9 shadow-sm"
                                >
                                  <a href={waFollowUpMsg} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle aria-hidden="true" className="size-4 mr-1.5" />{" "}
                                    Follow Up WA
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
                            className="text-xs h-8"
                          >
                            <ChevronLeft aria-hidden="true" className="size-4 mr-1" /> Sebelum
                          </Button>
                          <span className="text-xs font-mono font-medium px-2.5 py-1 bg-secondary rounded border tabular-nums">
                            {currentPage} / {totalPages}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={currentPage >= totalPages}
                            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                            className="text-xs h-8"
                          >
                            Selanjutnya <ChevronRight aria-hidden="true" className="size-4 ml-1" />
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
    </div>
  );
}
