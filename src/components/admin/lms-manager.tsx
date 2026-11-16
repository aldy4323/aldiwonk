/**
 * LMS Manager Component — Admin Panel
 * Manage courses, modules, dan lessons untuk Pusat Edukasi
 */

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  Save,
  X,
  GripVertical,
  Video,
  FileText,
  Headphones,
  File,
  Star,
  Users,
  Clock,
  Layers,
  ExternalLink,
  Copy,
  CheckCircle2,
  Database,
  Sparkles,
} from "lucide-react";
import {
  getAllCoursesAdmin,
  getModulesAdmin,
  upsertCourse,
  deleteCourse,
  upsertModule,
  deleteModule,
  upsertLesson,
  deleteLesson,
  checkLmsDatabaseStatus,
  type LmsCourse,
  type LmsModule,
  type LmsLesson,
} from "@/lib/lms-service";
import { LMS_SCHEMA_SQL } from "@/lib/lms-schema-sql";

// ── Main LMS Manager ──────────────────────────────────────────

export function LmsManager() {
  const [courses, setCourses] = useState<LmsCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<LmsCourse | null>(null);
  const [view, setView] = useState<"courses" | "course-detail">("courses");
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<LmsCourse | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [tablesExist, setTablesExist] = useState<boolean | null>(null);

  useEffect(() => {
    loadCourses();
    checkLmsDatabaseStatus().then((res) => {
      setTablesExist(res.tablesExist);
    });

    const handleSync = () => {
      loadCourses();
    };
    window.addEventListener("lms-courses-updated", handleSync);
    return () => {
      window.removeEventListener("lms-courses-updated", handleSync);
    };
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    const data = await getAllCoursesAdmin();
    setCourses(data);
    setLoading(false);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(LMS_SCHEMA_SQL);
    setCopiedSql(true);
    toast.success("Skema SQL LMS berhasil disalin! Buka SQL Editor di Supabase lalu Paste & Run.");
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleDeleteCourse = async (id: string, title: string) => {
    if (!confirm(`Hapus kursus "${title}"? Semua modul dan pelajaran akan ikut terhapus.`)) return;
    setCourses((prev) => prev.filter((c) => c.id !== id));
    const result = await deleteCourse(id);
    if (result.success) {
      toast.success("Kursus berhasil dihapus");
      await loadCourses();
      if (selectedCourse?.id === id) {
        setView("courses");
        setSelectedCourse(null);
      }
    } else {
      toast.error(result.error || "Gagal menghapus kursus");
      await loadCourses();
    }
  };

  const handleOpenCourse = (course: LmsCourse) => {
    setSelectedCourse(course);
    setView("course-detail");
  };

  if (view === "course-detail" && selectedCourse) {
    return (
      <CourseDetailView
        course={selectedCourse}
        tablesExist={tablesExist}
        onCopySql={handleCopySql}
        copiedSql={copiedSql}
        onBack={() => {
          setView("courses");
          setSelectedCourse(null);
          loadCourses();
        }}
        onCourseUpdated={(updated) => setSelectedCourse(updated)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <BookOpen className="size-5 text-primary" />
            Pusat Edukasi — Manajemen Kelas
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola kursus, modul, dan pelajaran untuk member aktif.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild className="gap-2">
            <a href="/belajar" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              Buka Portal Member (/belajar)
            </a>
          </Button>
          <Button
            id="lms-add-course-btn"
            size="sm"
            onClick={() => {
              setEditingCourse(null);
              setShowCourseForm(true);
            }}
            className="gap-2"
          >
            <Plus className="size-4" />
            Tambah Kursus
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Layers className="size-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{courses.length}</div>
                <div className="text-xs text-muted-foreground">Total Kursus</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Eye className="size-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {courses.filter((c) => c.is_published).length}
                </div>
                <div className="text-xs text-muted-foreground">Dipublikasi</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Star className="size-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {courses.filter((c) => c.is_featured).length}
                </div>
                <div className="text-xs text-muted-foreground">Featured</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Database Schema Sync Card */}
      <Card className={tablesExist ? "bg-muted/40 border-dashed" : "bg-amber-500/5 border-amber-500/30 border-dashed"}>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Database className="size-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold flex items-center gap-2">
                  Database LMS Supabase
                  {tablesExist === true ? (
                    <Badge
                      variant="outline"
                      className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200"
                    >
                      Cloud Sync Aktif
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-xs bg-amber-50 text-amber-700 border-amber-300"
                    >
                      Penyimpanan Browser (Fallback) Aktif
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {tablesExist === true
                    ? "Tabel LMS di Supabase aktif dan tersinkronisasi otomatis ke cloud."
                    : "Tabel lms_courses & lms_lessons belum dibuat di Supabase. Konten tersimpan aman di browser Anda. Klik 'Salin SQL Migrasi' lalu jalankan di Supabase untuk cloud sync."}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopySql}
                className="gap-1.5 text-xs h-8"
              >
                {copiedSql ? (
                  <>
                    <CheckCircle2 className="size-3.5 text-green-600" />
                    Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    Salin SQL Migrasi
                  </>
                )}
              </Button>
              <Button variant="default" size="sm" asChild className="gap-1.5 text-xs h-8">
                <a
                  href="https://supabase.com/dashboard/project/gighhtxqtieuzyxdinnv/sql/new"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-3.5" />
                  Buka SQL Editor Supabase
                </a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course Form */}
      {showCourseForm && (
        <CourseForm
          course={editingCourse}
          onSave={async (data) => {
            const result = await upsertCourse(data as LmsCourse & { title: string; slug: string });
            if (result.success) {
              if (result.isLocalFallback) {
                toast.warning("Kursus disimpan di browser! (Tabel Supabase belum dibuat, klik 'Salin SQL Migrasi').");
              } else {
                toast.success(editingCourse ? "Kursus diperbarui" : "Kursus ditambahkan");
              }
              setShowCourseForm(false);
              loadCourses();
            } else {
              toast.error(result.error || "Gagal menyimpan");
            }
          }}
          onCancel={() => setShowCourseForm(false)}
        />
      )}

      {/* Courses List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <div className="animate-spin size-6 border-2 border-primary border-t-transparent rounded-full mr-3" />
          Memuat kursus…
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookOpen className="size-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">Belum ada kursus. Tambahkan kursus pertama!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="overflow-hidden hover:border-primary/40 transition-colors"
            >
              <CardContent className="p-0">
                <div className="flex items-center gap-4 p-4">
                  {/* Cover */}
                  <div className="size-16 rounded-lg bg-gradient-to-br from-rose-50 to-purple-50 flex items-center justify-center flex-shrink-0 overflow-hidden border border-border">
                    {course.cover_image_url ? (
                      <img
                        src={course.cover_image_url}
                        alt={course.title}
                        width={64}
                        height={64}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen aria-hidden="true" className="size-7 text-muted-foreground/40" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm truncate">{course.title}</h3>
                      {course.is_featured && (
                        <Badge
                          variant="outline"
                          className="text-amber-600 border-amber-300 text-[10px]"
                        >
                          <Star className="size-3 mr-1" /> Featured
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className={
                          course.is_published
                            ? "text-green-600 border-green-300 text-[10px]"
                            : "text-muted-foreground border-muted text-[10px]"
                        }
                      >
                        {course.is_published ? (
                          <>
                            <Eye className="size-3 mr-1" /> Publik
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3 mr-1" /> Draft
                          </>
                        )}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {course.level === "beginner"
                          ? "Pemula"
                          : course.level === "intermediate"
                            ? "Menengah"
                            : "Lanjutan"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {course.description || "Tidak ada deskripsi"}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>
                        <Layers className="size-3 inline mr-1" />
                        {course.total_modules} modul
                      </span>
                      {course.total_duration_minutes > 0 && (
                        <span>
                          <Clock className="size-3 inline mr-1" />
                          {course.total_duration_minutes} menit
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-xs"
                      id={`lms-edit-course-${course.id}`}
                      onClick={() => handleOpenCourse(course)}
                    >
                      <Pencil className="size-3" />
                      Kelola
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                      id={`lms-delete-course-${course.id}`}
                      onClick={() => handleDeleteCourse(course.id, course.title)}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Course Form ───────────────────────────────────────────────

function CourseForm({
  course,
  onSave,
  onCancel,
}: {
  course: LmsCourse | null;
  onSave: (data: Partial<LmsCourse> & { title: string; slug: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: course?.id,
    title: course?.title || "",
    slug: course?.slug || "",
    description: course?.description || "",
    cover_image_url: course?.cover_image_url || "",
    level: course?.level || "beginner",
    category: course?.category || "pemulihan-luka-batin",
    is_published: course?.is_published ?? false,
    is_featured: course?.is_featured ?? false,
    total_duration_minutes: course?.total_duration_minutes || 0,
    sort_order: course?.sort_order || 0,
  });

  const autoSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 60);

  const handleTitleChange = (v: string) => {
    setForm((f) => ({
      ...f,
      title: v,
      slug: f.slug === autoSlug(f.title) || !f.slug ? autoSlug(v) : f.slug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim()) {
      toast.error("Judul dan slug wajib diisi");
      return;
    }
    setSaving(true);
    await onSave(form as Partial<LmsCourse> & { title: string; slug: string });
    setSaving(false);
  };

  return (
    <Card className="border-primary/30">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">{course ? "Edit Kursus" : "Tambah Kursus Baru"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Judul Kursus *</label>
              <Input
                id="lms-course-title-input"
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Memahami Luka Batinmu"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Slug (URL) *</label>
              <Input
                id="lms-course-slug-input"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="memahami-luka-batinmu"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Deskripsi</label>
            <Textarea
              id="lms-course-desc-input"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Deskripsi singkat tentang kursus ini…"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Level</label>
              <Select
                value={form.level}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, level: v as "beginner" | "intermediate" | "advanced" }))
                }
              >
                <SelectTrigger id="lms-course-level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Pemula</SelectItem>
                  <SelectItem value="intermediate">Menengah</SelectItem>
                  <SelectItem value="advanced">Lanjutan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Durasi (menit)</label>
              <Input
                id="lms-course-duration-input"
                type="number"
                min={0}
                value={form.total_duration_minutes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, total_duration_minutes: Number(e.target.value) }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Urutan</label>
              <Input
                id="lms-course-order-input"
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">URL Cover Image</label>
            <Input
              id="lms-course-cover-input"
              value={form.cover_image_url}
              onChange={(e) => setForm((f) => ({ ...f, cover_image_url: e.target.value }))}
              placeholder="https://example.com/cover.jpg"
            />
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                id="lms-course-published-check"
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                className="size-4 accent-primary"
              />
              <span className="text-sm">Publikasikan kursus</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                id="lms-course-featured-check"
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                className="size-4 accent-amber-500"
              />
              <span className="text-sm">Tandai sebagai featured</span>
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <Button id="lms-save-course-btn" type="submit" disabled={saving} className="gap-2">
              <Save className="size-4" />
              {saving ? "Menyimpan…" : "Simpan Kursus"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="gap-2">
              <X className="size-4" />
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// ── Course Detail View (Modules + Lessons) ────────────────────

function CourseDetailView({
  course,
  onBack,
  onCourseUpdated,
  tablesExist,
  onCopySql,
  copiedSql,
}: {
  course: LmsCourse;
  onBack: () => void;
  onCourseUpdated: (c: LmsCourse) => void;
  tablesExist?: boolean | null;
  onCopySql?: () => void;
  copiedSql?: boolean;
}) {
  const [modules, setModules] = useState<LmsModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [editingModule, setEditingModule] = useState<LmsModule | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadModules();
  }, [course.id]);

  const loadModules = async () => {
    setLoading(true);
    const data = await getModulesAdmin(course.id);
    setModules(data);
    if (data.length > 0 && data[0]?.id) {
      setExpandedModules(new Set([data[0].id]));
    }
    setLoading(false);
  };

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteModule = async (id: string, title: string) => {
    if (!confirm(`Hapus modul "${title}"?`)) return;
    setModules((prev) => prev.filter((m) => m.id !== id));
    const result = await deleteModule(id);
    if (result.success) {
      toast.success("Modul dihapus");
      await loadModules();
    } else {
      toast.error(result.error || "Gagal menghapus");
      await loadModules();
    }
  };

  const handleDeleteLesson = async (id: string, title: string) => {
    if (!confirm(`Hapus pelajaran "${title}"?`)) return;
    setModules((prev) =>
      prev.map((m) => ({
        ...m,
        lessons: (m.lessons || []).filter((l) => l.id !== id),
      })),
    );
    const result = await deleteLesson(id);
    if (result.success) {
      toast.success("Pelajaran dihapus");
      await loadModules();
    } else {
      toast.error(result.error || "Gagal menghapus");
      await loadModules();
    }
  };

  const contentTypeIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      video: <Video className="size-3.5 text-blue-500" />,
      article: <FileText className="size-3.5 text-emerald-500" />,
      audio: <Headphones className="size-3.5 text-purple-500" />,
      pdf: <File className="size-3.5 text-orange-500" />,
    };
    return icons[type] || <FileText className="size-3.5" />;
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={onBack} className="gap-2">
          <ChevronRight className="size-4 rotate-180" />
          Kembali
        </Button>
        <div className="text-sm text-muted-foreground">
          Kursus / <span className="text-foreground font-medium">{course.title}</span>
        </div>
        <Badge variant={course.is_published ? "default" : "secondary"} className="ml-auto text-xs">
          {course.is_published ? "Publik" : "Draft"}
        </Badge>
      </div>

      {/* Database Schema Status Warning Banner in Detail View */}
      {tablesExist === false && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-200">
            <Database className="size-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-semibold">Mode Penyimpanan Browser Aktif:</span> Tabel database Supabase <code>lms_lessons</code> belum dibuat di cloud. Link video dan materi Anda tersimpan aman di browser. Jalankan SQL Migrasi agar tersinkronisasi ke cloud.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1.5 border-amber-300 dark:border-amber-700 bg-background/50 hover:bg-background"
              onClick={onCopySql}
            >
              {copiedSql ? (
                <>
                  <CheckCircle2 className="size-3.5 text-green-600" />
                  Tersalin!
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Salin SQL Migrasi
                </>
              )}
            </Button>
            <Button size="sm" variant="default" className="h-7 text-xs gap-1.5" asChild>
              <a
                href="https://supabase.com/dashboard/project/gighhtxqtieuzyxdinnv/sql/new"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="size-3.5" />
                Buka SQL Editor Supabase
              </a>
            </Button>
          </div>
        </div>
      )}

      {/* Module Actions */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <Layers className="size-4 text-primary" />
          Modul & Pelajaran
          <span className="text-muted-foreground text-sm font-normal">
            ({modules.length} modul)
          </span>
        </h3>
        <Button
          id="lms-add-module-btn"
          size="sm"
          onClick={() => {
            setEditingModule(null);
            setShowModuleForm(true);
          }}
          className="gap-2"
        >
          <Plus className="size-4" />
          Tambah Modul
        </Button>
      </div>

      {/* Module Form */}
      {showModuleForm && (
        <ModuleForm
          module={editingModule}
          courseId={course.id}
          sortOrder={modules.length}
          onSave={async (data) => {
            const result = await upsertModule(
              data as LmsModule & { course_id: string; title: string },
            );
            if (result.success) {
              if (result.isLocalFallback) {
                toast.warning("Modul disimpan di browser! (Tabel Supabase belum dibuat)");
              } else {
                toast.success(editingModule ? "Modul diperbarui" : "Modul ditambahkan");
              }
              setShowModuleForm(false);
              setEditingModule(null);
              loadModules();
            } else {
              toast.error(result.error || "Gagal menyimpan");
            }
          }}
          onCancel={() => {
            setShowModuleForm(false);
            setEditingModule(null);
          }}
        />
      )}

      {/* Modules */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <div className="animate-spin size-5 border-2 border-primary border-t-transparent rounded-full mr-2" />
          Memuat modul…
        </div>
      ) : modules.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Layers className="size-8 mx-auto mb-2 opacity-40" />
            <p>Belum ada modul. Tambahkan modul pertama!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {modules.map((mod, mi) => (
            <Card key={mod.id} className="overflow-hidden">
              {/* Module Header */}
              <div
                className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/40 transition-colors"
                onClick={() => toggleModule(mod.id)}
              >
                <GripVertical className="size-4 text-muted-foreground/40 flex-shrink-0" />
                <div className="size-6 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary text-xs font-bold">
                  {mi + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{mod.title}</span>
                    <Badge
                      variant="outline"
                      className={
                        mod.is_published
                          ? "text-green-600 border-green-300 text-[10px]"
                          : "text-muted-foreground border-muted text-[10px]"
                      }
                    >
                      {mod.is_published ? "Publik" : "Draft"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {(mod.lessons || []).length} pelajaran
                  </p>
                </div>
                <div
                  className="flex items-center gap-2 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    id={`lms-edit-module-${mod.id}`}
                    onClick={() => {
                      setEditingModule(mod);
                      setShowModuleForm(true);
                    }}
                  >
                    <Pencil className="size-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs text-destructive"
                    id={`lms-delete-module-${mod.id}`}
                    onClick={() => handleDeleteModule(mod.id, mod.title)}
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
                {expandedModules.has(mod.id) ? (
                  <ChevronDown className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="size-4 text-muted-foreground" />
                )}
              </div>

              {/* Lessons */}
              {expandedModules.has(mod.id) && (
                <div className="border-t border-border">
                  <LessonList
                    module={mod}
                    courseId={course.id}
                    lessons={mod.lessons || []}
                    onDelete={handleDeleteLesson}
                    onRefresh={loadModules}
                    contentTypeIcon={contentTypeIcon}
                  />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Module Form ───────────────────────────────────────────────

function ModuleForm({
  module,
  courseId,
  sortOrder,
  onSave,
  onCancel,
}: {
  module: LmsModule | null;
  courseId: string;
  sortOrder: number;
  onSave: (data: Partial<LmsModule> & { course_id: string; title: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: module?.id,
    course_id: courseId,
    title: module?.title || "",
    description: module?.description || "",
    sort_order: module?.sort_order ?? sortOrder,
    is_published: module?.is_published ?? false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }
    setSaving(true);
    await onSave(form as Partial<LmsModule> & { course_id: string; title: string });
    setSaving(false);
  };

  return (
    <Card className="border-primary/30 ml-4">
      <CardContent className="pt-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Judul Modul *</label>
              <Input
                id="lms-module-title-input"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Mengenal Luka Batin"
                required
                className="text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Urutan</label>
              <Input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))}
                className="text-sm"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Deskripsi</label>
            <Input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Deskripsi singkat modul ini"
              className="text-sm"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              id="lms-module-published-check"
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
              className="size-4 accent-primary"
            />
            Publikasikan modul
          </label>
          <div className="flex gap-2">
            <Button
              id="lms-save-module-btn"
              type="submit"
              size="sm"
              disabled={saving}
              className="gap-1.5"
            >
              <Save className="size-3.5" />
              {saving ? "Menyimpan…" : "Simpan"}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={onCancel}>
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// ── Lesson List + Lesson Form ─────────────────────────────────

function LessonList({
  module,
  courseId,
  lessons,
  onDelete,
  onRefresh,
  contentTypeIcon,
}: {
  module: LmsModule;
  courseId: string;
  lessons: LmsLesson[];
  onDelete: (id: string, title: string) => void;
  onRefresh: () => void;
  contentTypeIcon: (type: string) => React.ReactNode;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<LmsLesson | null>(null);

  const handleSaveLesson = async (
    data: Partial<LmsLesson> & { module_id: string; course_id: string; title: string },
  ) => {
    const result = await upsertLesson(data);
    if (result.success) {
      if (result.isLocalFallback) {
        toast.warning(
          "Pelajaran disimpan di browser! (Tabel Supabase belum dibuat, klik 'Salin SQL Migrasi' di atas untuk cloud sync)",
          { duration: 5000 },
        );
      } else {
        toast.success(editingLesson ? "Pelajaran diperbarui" : "Pelajaran ditambahkan");
      }
      setShowForm(false);
      setEditingLesson(null);
      onRefresh();
    } else {
      toast.error(result.error || "Gagal menyimpan");
    }
  };

  return (
    <div className="p-3 space-y-2">
      {lessons.map((lesson, li) => (
        <div
          key={lesson.id}
          className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors group"
        >
          <span className="text-xs text-muted-foreground w-5 text-center">{li + 1}</span>
          {contentTypeIcon(lesson.content_type)}
          <span className="flex-1 text-sm truncate">{lesson.title}</span>
          {lesson.video_duration_minutes > 0 && (
            <span className="text-xs text-muted-foreground">
              <Clock className="size-3 inline mr-0.5" />
              {lesson.video_duration_minutes}m
            </span>
          )}
          {lesson.is_preview && (
            <Badge variant="outline" className="text-[10px] text-blue-500 border-blue-300">
              Preview
            </Badge>
          )}
          <Badge
            variant="outline"
            className={
              lesson.is_published ? "text-green-600 border-green-300 text-[10px]" : "text-[10px]"
            }
          >
            {lesson.is_published ? "Publik" : "Draft"}
          </Badge>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-1.5"
              id={`lms-edit-lesson-${lesson.id}`}
              onClick={() => {
                setEditingLesson(lesson);
                setShowForm(true);
              }}
            >
              <Pencil className="size-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-1.5 text-destructive"
              id={`lms-delete-lesson-${lesson.id}`}
              onClick={() => onDelete(lesson.id, lesson.title)}
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        </div>
      ))}

      {/* Add Lesson Button */}
      {!showForm && (
        <Button
          size="sm"
          variant="ghost"
          className="w-full gap-2 border-dashed border border-border text-muted-foreground hover:text-foreground h-8 text-xs"
          id={`lms-add-lesson-${module.id}`}
          onClick={() => {
            setEditingLesson(null);
            setShowForm(true);
          }}
        >
          <Plus className="size-3" />
          Tambah Pelajaran
        </Button>
      )}

      {/* Lesson Form */}
      {showForm && (
        <LessonForm
          lesson={editingLesson}
          moduleId={module.id}
          courseId={courseId}
          sortOrder={lessons.length}
          onSave={handleSaveLesson}
          onCancel={() => {
            setShowForm(false);
            setEditingLesson(null);
          }}
        />
      )}
    </div>
  );
}

function LessonForm({
  lesson,
  moduleId,
  courseId,
  sortOrder,
  onSave,
  onCancel,
}: {
  lesson: LmsLesson | null;
  moduleId: string;
  courseId: string;
  sortOrder: number;
  onSave: (
    data: Partial<LmsLesson> & { module_id: string; course_id: string; title: string },
  ) => Promise<void>;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: lesson?.id,
    module_id: moduleId,
    course_id: courseId,
    title: lesson?.title || "",
    description: lesson?.description || "",
    content_type: lesson?.content_type || "video",
    video_url: lesson?.video_url || "",
    video_duration_minutes: lesson?.video_duration_minutes || 0,
    article_content: lesson?.article_content || "",
    pdf_url: lesson?.pdf_url || "",
    audio_url: lesson?.audio_url || "",
    is_preview: lesson?.is_preview ?? false,
    is_published: lesson?.is_published ?? false,
    sort_order: lesson?.sort_order ?? sortOrder,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Judul pelajaran wajib diisi");
      return;
    }
    setSaving(true);
    await onSave(
      form as Partial<LmsLesson> & { module_id: string; course_id: string; title: string },
    );
    setSaving(false);
  };

  return (
    <Card className="border-primary/20 bg-background/60">
      <CardContent className="pt-3 pb-3">
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">Judul Pelajaran *</label>
              <Input
                id="lms-lesson-title-input"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Apa itu Luka Batin?"
                required
                className="text-xs h-8"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Tipe Konten</label>
              <Select
                value={form.content_type}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, content_type: v as LmsLesson["content_type"] }))
                }
              >
                <SelectTrigger id="lms-lesson-type" className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="video">📹 Video</SelectItem>
                  <SelectItem value="article">📝 Artikel</SelectItem>
                  <SelectItem value="audio">🎧 Audio</SelectItem>
                  <SelectItem value="pdf">📄 PDF</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {form.content_type === "video" && (
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <label className="text-xs font-medium">URL Video (YouTube / link)</label>
                <Input
                  id="lms-lesson-video-url-input"
                  value={form.video_url}
                  onChange={(e) => setForm((f) => ({ ...f, video_url: e.target.value }))}
                  placeholder="https://youtu.be/..."
                  className="text-xs h-8"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Durasi (menit)</label>
                <Input
                  type="number"
                  min={0}
                  value={form.video_duration_minutes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, video_duration_minutes: Number(e.target.value) }))
                  }
                  className="text-xs h-8"
                />
              </div>
            </div>
          )}

          {form.content_type === "audio" && (
            <div className="space-y-1">
              <label className="text-xs font-medium">URL Audio</label>
              <Input
                value={form.audio_url}
                onChange={(e) => setForm((f) => ({ ...f, audio_url: e.target.value }))}
                placeholder="https://..."
                className="text-xs h-8"
              />
            </div>
          )}

          {form.content_type === "pdf" && (
            <div className="space-y-1">
              <label className="text-xs font-medium">URL PDF</label>
              <Input
                value={form.pdf_url}
                onChange={(e) => setForm((f) => ({ ...f, pdf_url: e.target.value }))}
                placeholder="https://..."
                className="text-xs h-8"
              />
            </div>
          )}

          {form.content_type === "article" && (
            <div className="space-y-1">
              <label className="text-xs font-medium">Konten Artikel (HTML)</label>
              <Textarea
                value={form.article_content}
                onChange={(e) => setForm((f) => ({ ...f, article_content: e.target.value }))}
                placeholder="<p>Isi artikel…</p>"
                rows={4}
                className="text-xs"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium">Deskripsi singkat</label>
            <Input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Deskripsi pelajaran ini"
              className="text-xs h-8"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer text-xs">
              <input
                id="lms-lesson-published-check"
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                className="size-3.5 accent-primary"
              />
              Publik
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs">
              <input
                id="lms-lesson-preview-check"
                type="checkbox"
                checked={form.is_preview}
                onChange={(e) => setForm((f) => ({ ...f, is_preview: e.target.checked }))}
                className="size-3.5 accent-blue-500"
              />
              Preview gratis
            </label>
          </div>

          <div className="flex gap-2">
            <Button
              id="lms-save-lesson-btn"
              type="submit"
              size="sm"
              disabled={saving}
              className="gap-1 h-7 text-xs"
            >
              <Save className="size-3" />
              {saving ? "Menyimpan…" : "Simpan"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onCancel}
              className="h-7 text-xs"
            >
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
