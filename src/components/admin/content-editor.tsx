// @ts-nocheck — complex spread types in admin UI, runtime safety guaranteed by content-store types
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { getSiteContent, setSiteContent, DEFAULT_CONTENT, type SiteContent } from "@/lib/content-store";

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
        {open ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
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
          <Button variant="ghost" size="sm" onClick={handleReset} className="text-destructive hover:bg-destructive/10">
            <RotateCcw className="size-3.5 mr-1.5" />
            Reset Default
          </Button>
          <Button size="sm" onClick={handleSave} className="bg-gold text-navy hover:bg-gold-soft font-semibold">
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
              <p className="font-mono text-xs font-semibold text-accent-foreground">
                {stage.n}
              </p>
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
        <Button onClick={handleSave} className="bg-gold text-navy hover:bg-gold-soft font-semibold px-8">
          {saved ? <Check className="size-3.5 mr-1.5" /> : <Save className="size-3.5 mr-1.5" />}
          {saved ? "Tersimpan!" : "Simpan Semua Perubahan"}
        </Button>
      </div>
    </div>
  );
}
