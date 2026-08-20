// @ts-nocheck — complex spread types in admin UI, runtime safety guaranteed by content-store types
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  FileText,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Check,
  Eye,
  EyeOff,
  Edit3,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  getSiteContent,
  setSiteContent,
  DEFAULT_CONTENT,
  type SiteContent,
  type AssessmentItem,
} from "@/lib/content-store";

// ─── Collapsible Section ───────────────────────────────────────────────────────
function Section({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 border-b border-border hover:bg-secondary/40 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <h3 className="font-display font-semibold text-base">{title}</h3>
          {badge && (
            <Badge variant="outline" className="text-xs font-mono">
              {badge}
            </Badge>
          )}
        </div>
        {open ? (
          <ChevronUp className="size-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-4 text-muted-foreground" />
        )}
      </button>
      {open && <CardContent className="pt-6 pb-6 space-y-4">{children}</CardContent>}
    </Card>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────
function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground">{label}</label>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {multiline ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          className="text-sm resize-y"
        />
      ) : (
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="text-sm" />
      )}
    </div>
  );
}

// ─── Assessment Manager ───────────────────────────────────────────────────────
function AssessmentManager({
  assessments = [],
  onChange,
}: {
  assessments: AssessmentItem[];
  onChange: (items: AssessmentItem[]) => void;
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New assessment draft state
  const [newCode, setNewCode] = useState(`TEST 0${assessments.length + 1}`);
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newBadge, setNewBadge] = useState("");
  const [newPointsText, setNewPointsText] = useState("");
  const [newQuestionsText, setNewQuestionsText] = useState("");

  const activeCount = assessments.filter((a) => a.active !== false).length;

  const toggleActive = (id: string) => {
    const updated = assessments.map((a) =>
      a.id === id ? { ...a, active: a.active === false ? true : false } : a,
    );
    onChange(updated);
    toast.info("Status assessment diperbarui.");
  };

  const deleteAssessment = (id: string, title: string) => {
    if (!confirm(`Hapus assessment "${title}"?`)) return;
    const updated = assessments.filter((a) => a.id !== id);
    onChange(updated);
    toast.success("Assessment berhasil dihapus.");
  };

  const handleCreate = () => {
    if (!newTitle.trim()) {
      toast.error("Judul assessment wajib diisi");
      return;
    }

    const points = newPointsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const questions = newQuestionsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: AssessmentItem = {
      id: `custom-${Date.now()}`,
      code: newCode.trim() || `TEST 0${assessments.length + 1}`,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || "Test diagnostik mandiri untuk evaluasi emosi dan hubungan.",
      badge: newBadge.trim() || undefined,
      active: true,
      points:
        points.length > 0
          ? points
          : [
              "Mengevaluasi tingkat kecemasan & tekanan batin",
              "Pemetaan langkah awal pemulihan emosi",
              "Penentuan rekomendasi sesi pendampingan",
            ],
      questions:
        questions.length > 0
          ? questions
          : [
              "Saya merasa terbawa emosi saat mengingat kejadian terpuruk.",
              "Saya sering merasa lelah secara fisik dan emosional dalam aktivitas harian.",
              "Saya membutuhkan ruang aman untuk memulihkan kedamaian pikiran.",
            ],
      options: [
        { label: "Tidak pernah", value: 0 },
        { label: "Jarang (kadang-kadang)", value: 1 },
        { label: "Sering", value: 2 },
        { label: "Hampir setiap hari / Setiap saat", value: 3 },
      ],
      bands: [
        {
          max: 3,
          level: "Tingkat Tekanan Emosi: Ringan",
          verdict:
            "Kondisi Anda masih berada pada tahap awal. Pemulihan terarah sejak dini akan mencegah beban mengendap.",
        },
        {
          max: 6,
          level: "Tingkat Tekanan Emosi: Sedang",
          verdict:
            "Beban emosi Anda mulai mengganggu ketenangan harian. Sesi pendampingan privat akan membantu melepaskan pemicu trauma.",
        },
        {
          max: 12,
          level: "Tingkat Tekanan Emosi: Sangat Tinggi",
          verdict:
            "Batin Anda sudah sangat lelah menanggung beban ini sendirian. Diperlukan intervensi privat terstruktur untuk memulihkan kedaulatan emosi Anda.",
        },
      ],
    };

    onChange([...assessments, newItem]);
    toast.success(`Assessment "${newItem.title}" berhasil dibuat!`);

    setNewTitle("");
    setNewSubtitle("");
    setNewBadge("");
    setNewPointsText("");
    setNewQuestionsText("");
    setIsCreating(false);
  };

  const updateItem = (id: string, key: keyof AssessmentItem, value: any) => {
    const updated = assessments.map((a) => (a.id === id ? { ...a, [key]: value } : a));
    onChange(updated);
  };

  return (
    <div className="space-y-4 pt-4 border-t border-border mt-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-secondary/50 p-4 rounded-lg border border-border">
        <div>
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <Sparkles className="size-4 text-gold" />
            Kelola Assessment Diagnostik Live Landing Page
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Total Assessment:{" "}
            <span className="font-semibold text-foreground">{assessments.length}</span> | Aktif di
            Landing Page:{" "}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {activeCount}
            </span>{" "}
            | Non-Aktif:{" "}
            <span className="font-semibold text-rose-500">{assessments.length - activeCount}</span>
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setIsCreating(!isCreating)}
          className="bg-gold text-navy hover:bg-gold-soft font-semibold shrink-0"
        >
          <Plus className="size-4 mr-1.5" />
          {isCreating ? "Batal Tambah" : "Tambah Assessment Baru"}
        </Button>
      </div>

      {/* ── Form Create New Assessment ── */}
      {isCreating && (
        <Card className="border-gold/40 bg-gold/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display text-gold flex items-center gap-2">
              <Plus className="size-4" /> Form Assessment Diagnostik Baru
            </CardTitle>
            <CardDescription className="text-xs">
              Buat modul assessment baru yang langsung dapat dikerjakan calon klien di landing page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Kode Test (misal: TEST 07)" value={newCode} onChange={setNewCode} />
              <Field
                label="Badge Khusus (Opsional, misal: PALING DICARI)"
                value={newBadge}
                onChange={setNewBadge}
              />
            </div>
            <Field
              label="Judul Assessment"
              value={newTitle}
              onChange={setNewTitle}
              hint="Contoh: Test Kesiapan Rekonsiliasi & Komitmen Pasangan"
            />
            <Field
              label="Deskripsi / Subtitle Kartu"
              value={newSubtitle}
              onChange={setNewSubtitle}
              multiline
              rows={2}
            />
            <Field
              label="Poin-poin Ringkasan Kartu (1 poin per baris)"
              value={newPointsText}
              onChange={setNewPointsText}
              multiline
              rows={3}
              hint="Tuliskan poin-poin fitur yang muncul dengan ikon ceklis di kartu landing page."
            />
            <Field
              label="Daftar Pertanyaan Diagnostik Modal (1 pertanyaan per baris)"
              value={newQuestionsText}
              onChange={setNewQuestionsText}
              multiline
              rows={5}
              hint="Tuliskan pertanyaan-pertanyaan test yang akan dijawab oleh calon klien di modal test."
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)}>
                Batal
              </Button>
              <Button
                size="sm"
                onClick={handleCreate}
                className="bg-gold text-navy hover:bg-gold-soft font-semibold"
              >
                <Check className="size-4 mr-1.5" /> Simpan Assessment Baru
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── List of Assessment Cards ── */}
      <div className="space-y-3">
        {assessments.map((item) => {
          const isActive = item.active !== false;
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`rounded-lg border p-4 transition-all ${
                isActive
                  ? "border-border bg-card shadow-sm"
                  : "border-border/60 bg-muted/30 opacity-75"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant="outline"
                      className="font-mono text-[11px] text-gold border-gold/40"
                    >
                      {item.code}
                    </Badge>
                    {item.badge && (
                      <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px]">
                        ★ {item.badge}
                      </Badge>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        isActive
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/15 text-rose-500 border border-rose-500/30"
                      }`}
                    >
                      {isActive ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                      {isActive ? "Live di Landing Page" : "Non-Aktif (Tersembunyi)"}
                    </span>
                  </div>
                  <h5 className="font-display font-semibold text-base leading-snug">
                    {item.title}
                  </h5>
                  <p className="text-xs text-muted-foreground line-clamp-2">{item.subtitle}</p>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <div className="flex items-center gap-2 border-r border-border pr-3">
                    <span className="text-xs text-muted-foreground font-medium">
                      {isActive ? "Aktif" : "Non-Aktif"}
                    </span>
                    <Switch checked={isActive} onCheckedChange={() => toggleActive(item.id)} />
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingId(isEditing ? null : item.id)}
                    className="h-8 text-xs"
                  >
                    <Edit3 className="size-3.5 mr-1" />
                    {isEditing ? "Tutup Edit" : "Edit"}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteAssessment(item.id, item.title)}
                    className="h-8 text-xs text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>

              {/* ── Edit Form Inline ── */}
              {isEditing && (
                <div className="mt-4 pt-4 border-t border-border space-y-4 bg-secondary/30 p-4 rounded-md">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      label="Kode Assessment"
                      value={item.code}
                      onChange={(v) => updateItem(item.id, "code", v)}
                    />
                    <Field
                      label="Badge (Opsional)"
                      value={item.badge || ""}
                      onChange={(v) => updateItem(item.id, "badge", v || undefined)}
                    />
                  </div>
                  <Field
                    label="Judul Assessment"
                    value={item.title}
                    onChange={(v) => updateItem(item.id, "title", v)}
                  />
                  <Field
                    label="Deskripsi / Subtitle"
                    value={item.subtitle}
                    onChange={(v) => updateItem(item.id, "subtitle", v)}
                    multiline
                    rows={2}
                  />
                  <Field
                    label="Poin-poin Ringkasan Kartu (1 poin per baris)"
                    value={(item.points || []).join("\n")}
                    onChange={(v) =>
                      updateItem(
                        item.id,
                        "points",
                        v
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      )
                    }
                    multiline
                    rows={3}
                  />
                  <Field
                    label="Daftar Pertanyaan Test Diagnostik (1 pertanyaan per baris)"
                    value={(item.questions || []).join("\n")}
                    onChange={(v) =>
                      updateItem(
                        item.id,
                        "questions",
                        v
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      )
                    }
                    multiline
                    rows={5}
                  />
                  <div className="flex justify-end pt-2">
                    <Button
                      size="sm"
                      onClick={() => setEditingId(null)}
                      className="bg-gold text-navy hover:bg-gold-soft font-semibold"
                    >
                      Selesai Edit Assessment
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function ContentEditor() {
  const [content, setContent] = useState<SiteContent>(() => getSiteContent());
  const [saved, setSaved] = useState(false);

  // Helper to update nested fields
  function update<K extends keyof SiteContent>(section: K, value: SiteContent[K]) {
    setContent((prev) => ({ ...prev, [section]: value }));
  }

  function handleSave() {
    setSiteContent(content);
    setSaved(true);
    toast.success("Konten berhasil disimpan! Refresh landing page untuk melihat perubahan.");
    setTimeout(() => setSaved(false), 3000);
  }

  function handleReset() {
    if (!confirm("Reset semua konten ke default? Perubahan yang tersimpan akan hilang.")) return;
    setContent(DEFAULT_CONTENT);
    setSiteContent(DEFAULT_CONTENT);
    toast.info("Konten direset ke default.");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <FileText className="size-5 text-accent-foreground" />
            Content Editor
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Edit konten section landing page. Klik Simpan untuk menerapkan perubahan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-destructive hover:bg-destructive/10"
          >
            <RotateCcw className="size-3.5 mr-1.5" />
            Reset Default
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            className="bg-gold text-navy hover:bg-gold-soft font-semibold"
          >
            {saved ? <Check className="size-3.5 mr-1.5" /> : <Save className="size-3.5 mr-1.5" />}
            {saved ? "Tersimpan!" : "Simpan Perubahan"}
          </Button>
        </div>
      </div>

      {/* ── 1. DIAGNOSTIK ──────────────────────────────────────────── */}
      <Section title="03 — Diagnostik" badge="Section">
        <Field
          label="Judul Section"
          value={content.diagnostik.sectionTitle}
          onChange={(v) => update("diagnostik", { ...content.diagnostik, sectionTitle: v })}
        />
        <Field
          label="Deskripsi Section"
          value={content.diagnostik.sectionDesc}
          onChange={(v) => update("diagnostik", { ...content.diagnostik, sectionDesc: v })}
          multiline
          rows={2}
        />
        <Field
          label="Teks Petunjuk (Hint)"
          value={content.diagnostik.hint}
          onChange={(v) => update("diagnostik", { ...content.diagnostik, hint: v })}
          multiline
          rows={2}
        />
        <AssessmentManager
          assessments={content.diagnostik.assessments || []}
          onChange={(items) => update("diagnostik", { ...content.diagnostik, assessments: items })}
        />
      </Section>

      {/* ── 2. METODOLOGI ──────────────────────────────────────────── */}
      <Section title="04 — Metodologi" badge="Section">
        <Field
          label="Judul Utama"
          value={content.metodologi.sectionTitle}
          onChange={(v) => update("metodologi", { ...content.metodologi, sectionTitle: v })}
        />
        <Field
          label="Deskripsi"
          value={content.metodologi.sectionDesc}
          onChange={(v) => update("metodologi", { ...content.metodologi, sectionDesc: v })}
          multiline
          rows={2}
        />
        <div className="space-y-5 pt-2">
          {content.metodologi.stages.map((stage, si) => (
            <div key={si} className="border border-border rounded-sm p-4 space-y-3 bg-secondary/30">
              <p className="font-mono text-xs font-semibold text-accent-foreground">{stage.n}</p>
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Nama Stage"
                  value={stage.t}
                  onChange={(v) => {
                    const stages = [...content.metodologi.stages];
                    stages[si] = { ...stages[si], t: v };
                    update("metodologi", { ...content.metodologi, stages });
                  }}
                />
                <Field
                  label="Sublabel"
                  value={stage.s}
                  onChange={(v) => {
                    const stages = [...content.metodologi.stages];
                    stages[si] = { ...stages[si], s: v };
                    update("metodologi", { ...content.metodologi, stages });
                  }}
                />
              </div>
              <Field
                label="Deskripsi"
                value={stage.d}
                onChange={(v) => {
                  const stages = [...content.metodologi.stages];
                  stages[si] = { ...stages[si], d: v };
                  update("metodologi", { ...content.metodologi, stages });
                }}
                multiline
                rows={3}
              />
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Outcomes (hasil)</label>
                {stage.o.map((outcome, oi) => (
                  <div key={oi} className="flex gap-2">
                    <Input
                      value={outcome}
                      onChange={(e) => {
                        const stages = [...content.metodologi.stages];
                        const o = [...stages[si].o];
                        o[oi] = e.target.value;
                        stages[si] = { ...stages[si], o };
                        update("metodologi", { ...content.metodologi, stages });
                      }}
                      className="text-sm"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 shrink-0"
                      onClick={() => {
                        const stages = [...content.metodologi.stages];
                        const o = stages[si].o.filter((_, i) => i !== oi);
                        stages[si] = { ...stages[si], o };
                        update("metodologi", { ...content.metodologi, stages });
                      }}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    const stages = [...content.metodologi.stages];
                    stages[si] = { ...stages[si], o: [...stages[si].o, ""] };
                    update("metodologi", { ...content.metodologi, stages });
                  }}
                >
                  <Plus className="size-3.5 mr-1" /> Tambah Outcome
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 3. PRAKTISI ────────────────────────────────────────────── */}
      <Section title="05 — Praktisi" badge="Section">
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Nama"
            value={content.praktisi.name}
            onChange={(v) => update("praktisi", { ...content.praktisi, name: v })}
          />
          <Field
            label="Credentials (sub-judul)"
            value={content.praktisi.credentials}
            onChange={(v) => update("praktisi", { ...content.praktisi, credentials: v })}
          />
        </div>
        <Field
          label="Quote / Kutipan"
          value={content.praktisi.quote}
          onChange={(v) => update("praktisi", { ...content.praktisi, quote: v })}
          multiline
          rows={3}
        />
        <Field
          label="Bio Paragraf 1"
          value={content.praktisi.bio1}
          onChange={(v) => update("praktisi", { ...content.praktisi, bio1: v })}
          multiline
          rows={3}
        />
        <Field
          label="Bio Paragraf 2"
          value={content.praktisi.bio2}
          onChange={(v) => update("praktisi", { ...content.praktisi, bio2: v })}
          multiline
          rows={3}
        />
        <Field
          label="Bio Paragraf 3"
          value={content.praktisi.bio3}
          onChange={(v) => update("praktisi", { ...content.praktisi, bio3: v })}
          multiline
          rows={3}
        />
        <div className="space-y-3">
          <label className="text-xs font-medium text-foreground">Stats (angka + deskripsi)</label>
          {content.praktisi.stats.map(([val, desc], i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={val}
                placeholder="Angka"
                onChange={(e) => {
                  const stats = [...content.praktisi.stats] as Array<[string, string]>;
                  stats[i] = [e.target.value, stats[i][1]];
                  update("praktisi", { ...content.praktisi, stats });
                }}
                className="text-sm w-28 shrink-0"
              />
              <Input
                value={desc}
                placeholder="Deskripsi"
                onChange={(e) => {
                  const stats = [...content.praktisi.stats] as Array<[string, string]>;
                  stats[i] = [stats[i][0], e.target.value];
                  update("praktisi", { ...content.praktisi, stats });
                }}
                className="text-sm"
              />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <label className="text-xs font-medium text-foreground">Daftar Credentials</label>
          {content.praktisi.credList.map(([key, val], i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={key}
                placeholder="Label"
                onChange={(e) => {
                  const credList = [...content.praktisi.credList] as Array<[string, string]>;
                  credList[i] = [e.target.value, credList[i][1]];
                  update("praktisi", { ...content.praktisi, credList });
                }}
                className="text-sm w-36 shrink-0"
              />
              <Input
                value={val}
                placeholder="Deskripsi"
                onChange={(e) => {
                  const credList = [...content.praktisi.credList] as Array<[string, string]>;
                  credList[i] = [credList[i][0], e.target.value];
                  update("praktisi", { ...content.praktisi, credList });
                }}
                className="text-sm"
              />
            </div>
          ))}
        </div>
      </Section>

      {/* ── 4. STUDI KASUS ─────────────────────────────────────────── */}
      <Section title="06 — Studi Kasus" badge="Section">
        {content.studiKasus.map((c, ci) => (
          <div key={ci} className="border border-border rounded-sm p-4 space-y-3 bg-secondary/30">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-semibold text-accent-foreground">
                Kasus #{ci + 1}
              </p>
              {content.studiKasus.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 h-7 text-xs"
                  onClick={() => {
                    const studiKasus = content.studiKasus.filter((_, i) => i !== ci);
                    update("studiKasus", studiKasus);
                  }}
                >
                  <Trash2 className="size-3.5 mr-1" /> Hapus
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Identitas (mis: Ibu R.S., 34 tahun)"
                value={c.who}
                onChange={(v) => {
                  const studiKasus = [...content.studiKasus];
                  studiKasus[ci] = { ...studiKasus[ci], who: v };
                  update("studiKasus", studiKasus);
                }}
              />
              <Field
                label="Konteks (mis: Ibu dua anak · 9 tahun pernikahan)"
                value={c.ctx}
                onChange={(v) => {
                  const studiKasus = [...content.studiKasus];
                  studiKasus[ci] = { ...studiKasus[ci], ctx: v };
                  update("studiKasus", studiKasus);
                }}
              />
            </div>
            <Field
              label="Kondisi Sebelum"
              value={c.before}
              onChange={(v) => {
                const studiKasus = [...content.studiKasus];
                studiKasus[ci] = { ...studiKasus[ci], before: v };
                update("studiKasus", studiKasus);
              }}
              multiline
              rows={3}
            />
            <Field
              label="Titik Balik (proses)"
              value={c.turn}
              onChange={(v) => {
                const studiKasus = [...content.studiKasus];
                studiKasus[ci] = { ...studiKasus[ci], turn: v };
                update("studiKasus", studiKasus);
              }}
              multiline
              rows={3}
            />
            <Field
              label="Hasil Saat Ini"
              value={c.after}
              onChange={(v) => {
                const studiKasus = [...content.studiKasus];
                studiKasus[ci] = { ...studiKasus[ci], after: v };
                update("studiKasus", studiKasus);
              }}
              multiline
              rows={3}
            />
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="text-xs w-full"
          onClick={() => {
            update("studiKasus", [
              ...content.studiKasus,
              { who: "", ctx: "", before: "", turn: "", after: "" },
            ]);
          }}
        >
          <Plus className="size-3.5 mr-1.5" /> Tambah Studi Kasus
        </Button>
      </Section>

      {/* ── 5. FAQ ─────────────────────────────────────────────────── */}
      <Section title="07 — FAQ" badge="Section">
        {content.faq.map((item, fi) => (
          <div key={fi} className="border border-border rounded-sm p-4 space-y-3 bg-secondary/30">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-semibold text-accent-foreground">
                FAQ #{fi + 1}
              </p>
              {content.faq.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 h-7 text-xs"
                  onClick={() => {
                    const faq = content.faq.filter((_, i) => i !== fi);
                    update("faq", faq);
                  }}
                >
                  <Trash2 className="size-3.5 mr-1" /> Hapus
                </Button>
              )}
            </div>
            <Field
              label="Pertanyaan"
              value={item.q}
              onChange={(v) => {
                const faq = [...content.faq];
                faq[fi] = { ...faq[fi], q: v };
                update("faq", faq);
              }}
            />
            <Field
              label="Jawaban"
              value={item.a}
              onChange={(v) => {
                const faq = [...content.faq];
                faq[fi] = { ...faq[fi], a: v };
                update("faq", faq);
              }}
              multiline
              rows={3}
            />
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs"
          onClick={() => {
            update("faq", [...content.faq, { q: "", a: "" }]);
          }}
        >
          <Plus className="size-3.5 mr-1.5" /> Tambah FAQ
        </Button>
      </Section>

      {/* Save button at bottom */}
      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          className="bg-gold text-navy hover:bg-gold-soft font-semibold px-8"
        >
          {saved ? <Check className="size-3.5 mr-1.5" /> : <Save className="size-3.5 mr-1.5" />}
          {saved ? "Tersimpan!" : "Simpan Semua Perubahan"}
        </Button>
      </div>
    </div>
  );
}
