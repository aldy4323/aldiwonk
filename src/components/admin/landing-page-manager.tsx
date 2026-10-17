import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Globe,
  Sparkles,
  Plus,
  Code,
  Eye,
  ExternalLink,
  Copy,
  Trash2,
  Edit,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileCode,
  SparkleIcon,
  Layers,
  PlusCircle,
  FileText,
  Image as ImageIcon,
  MailCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  fetchLandingPages,
  saveLandingPage,
  deleteLandingPage,
  generateLandingPageFromPrompt,
  generateVisualLandingPageHtml,
  getSignupFormSnippet,
  type LandingPage,
} from "@/lib/landing-page-service";

export function LandingPageManager() {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState<"ai" | "builder" | "code" | "preview">("ai");

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [prompt, setPrompt] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  // Visual Builder Block States (Tribelio style)
  const [builderHeadline, setBuilderHeadline] = useState(
    "Sembuh & Bangkit Dari Luka Batin Perselingkuhan",
  );
  const [builderSubtitle, setBuilderSubtitle] = useState(
    "Pelajari urutan psikologis melepaskan bayangan traumatik dan memulihkan kedaulatan diri Anda bersama Coach Aldi Wonk Aksan (CHt, CI).",
  );
  const [builderBannerUrl, setBuilderBannerUrl] = useState("");
  const [builderShowForm, setBuilderShowForm] = useState(true);
  const [builderFormTitle, setBuilderFormTitle] = useState("Daftar & Dapatkan Panduan Gratis");
  const [builderFormButton, setBuilderFormButton] = useState("Amankan Akses & Unduh Sekarang →");
  const [builderShowBenefits, setBuilderShowBenefits] = useState(true);
  const [builderShowWhatsappCta, setBuilderShowWhatsappCta] = useState(true);

  const handleApplyVisualBuilder = () => {
    const finalTitle = title.trim() || builderHeadline;
    const finalSlug = slug.trim() || "landing-page";
    setTitle(finalTitle);
    setSlug(finalSlug);
    setMetaDescription(metaDescription.trim() || builderSubtitle.slice(0, 150));

    const html = generateVisualLandingPageHtml({
      title: finalTitle,
      slug: finalSlug,
      headline: builderHeadline,
      subheadline: builderSubtitle,
      bannerImageUrl: builderBannerUrl.trim() || undefined,
      showSignupForm: builderShowForm,
      formTitle: builderFormTitle,
      formButtonText: builderFormButton,
      showBenefits: builderShowBenefits,
      showWhatsappCta: builderShowWhatsappCta,
    });

    setHtmlContent(html);
    toast.success("Komponen berhasil disusun dan diterapkan!");
    setActiveFormTab("preview");
  };

  const handleInsertSignupFormSnippet = () => {
    const snippet = getSignupFormSnippet({
      title: title || "Formulir Pendaftaran",
      slug: slug || "landing-page",
      buttonText: "Daftar Sekarang & Amankan Akses →",
    });

    setHtmlContent((prev) => {
      if (prev.includes("</body>")) {
        return prev.replace("</body>", `${snippet}\n</body>`);
      }
      return `${prev}\n\n${snippet}`;
    });
    toast.success("Komponen Form Email Marketing berhasil disisipkan!");
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLandingPages();
      setPages(data);
    } catch (err) {
      toast.error("Gagal memuat daftar landing page");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setPrompt("");
    setMetaDescription("");
    setHtmlContent("");
    setIsPublished(true);
    setActiveFormTab("ai");
    setIsDialogOpen(true);
  };

  const handleOpenEditModal = (page: LandingPage) => {
    setEditingId(page.id);
    setTitle(page.title);
    setSlug(page.slug);
    setPrompt(page.prompt || "");
    setMetaDescription(page.meta_description || "");
    setHtmlContent(page.html_content);
    setIsPublished(page.is_published);
    setActiveFormTab("code");
    setIsDialogOpen(true);
  };

  const handleGenerateAI = () => {
    if (!prompt.trim()) {
      toast.error("Silakan tulis instruksi/prompt AI terlebih dahulu!");
      return;
    }

    toast.info("Generasi landing page dengan AI...");
    const result = generateLandingPageFromPrompt(prompt);
    setTitle(result.title);
    setSlug(result.slug);
    setMetaDescription(result.meta_description);
    setHtmlContent(result.html_content);
    toast.success("Landing page HTML berhasil dibuat oleh AI!");
    setActiveFormTab("preview");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim() || !htmlContent.trim()) {
      toast.error("Judul, Slug URL, dan Kode HTML wajib diisi!");
      return;
    }

    setIsSaving(true);
    try {
      const payload: Partial<LandingPage> & { title: string; slug: string; html_content: string } =
        {
          title,
          slug,
          prompt,
          meta_description: metaDescription,
          html_content: htmlContent,
          is_published: isPublished,
        };
      if (editingId) {
        payload.id = editingId;
      }
      const res = await saveLandingPage(payload);

      if (res.success && res.data) {
        toast.success(
          editingId
            ? "Landing page berhasil diperbarui"
            : "Landing page baru berhasil diterbitkan!",
        );
        setIsDialogOpen(false);
        loadData();
      } else {
        toast.error(res.error || "Gagal menyimpan landing page");
      }
    } catch (err: any) {
      toast.error(err.message || "Terjadi kesalahan saat menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, pageTitle: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus landing page "${pageTitle}"?`)) {
      await deleteLandingPage(id);
      toast.success("Landing page berhasil dihapus");
      loadData();
    }
  };

  const handleCopyLink = (pageSlug: string) => {
    const fullUrl = `${window.location.origin}/${pageSlug}`;
    navigator.clipboard.writeText(fullUrl);
    toast.success(`Link berhasil disalin: ${fullUrl}`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Globe className="size-5 text-gold" /> Landing Page Builder & Generator AI
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Buat dan kelola halaman baru secara instant menggunakan **Prompt AI** atau kode **HTML
            Custom** (contoh: <code className="text-gold">/webinar-lukabatin</code>).
          </p>
        </div>
        <Button
          onClick={handleOpenCreateModal}
          className="bg-gold text-navy hover:bg-gold-soft font-semibold shrink-0"
        >
          <Plus className="size-4 mr-1.5" /> Buat Landing Page Baru
        </Button>
      </div>

      {/* Pages List */}
      {isLoading ? (
        <Card className="p-12 text-center text-muted-foreground">
          <RefreshCw className="size-6 animate-spin mx-auto mb-2 opacity-50" />
          Memuat daftar landing page...
        </Card>
      ) : pages.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground space-y-3">
          <FileCode className="size-10 mx-auto text-gold/60" />
          <h3 className="font-display text-lg font-semibold text-foreground">
            Belum Ada Landing Page Custom
          </h3>
          <p className="text-xs max-w-md mx-auto leading-relaxed">
            Klik tombol di atas untuk membuat landing page baru berbasis Prompt AI atau HTML.
          </p>
          <Button onClick={handleOpenCreateModal} variant="outline" className="mt-2">
            <Sparkles className="size-4 mr-1.5 text-gold" /> Buat Sekarang dengan AI
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4">
          {pages.map((page) => {
            const pageUrl = `/${page.slug}`;
            return (
              <Card key={page.id} className="transition-all hover:border-gold/40">
                <CardContent className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={page.is_published ? "default" : "secondary"}
                        className="text-[10px] font-mono"
                      >
                        {page.is_published ? "🟢 DITERBITKAN" : "⚪ DRAFT"}
                      </Badge>
                      <span className="text-xs font-mono text-gold bg-gold/10 px-2 py-0.5 rounded border border-gold/20 font-semibold">
                        {pageUrl}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold">{page.title}</h3>
                    {page.prompt && (
                      <p className="text-xs text-muted-foreground italic line-clamp-1">
                        Prompt AI: "{page.prompt}"
                      </p>
                    )}
                    <p className="text-[11px] text-muted-foreground font-mono">
                      Diperbarui: {new Date(page.updated_at).toLocaleString("id-ID")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t pt-3 md:border-t-0 md:pt-0">
                    <Button size="sm" variant="outline" onClick={() => handleCopyLink(page.slug)}>
                      <Copy className="size-3.5 mr-1" /> Copy Link
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a href={pageUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="size-3.5 mr-1" /> Buka Halaman
                      </a>
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleOpenEditModal(page)}>
                      <Edit className="size-3.5 mr-1" /> Edit HTML
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(page.id, page.title)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Dialog Editor & Generator */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden bg-card text-foreground">
          <DialogHeader className="p-6 pb-3 border-b border-border">
            <DialogTitle className="font-display text-xl flex items-center gap-2">
              <Sparkles className="size-5 text-gold" />
              {editingId ? "Edit Landing Page" : "Buat Landing Page Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Gunakan **Prompt AI** untuk menyusun landing page otomatis, atau tulis kode **HTML**
              secara manual.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Meta & Route Config */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Judul Halaman (Title)</label>
                <Input
                  placeholder="Contoh: Webinar Sembuh Dari Luka Batin"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground flex items-center justify-between">
                  <span>URL Slug Halaman</span>
                  <span className="text-[10px] text-gold font-mono">
                    domain.com/{slug || "slug"}
                  </span>
                </label>
                <Input
                  placeholder="webinar-lukabatin"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">SEO Meta Description</label>
              <Input
                placeholder="Ringkasan isi halaman untuk Google / WhatsApp Share..."
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
              />
            </div>

            {/* Form Mode Tabs */}
            <Tabs value={activeFormTab} onValueChange={(val) => setActiveFormTab(val as any)}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="ai" className="flex items-center gap-1.5 text-xs">
                  <Sparkles className="size-3.5 text-gold" /> AI Prompt
                </TabsTrigger>
                <TabsTrigger value="builder" className="flex items-center gap-1.5 text-xs">
                  <Layers className="size-3.5 text-gold" /> Visual Builder
                </TabsTrigger>
                <TabsTrigger value="code" className="flex items-center gap-1.5 text-xs">
                  <Code className="size-3.5" /> HTML Editor
                </TabsTrigger>
                <TabsTrigger value="preview" className="flex items-center gap-1.5 text-xs">
                  <Eye className="size-3.5" /> Preview
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: AI Prompt Generator */}
              <TabsContent value="ai" className="space-y-4 pt-4">
                <div className="rounded-lg border border-gold/30 bg-gold/5 p-4 space-y-3">
                  <label className="text-xs font-semibold text-gold flex items-center gap-2">
                    <Sparkles className="size-4" /> Masukkan Instruksi Prompt AI Landing Page
                  </label>
                  <Textarea
                    placeholder="Contoh: Buat landing page webinar gratis 'Sembuh dari Luka Batin Perselingkuhan' tanggal 25 Agustus jam 19.00 WIB. Tampilkan formulir pendaftaran nama, email, nomor WA, poin manfaat, dan tombol konsultasi WA."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                    className="text-xs"
                  />
                  <Button
                    type="button"
                    onClick={handleGenerateAI}
                    className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold text-xs py-2"
                  >
                    ✨ Generate Landing Page & Form dengan AI
                  </Button>
                </div>
              </TabsContent>

              {/* Tab 2: Visual Component Builder (Tribelio Style) */}
              <TabsContent value="builder" className="space-y-4 pt-4">
                <div className="rounded-lg border border-border bg-card p-4 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-border">
                    <div className="flex items-center gap-2">
                      <Layers className="size-4 text-gold" />
                      <span className="text-xs font-semibold">
                        Komponen Halaman (Tribelio Style)
                      </span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      Susun blok dengan mudah
                    </span>
                  </div>

                  {/* Block 1: Headline & Subheadline */}
                  <div className="space-y-3 p-3 rounded-md bg-secondary/30 border border-border">
                    <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                      <FileText className="size-3.5 text-gold" /> Blok Teks: Judul & Subjudul
                    </label>
                    <Input
                      placeholder="Judul Utama Landing Page..."
                      value={builderHeadline}
                      onChange={(e) => setBuilderHeadline(e.target.value)}
                      className="text-xs"
                    />
                    <Textarea
                      placeholder="Subjudul / Penjelasan Singkat..."
                      value={builderSubtitle}
                      onChange={(e) => setBuilderSubtitle(e.target.value)}
                      rows={2}
                      className="text-xs"
                    />
                  </div>

                  {/* Block 2: Media / Banner */}
                  <div className="space-y-2 p-3 rounded-md bg-secondary/30 border border-border">
                    <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                      <ImageIcon className="size-3.5 text-gold" /> Blok Media: URL Gambar Banner
                      (Opsional)
                    </label>
                    <Input
                      placeholder="https://domain.com/banner.jpg (Kosongkan jika tidak memakai gambar)"
                      value={builderBannerUrl}
                      onChange={(e) => setBuilderBannerUrl(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>

                  {/* Block 3: Marketing Signup Form (Autoresponder Integrated) */}
                  <div className="space-y-3 p-3 rounded-md bg-gold/5 border border-gold/40">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-gold flex items-center gap-1.5">
                        <MailCheck className="size-4 text-gold" /> Blok Marketing: Signup Form
                        (Nama, Email, No. HP)
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          checked={builderShowForm}
                          onChange={(e) => setBuilderShowForm(e.target.checked)}
                          className="rounded"
                        />
                        <span>Aktifkan Form</span>
                      </label>
                    </div>
                    {builderShowForm && (
                      <div className="grid gap-2 sm:grid-cols-2 pt-1">
                        <div>
                          <label className="text-[11px] text-muted-foreground">
                            Judul Formulir
                          </label>
                          <Input
                            value={builderFormTitle}
                            onChange={(e) => setBuilderFormTitle(e.target.value)}
                            className="text-xs mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-muted-foreground">
                            Teks Tombol Submit
                          </label>
                          <Input
                            value={builderFormButton}
                            onChange={(e) => setBuilderFormButton(e.target.value)}
                            className="text-xs mt-1"
                          />
                        </div>
                        <p className="text-[11px] text-muted-foreground col-span-2 flex items-center gap-1 text-gold/90">
                          ⚡ Form ini otomatis terhubung ke sistem autoresponder dan email series
                          yang Anda atur di Admin Marketing.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Block 4 & 5: Benefits & WhatsApp CTA */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex items-center gap-2 p-3 rounded-md bg-secondary/30 border border-border text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={builderShowBenefits}
                        onChange={(e) => setBuilderShowBenefits(e.target.checked)}
                        className="rounded"
                      />
                      <span>Tampilkan 3 Poin Manfaat</span>
                    </label>
                    <label className="flex items-center gap-2 p-3 rounded-md bg-secondary/30 border border-border text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={builderShowWhatsappCta}
                        onChange={(e) => setBuilderShowWhatsappCta(e.target.checked)}
                        className="rounded"
                      />
                      <span>Tampilkan CTA Konsultasi WhatsApp</span>
                    </label>
                  </div>

                  <Button
                    type="button"
                    onClick={handleApplyVisualBuilder}
                    className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold text-xs py-2.5"
                  >
                    🎨 Terapkan Komponen ke Landing Page (Lihat Preview)
                  </Button>
                </div>
              </TabsContent>

              {/* Tab 3: HTML Editor */}
              <TabsContent value="code" className="space-y-2 pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    Kode HTML Landing Page
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleInsertSignupFormSnippet}
                    className="text-[11px] h-7 border-gold/40 text-gold hover:bg-gold/10"
                  >
                    <PlusCircle className="size-3 mr-1" /> Sisipkan Form Email Marketing
                  </Button>
                </div>
                <Textarea
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  rows={14}
                  className="font-mono text-xs leading-relaxed bg-slate-950 text-emerald-400 border-slate-800"
                  placeholder="<!DOCTYPE html><html>...</html>"
                />
              </TabsContent>

              {/* Tab 3: Live Preview Sandbox */}
              <TabsContent value="preview" className="pt-4">
                <div className="rounded-lg border border-border overflow-hidden bg-black h-[400px]">
                  <iframe
                    title="Landing Page Live Preview"
                    srcDoc={
                      htmlContent ||
                      "<div style='color:white;padding:20px;'>Belum ada HTML untuk dipreview. Silakan masukkan prompt AI atau kode HTML.</div>"
                    }
                    className="w-full h-full border-0"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <DialogFooter className="p-4 border-t border-border bg-muted/40 flex items-center justify-between sm:justify-between">
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="rounded border-border"
                />
                <span>Terbitkan Langsung (Published)</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
                className="bg-gold text-navy hover:bg-gold-soft font-semibold"
              >
                {isSaving ? "Menyimpan..." : "Simpan & Diterbitkan"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
