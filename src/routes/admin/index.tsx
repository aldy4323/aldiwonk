import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
} from "lucide-react";
import {
  fetchDiagnosticSubmissions,
  updateSubmissionStatus,
  type DiagnosticSubmission,
  type SubmissionStatus,
} from "@/lib/lead-service";
import { isSupabaseConfigured } from "@/lib/supabase";
import { waLink } from "@/lib/site";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Lead Pipeline — Aldi Wonk Aksan" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const [submissions, setSubmissions] = useState<DiagnosticSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [testFilter, setTestFilter] = useState<string>("all");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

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

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id: string, newStatus: SubmissionStatus) => {
    const success = await updateSubmissionStatus(id, newStatus);
    if (success) {
      toast.success("Status lead berhasil diperbarui");
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
    }
  };

  const handleSaveNotes = async (id: string) => {
    const success = await updateSubmissionStatus(
      id,
      submissions.find((s) => s.id === id)?.status || "new",
      noteText
    );
    if (success) {
      toast.success("Catatan praktisi berhasil disimpan");
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, notes: noteText } : item))
      );
      setEditingNoteId(null);
    }
  };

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
    (s) => s.level_title.includes("Berat") || s.level_title.includes("Rendah")
  ).length;
  const contactedCount = submissions.filter((s) => s.status === "contacted").length;
  const scheduledCount = submissions.filter((s) => s.status === "scheduled").length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-md sticky top-0 z-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-5" />
            </Link>
            <div className="h-4 w-px bg-border" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-semibold">Admin CRM & Lead Pipeline</h1>
                <Badge variant="outline" className="font-mono text-[10px] text-gold border-gold/40">
                  <Shield className="size-3 mr-1" /> Ruang Praktisi
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Aldi Wonk Aksan — Pemulihan Trauma & Hipnoterapi Klinis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge
              variant={isSupabaseConfigured ? "default" : "secondary"}
              className="text-xs flex items-center gap-1.5"
            >
              <Database className="size-3" />
              {isSupabaseConfigured ? "Supabase Connected" : "Local Mode (Active)"}
            </Badge>

            <Button size="sm" variant="outline" onClick={loadData} disabled={isLoading}>
              <RefreshCw className={`size-3.5 mr-1 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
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
              <p className="text-xs text-muted-foreground mt-1">Lead test diagnostik terdaftar</p>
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
              <p className="text-xs text-muted-foreground mt-1">Perlu empati & prioritas respon</p>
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
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari inisial nama, nomor WhatsApp, atau hasil..."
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
          </div>

          {isLoading ? (
            <Card className="p-12 text-center text-muted-foreground">
              <RefreshCw className="size-6 animate-spin mx-auto mb-2 opacity-50" />
              Memuat data lead...
            </Card>
          ) : filteredSubmissions.length === 0 ? (
            <Card className="p-12 text-center text-muted-foreground space-y-2">
              <p className="font-display text-lg">Belum Ada Submisi Lead</p>
              <p className="text-xs max-w-md mx-auto">
                Setiap kali ada pengunjung yang menyelesaikan test diagnostik mandiri di landing page, data hasil test akan otomatis muncul di sini.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredSubmissions.map((sub) => {
                const isHighRisk =
                  sub.level_title.includes("Berat") || sub.level_title.includes("Rendah");

                const waFollowUpMsg = waLink(
                  `Halo Kak ${sub.initial_name !== "-" ? sub.initial_name : ""}, saya Coach Aldi Wonk Aksan.\n\nSaya melihat Anda baru saja menyelesaikan test diagnostik ${sub.test_type === "luka-batin" ? "Luka Batin" : "Pernikahan"} dengan hasil "${sub.level_title}".\n\nSaya ingin menyapa dan menawarkan ruang aman jika Kakak ingin mendiskusikan langkah pemulihan terbaik. Kapan ada waktu luang untuk ngobrol santai? Terima kasih.`
                );

                return (
                  <Card
                    key={sub.id}
                    className={`transition-all ${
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
                            {sub.test_type === "luka-batin" ? "LUKA BATIN" : "AUDIT PERNIKAHAN"}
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

                        <div className="flex items-center gap-4">
                          <h3 className="font-display text-lg font-semibold">
                            Inisial: <span className="text-gold font-bold">{sub.initial_name}</span>
                          </h3>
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
                                placeholder="Tulis catatan perkembangan klien di sini..."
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
                          onValueChange={(val) => handleStatusChange(sub.id, val as SubmissionStatus)}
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
          )}
        </div>
      </main>
    </div>
  );
}
