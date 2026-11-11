/**
 * Sambutan Manager — Admin Component
 * Kelola video sambutan, audio relaksasi, CTA konsultasi, dan leads prospek grup WA
 * Aldi Wonk Aksan
 */

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Video,
  Plus,
  Trash2,
  Pencil,
  Save,
  RotateCcw,
  ExternalLink,
  Sparkles,
  Headphones,
  Users,
  MessageCircle,
  MoveUp,
  MoveDown,
  Eye,
  Search,
  RefreshCw,
  Upload,
  Loader2,
  CheckCircle2,
  Music,
  EyeOff,
} from "lucide-react";
import {
  getSambutanContent,
  saveSambutanContent,
  resetSambutanContent,
  resetToThreeDefaultVideos,
  formatYouTubeEmbed,
  fetchRemoteSambutanContent,
  type WelcomeVideoItem,
  type WelcomePageContent,
} from "@/lib/sambutan-store";
import { getProspectLeads, type ProspectLead, normalizePhone } from "@/lib/lms-service";
import { uploadAudioFn } from "@/lib/audio-upload";

export function SambutanManager() {
  const [content, setContent] = useState<WelcomePageContent>(getSambutanContent());
  const [activeSubTab, setActiveSubTab] = useState<"videos" | "audio" | "wa" | "leads">("videos");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Modal / Form state for video editing
  const [editingVideo, setEditingVideo] = useState<WelcomeVideoItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Temporary edit fields for video
  const [videoBadge, setVideoBadge] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoDesc, setVideoDesc] = useState("");
  const [videoPoints, setVideoPoints] = useState<string[]>([]);
  const [newPointInput, setNewPointInput] = useState("");

  // Leads state
  const [leads, setLeads] = useState<ProspectLead[]>([]);
  const [searchLead, setSearchLead] = useState("");

  // Audio upload state
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [uploadedAudioInfo, setUploadedAudioInfo] = useState<{
    name: string;
    size: string;
  } | null>(null);

  const handleAudioFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_MB = 35;
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(
        `Ukuran file terlalu besar (${(file.size / (1024 * 1024)).toFixed(1)} MB). Batas maksimal adalah ${MAX_MB} MB.`,
      );
      return;
    }

    try {
      setIsUploadingAudio(true);
      setUploadProgressText(`Membaca file ${file.name}...`);

      // Detect duration if possible
      try {
        const objectUrl = URL.createObjectURL(file);
        const tempAudio = new Audio(objectUrl);
        tempAudio.onloadedmetadata = () => {
          if (tempAudio.duration && !isNaN(tempAudio.duration)) {
            const mins = Math.floor(tempAudio.duration / 60);
            const secs = Math.floor(tempAudio.duration % 60);
            const formattedDuration = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
            setContent((prev) => ({
              ...prev,
              audio: { ...prev.audio, duration: formattedDuration },
            }));
          }
          URL.revokeObjectURL(objectUrl);
        };
      } catch {
        // Duration auto-detect optional
      }

      setUploadProgressText("Mengunggah audio ke server...");

      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const fileBase64 = reader.result as string;
          const res = await uploadAudioFn({
            data: {
              fileName: file.name,
              fileBase64,
              mimeType: file.type,
            },
          });

          if (res.success && res.url) {
            const formattedSize =
              file.size > 1024 * 1024
                ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                : `${Math.round(file.size / 1024)} KB`;

            setUploadedAudioInfo({
              name: file.name,
              size: formattedSize,
            });

            const newContent: WelcomePageContent = {
              ...content,
              audio: {
                ...content.audio,
                audioUrl: res.url,
              },
            };
            setContent(newContent);
            saveSambutanContent(newContent);
            setHasUnsavedChanges(false);
            toast.success("File audio berhasil diunggah!", {
              description: `Audio disimpan sebagai ${res.fileName} dan langsung aktif di halaman /sambutan.`,
            });
          } else {
            toast.error(res.error || "Gagal mengunggah file audio ke server.");
          }
        } catch (uploadErr: any) {
          console.error(uploadErr);
          toast.error("Gagal mengunggah audio: " + (uploadErr?.message || "Terjadi kesalahan"));
        } finally {
          setIsUploadingAudio(false);
          setUploadProgressText("");
          if (audioFileInputRef.current) {
            audioFileInputRef.current.value = "";
          }
        }
      };

      reader.onerror = () => {
        toast.error("Gagal membaca file dari perangkat.");
        setIsUploadingAudio(false);
        setUploadProgressText("");
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      console.error(err);
      toast.error("Terjadi kesalahan saat memproses file audio.");
      setIsUploadingAudio(false);
      setUploadProgressText("");
    }
  };

  // Load content & leads on mount
  useEffect(() => {
    setContent(getSambutanContent());
    setLeads(getProspectLeads());

    fetchRemoteSambutanContent().then((remote) => {
      if (remote) {
        setContent(remote);
      }
    });
  }, []);

  const refreshLeads = () => {
    setLeads(getProspectLeads());
    toast.success("Daftar lead diperbarui");
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await saveSambutanContent(content);
      setHasUnsavedChanges(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      toast.success("Pengaturan WhatsApp & Kata Sandi Berhasil Disimpan!", {
        description: "Semua konfigurasi (termasuk kata sandi & template WhatsApp) langsung aktif dan tersinkronisasi.",
      });
    } catch (err: any) {
      toast.error("Gagal menyimpan pengaturan: " + (err?.message || "Terjadi kesalahan"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      window.confirm(
        "Apakah Anda yakin ingin mengembalikan konten Ruang Sambutan ke setelan default awal?",
      )
    ) {
      const reset = await resetSambutanContent();
      setContent(reset);
      setEditingVideo(null);
      setIsAddingNew(false);
      setHasUnsavedChanges(false);
      toast.info("Konten Ruang Sambutan dikembalikan ke bawaan.");
    }
  };

  const handleLoadThreeDefaultVideos = () => {
    if (
      window.confirm(
        "Terapkan 3 video materi pemulihan rekomendasi Mas Aldi? Konten 3 video terstruktur (Pengantar, Akar Luka, dan Langkah Pulih) akan dimuat untuk halaman /sambutan.",
      )
    ) {
      const updated = resetToThreeDefaultVideos();
      setContent(updated);
      setEditingVideo(null);
      setIsAddingNew(false);
      setHasUnsavedChanges(false);
      toast.success("3 Video Rekomendasi Mas Aldi berhasil diterapkan!", {
        description: "Halaman /sambutan kini memiliki 3 video panduan terstruktur.",
      });
    }
  };

  // ── Video Management Handlers ────────────────────────────────
  const handleStartAddVideo = () => {
    const nextNum = content.videos.length + 1;
    setEditingVideo(null);
    setIsAddingNew(true);
    setVideoBadge(`Video ${nextNum}: Materi Baru`);
    setVideoTitle("");
    setVideoUrl("");
    setVideoDesc("");
    setVideoPoints([
      "Poin penting pertama dari video ini...",
      "Poin penting kedua untuk direnungkan Bunda...",
    ]);
    setNewPointInput("");
  };

  const handleStartEditVideo = (vid: WelcomeVideoItem) => {
    setIsAddingNew(false);
    setEditingVideo(vid);
    setVideoBadge(vid.badge);
    setVideoTitle(vid.title);
    setVideoUrl(vid.videoUrl);
    setVideoDesc(vid.description);
    setVideoPoints(vid.keyPoints ? [...vid.keyPoints] : []);
    setNewPointInput("");
  };

  const handleSaveVideoItem = () => {
    if (!videoTitle.trim()) {
      toast.error("Judul video tidak boleh kosong");
      return;
    }
    if (!videoUrl.trim()) {
      toast.error("Link YouTube video tidak boleh kosong");
      return;
    }

    const cleanedPoints = videoPoints.filter((p) => p.trim().length > 0);

    let updatedVideos: WelcomeVideoItem[];

    if (isAddingNew) {
      const newItem: WelcomeVideoItem = {
        id: `vid-${Date.now()}`,
        badge: videoBadge.trim() || `Video ${content.videos.length + 1}`,
        title: videoTitle.trim(),
        description: videoDesc.trim(),
        videoUrl: videoUrl.trim(),
        keyPoints: cleanedPoints,
      };
      updatedVideos = [...content.videos, newItem];
      toast.success("Video baru berhasil ditambahkan!");
    } else if (editingVideo) {
      updatedVideos = content.videos.map((v) =>
        v.id === editingVideo.id
          ? {
              ...v,
              badge: videoBadge.trim(),
              title: videoTitle.trim(),
              description: videoDesc.trim(),
              videoUrl: videoUrl.trim(),
              keyPoints: cleanedPoints,
            }
          : v,
      );
      toast.success("Perubahan video berhasil diperbarui!");
    } else {
      return;
    }

    const newContent = { ...content, videos: updatedVideos };
    setContent(newContent);
    saveSambutanContent(newContent);
    setEditingVideo(null);
    setIsAddingNew(false);
    setHasUnsavedChanges(false);
  };

  const handleDeleteVideo = (id: string, title: string) => {
    if (content.videos.length <= 1) {
      toast.error("Minimal harus menyisakan 1 video sambutan!");
      return;
    }

    if (window.confirm(`Hapus video "${title}"?`)) {
      const updated = content.videos.filter((v) => v.id !== id);
      const newContent = { ...content, videos: updated };
      setContent(newContent);
      saveSambutanContent(newContent);
      if (editingVideo?.id === id) {
        setEditingVideo(null);
      }
      toast.success("Video telah dihapus dari Ruang Sambutan");
    }
  };

  const handleMoveVideo = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= content.videos.length) return;

    const copy = [...content.videos];
    const temp = copy[index];
    const target = copy[targetIndex];
    if (!temp || !target) return;

    copy[index] = target;
    copy[targetIndex] = temp;

    const newContent = { ...content, videos: copy };
    setContent(newContent);
    saveSambutanContent(newContent);
    toast.success("Urutan video berhasil diubah");
  };

  const handleAddPoint = () => {
    if (!newPointInput.trim()) return;
    setVideoPoints([...videoPoints, newPointInput.trim()]);
    setNewPointInput("");
  };

  const handleRemovePoint = (idx: number) => {
    setVideoPoints(videoPoints.filter((_, i) => i !== idx));
  };

  // Filtered leads
  const filteredLeads = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(searchLead.toLowerCase()) ||
      (l.phone_number || l.phone || "").includes(searchLead),
  );

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#2a171b] via-[#381e23] to-[#1f1217] border border-[#e8737a]/30 shadow-xl text-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#e8737a]/20 text-[#fca5a5]">
              <Sparkles className="size-5" />
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Ruang Sambutan WA Manager
            </h2>
            <Badge className="bg-rose-500/25 text-rose-200 border border-rose-400/30 font-semibold">
              Free Prospect Warmer
            </Badge>
          </div>
          <p className="text-xs text-rose-100/90 max-w-2xl leading-relaxed">
            Kelola video edukasi pembuka, audio relaksasi pereda amarah, dan pantau ibu-ibu
            prospek dari grup WhatsApp yang mengisi buku tamu sebelum diarahkan ke konsultasi.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            asChild
            size="sm"
            className="bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs h-9 shadow-xs font-medium"
          >
            <a href="/sambutan" target="_blank" rel="noreferrer">
              <Eye className="size-3.5 mr-1.5 text-[#fca5a5]" />
              Lihat Halaman Publik
              <ExternalLink className="size-3 ml-1 text-white/80" />
            </a>
          </Button>

          {hasUnsavedChanges && (
            <Button
              onClick={handleSaveAll}
              size="sm"
              disabled={isSaving}
              className={`${
                savedSuccess
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#d85c63] hover:bg-[#c24b52]"
              } text-white text-xs h-9 font-semibold shadow-md shadow-[#d85c63]/25 transition-colors`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                  Menyimpan...
                </>
              ) : savedSuccess ? (
                <>
                  <CheckCircle2 className="size-3.5 mr-1.5" />
                  Tersimpan!
                </>
              ) : (
                <>
                  <Save className="size-3.5 mr-1.5" />
                  Simpan Perubahan
                </>
              )}
            </Button>
          )}

          <Button
            onClick={handleReset}
            variant="ghost"
            size="sm"
            className="text-rose-200/80 hover:text-white hover:bg-white/10 text-xs h-9 font-medium"
            title="Kembalikan ke materi bawaan"
          >
            <RotateCcw className="size-3.5 mr-1" />
            Reset
          </Button>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-border/80 pb-3 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSubTab("videos")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === "videos"
              ? "bg-[#d85c63] text-white shadow-xs"
              : "bg-secondary/70 hover:bg-secondary text-foreground/80 hover:text-foreground border border-border/70"
          }`}
        >
          <Video className="size-4" />
          <span>Video Sambutan ({content.videos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("audio")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === "audio"
              ? "bg-[#d85c63] text-white shadow-xs"
              : "bg-secondary/70 hover:bg-secondary text-foreground/80 hover:text-foreground border border-border/70"
          }`}
        >
          <Headphones className="size-4" />
          <span>Audio Relaksasi Vagus</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("leads")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === "leads"
              ? "bg-[#d85c63] text-white shadow-xs"
              : "bg-secondary/70 hover:bg-secondary text-foreground/80 hover:text-foreground border border-border/70"
          }`}
        >
          <Users className="size-4" />
          <span>Riwayat Kontak ({leads.length})</span>
          {leads.length > 0 && (
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("wa")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSubTab === "wa"
              ? "bg-[#d85c63] text-white shadow-xs"
              : "bg-secondary/70 hover:bg-secondary text-foreground/80 hover:text-foreground border border-border/70"
          }`}
        >
          <MessageCircle className="size-4" />
          <span>Kata Sandi & WhatsApp</span>
        </button>
      </div>

      {/* ── TAB 1: VIDEOS MANAGEMENT ─────────────────────────── */}
      {activeSubTab === "videos" && (
        <div className="space-y-6">
          {/* Header Action */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-foreground tracking-tight">
                Daftar Video Sambutan
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Bunda di halaman /sambutan dapat menonton video ini secara berurutan.
              </p>
            </div>
            {!isAddingNew && !editingVideo && (
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  variant="outline"
                  onClick={handleLoadThreeDefaultVideos}
                  className="border-[#d85c63]/40 text-foreground hover:bg-[#d85c63]/10 text-xs h-9 font-medium"
                >
                  <Sparkles className="size-3.5 mr-1.5 text-[#d85c63]" />
                  Terapkan 3 Video Rekomendasi
                </Button>
                <Button
                  onClick={handleStartAddVideo}
                  className="bg-[#d85c63] hover:bg-[#c24b52] text-white text-xs h-9 font-semibold shadow-xs"
                >
                  <Plus className="size-4 mr-1.5" />
                  Tambah Video Baru
                </Button>
              </div>
            )}
          </div>

          {/* Form Editor Tambah/Edit Video */}
          {(isAddingNew || editingVideo) && (
            <Card className="border-2 border-[#d85c63]/50 bg-card text-card-foreground shadow-lg rounded-xl">
              <CardHeader className="border-b border-border/80 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                      <Video className="size-4 text-[#d85c63]" />
                      {isAddingNew ? "Tambah Video Sambutan Baru" : `Edit Video: ${editingVideo?.badge}`}
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground mt-0.5">
                      Masukkan link YouTube (format biasa, Shorts, atau link pendek) dan poin inti materi.
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingVideo(null);
                    }}
                    className="text-foreground text-xs"
                  >
                    Batal
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Form Inputs */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-foreground block mb-1.5">
                        Badge / Label Video
                      </label>
                      <Input
                        value={videoBadge}
                        onChange={(e) => setVideoBadge(e.target.value)}
                        placeholder="Contoh: Video 1: Pengantar, atau Part 2: Akar Luka"
                        className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground block mb-1.5">
                        Judul Video *
                      </label>
                      <Input
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                        placeholder="Contoh: Bunda, Lelahmu Sangat Valid (Bukan Ibu yang Gagal)"
                        className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground block mb-1.5">
                        Link Video YouTube *
                      </label>
                      <Input
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                        className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                      />
                      <p className="text-[11px] text-muted-foreground mt-1">
                        ✓ Mendukung semua format: link standar YouTube, link pendek (youtu.be), YouTube Shorts, maupun ID 11 karakter.
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-foreground block mb-1.5">
                        Deskripsi / Pengantar Video
                      </label>
                      <Textarea
                        value={videoDesc}
                        onChange={(e) => setVideoDesc(e.target.value)}
                        rows={3}
                        placeholder="Penjelasan singkat apa yang akan dipelajari bunda dari video ini..."
                        className="bg-background border-border text-foreground text-xs focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                      />
                    </div>
                  </div>

                  {/* Right Column: Key Points + YouTube Preview */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-foreground block mb-1.5">
                        Poin-Poin Penting Video (Takeaways)
                      </label>
                      <div className="flex gap-2">
                        <Input
                          value={newPointInput}
                          onChange={(e) => setNewPointInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddPoint();
                            }
                          }}
                          placeholder="Tulis poin penting lalu tekan Tambah..."
                          className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                        />
                        <Button
                          type="button"
                          onClick={handleAddPoint}
                          size="sm"
                          variant="secondary"
                          className="border border-border text-foreground text-xs h-9 shrink-0 font-medium"
                        >
                          <Plus className="size-3.5 mr-1" />
                          Tambah
                        </Button>
                      </div>

                      <div className="space-y-1.5 mt-2.5 max-h-36 overflow-y-auto">
                        {videoPoints.map((pt, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 p-2 rounded-lg bg-secondary/50 border border-border text-xs"
                          >
                            <span className="text-foreground font-medium truncate flex-1">• {pt}</span>
                            <button
                              type="button"
                              onClick={() => handleRemovePoint(idx)}
                              className="text-muted-foreground hover:text-destructive p-1 rounded transition-colors"
                              title="Hapus poin"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Live Preview Embed */}
                    {videoUrl && (
                      <div className="rounded-xl overflow-hidden border border-border bg-muted/40 p-2.5">
                        <span className="text-[11px] font-semibold text-foreground/80 block mb-1">
                          Preview Pemutar YouTube:
                        </span>
                        <div className="aspect-video rounded-lg overflow-hidden bg-black">
                          <iframe
                            src={formatYouTubeEmbed(videoUrl)}
                            title="Preview Video"
                            className="w-full h-full border-none"
                            allowFullScreen
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/80">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingVideo(null);
                    }}
                    className="text-foreground text-xs h-9"
                  >
                    Batal
                  </Button>
                  <Button
                    onClick={handleSaveVideoItem}
                    className="bg-[#d85c63] hover:bg-[#c24b52] text-white text-xs h-9 font-semibold shadow-xs"
                  >
                    <Save className="size-3.5 mr-1.5" />
                    {isAddingNew ? "Simpan Video Baru" : "Simpan Perubahan Video"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* List Kartu Video */}
          <div className="space-y-3">
            {content.videos.map((vid, idx) => (
              <Card
                key={vid.id}
                className="border border-border/80 bg-card hover:border-[#d85c63]/40 transition-all text-card-foreground p-4 sm:p-5 shadow-xs rounded-xl"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left: Thumbnail & Meta */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-28 sm:w-44 aspect-video rounded-lg overflow-hidden bg-black/90 shrink-0 border border-border shadow-xs">
                      <iframe
                        src={formatYouTubeEmbed(vid.videoUrl)}
                        title={vid.title}
                        className="w-full h-full pointer-events-none"
                      />
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800 text-[11px] font-semibold"
                        >
                          {vid.badge}
                        </Badge>
                        <span className="text-[11px] font-mono text-muted-foreground font-medium">
                          Urutan #{idx + 1}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-foreground tracking-tight">
                        {vid.title}
                      </h4>

                      {vid.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {vid.description}
                        </p>
                      )}

                      {vid.keyPoints && vid.keyPoints.length > 0 && (
                        <div className="pt-1">
                          <span className="text-[11px] text-foreground/80 font-semibold block mb-1">
                            Poin Inti ({vid.keyPoints.length}):
                          </span>
                          <ul className="text-xs text-foreground/80 space-y-1">
                            {vid.keyPoints.slice(0, 2).map((kp, kIdx) => (
                              <li key={kIdx} className="flex items-start gap-1.5 truncate">
                                <span className="text-[#d85c63] font-bold shrink-0">•</span>
                                <span className="truncate">{kp}</span>
                              </li>
                            ))}
                            {vid.keyPoints.length > 2 && (
                              <li className="text-xs text-muted-foreground italic pl-3">
                                +{vid.keyPoints.length - 2} poin lainnya...
                              </li>
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex md:flex-col items-center gap-2 self-stretch md:self-auto justify-end border-t md:border-t-0 md:border-l border-border/80 pt-3 md:pt-0 md:pl-4 shrink-0">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={idx === 0}
                        onClick={() => handleMoveVideo(idx, "up")}
                        className="size-8 text-foreground/70 hover:text-foreground border-border hover:bg-secondary disabled:opacity-30"
                        title="Geser Naik"
                      >
                        <MoveUp className="size-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={idx === content.videos.length - 1}
                        onClick={() => handleMoveVideo(idx, "down")}
                        className="size-8 text-foreground/70 hover:text-foreground border-border hover:bg-secondary disabled:opacity-30"
                        title="Geser Turun"
                      >
                        <MoveDown className="size-4" />
                      </Button>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStartEditVideo(vid)}
                      className="border-border hover:bg-secondary text-foreground text-xs h-8.5 px-3 font-semibold shadow-xs"
                    >
                      <Pencil className="size-3 mr-1.5" />
                      Edit Video
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteVideo(vid.id, vid.title)}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-xs h-8.5 px-2.5 font-medium"
                      title="Hapus Video"
                    >
                      <Trash2 className="size-3.5 mr-1" />
                      Hapus
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 2: AUDIO RELAKSASI ───────────────────────────── */}
      {activeSubTab === "audio" && (
        <Card className="border border-border/80 bg-card text-card-foreground shadow-xs rounded-xl">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Headphones className="size-4 text-[#d85c63]" />
              Pengaturan Audio Relaksasi Saraf Vagus
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Audio panduan relaksasi napas yang menenangkan detak jantung dan emosi bunda yang sedang lelah. Anda dapat mengunggah file MP3 rekaman sendiri atau menggunakan link streaming.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Box Upload Audio Sendiri */}
            <div className="rounded-2xl border-2 border-dashed border-[#d85c63]/40 hover:border-[#d85c63] bg-rose-500/[0.03] p-5 sm:p-6 transition-all text-center">
              <input
                ref={audioFileInputRef}
                type="file"
                accept="audio/*,.mp3,.ogg,.wav,.m4a,.aac"
                onChange={handleAudioFileSelect}
                className="hidden"
              />

              <div className="flex flex-col items-center justify-center gap-2.5">
                <div className="size-12 rounded-full bg-[#d85c63]/15 text-[#d85c63] flex items-center justify-center shadow-xs">
                  {isUploadingAudio ? (
                    <Loader2 className="size-6 animate-spin" />
                  ) : (
                    <Upload className="size-6" />
                  )}
                </div>

                <div>
                  <h4 className="text-sm font-bold text-foreground">
                    Unggah File Audio Sendiri (MP3, WAV, OGG, M4A)
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5 max-w-lg mx-auto leading-relaxed">
                    Punya audio panduan relaksasi atau suara rekaman sendiri? Klik tombol di bawah untuk memilih file dari komputer atau HP Bunda/Admin (maksimal 35 MB).
                  </p>
                </div>

                <div className="flex items-center gap-2.5 mt-2 flex-wrap justify-center">
                  <Button
                    type="button"
                    disabled={isUploadingAudio}
                    onClick={() => audioFileInputRef.current?.click()}
                    className="bg-[#d85c63] hover:bg-[#c24b52] text-white text-xs h-9 px-4 font-semibold shadow-xs"
                  >
                    {isUploadingAudio ? (
                      <>
                        <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                        {uploadProgressText || "Sedang Mengunggah..."}
                      </>
                    ) : (
                      <>
                        <Upload className="size-3.5 mr-1.5" />
                        Pilih & Unggah File Audio
                      </>
                    )}
                  </Button>

                  {content.audio.audioUrl && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newContent: WelcomePageContent = {
                          ...content,
                          audio: {
                            ...content.audio,
                            audioUrl: "https://actions.google.com/sounds/v1/nature/stream_water.ogg",
                            duration: "08:00",
                          },
                        };
                        setContent(newContent);
                        saveSambutanContent(newContent);
                        setUploadedAudioInfo(null);
                        setHasUnsavedChanges(false);
                        toast.info("Audio dikembalikan ke Google Sound Library bawaan.");
                      }}
                      className="text-xs h-9 text-muted-foreground hover:text-foreground border-border"
                    >
                      Reset ke Suara Alam Bawaan
                    </Button>
                  )}
                </div>

                {/* Status Badge Audio yang Sedang Aktif */}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/60 w-full justify-center text-xs flex-wrap">
                  <span className="text-muted-foreground font-medium">Sumber Audio Aktif:</span>
                  {content.audio.audioUrl?.startsWith("/uploads/audio/") ? (
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300 font-semibold gap-1 text-[11px] py-0.5">
                      <CheckCircle2 className="size-3 text-emerald-600" />
                      Audio Unggahan Sendiri {uploadedAudioInfo ? `(${uploadedAudioInfo.name} - ${uploadedAudioInfo.size})` : "(Tersimpan di Server)"}
                    </Badge>
                  ) : content.audio.audioUrl?.includes("actions.google.com") ? (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-300 font-medium text-[11px] py-0.5">
                      Google Sound Library (Default)
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-300 font-medium text-[11px] py-0.5">
                      Link URL Eksternal
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Input Data Teks Audio */}
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1.5">
                  Judul Materi Audio
                </label>
                <Input
                  value={content.audio.title}
                  onChange={(e) => {
                    setContent({
                      ...content,
                      audio: { ...content.audio, title: e.target.value },
                    });
                    setHasUnsavedChanges(true);
                  }}
                  className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground block mb-1.5">
                  Deskripsi / Petunjuk untuk Bunda
                </label>
                <Textarea
                  value={content.audio.subtitle}
                  onChange={(e) => {
                    setContent({
                      ...content,
                      audio: { ...content.audio, subtitle: e.target.value },
                    });
                    setHasUnsavedChanges(true);
                  }}
                  rows={3}
                  className="bg-background border-border text-foreground text-xs focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1.5">
                    Link File Audio (URL atau Hasil Unggahan)
                  </label>
                  <Input
                    value={content.audio.audioUrl}
                    onChange={(e) => {
                      setContent({
                        ...content,
                        audio: { ...content.audio, audioUrl: e.target.value },
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="/uploads/audio/... atau https://..."
                    className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    ✓ Otomatis terisi saat mengunggah file di atas, atau bisa ditempel link MP3 eksternal.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-foreground block mb-1.5">
                    Durasi Tampil (Menit:Detik)
                  </label>
                  <Input
                    value={content.audio.duration}
                    onChange={(e) => {
                      setContent({
                        ...content,
                        audio: { ...content.audio, duration: e.target.value },
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="05:00"
                    className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Durasi otomatis terdeteksi saat file diunggah.
                  </p>
                </div>
              </div>

              {/* Audio Live Test Player */}
              <div className="p-4 rounded-xl bg-secondary/40 border border-border space-y-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Music className="size-3.5 text-[#d85c63]" />
                    Uji Dengar Audio (Preview):
                  </span>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {content.audio.duration || "00:00"}
                  </span>
                </div>
                <audio
                  key={content.audio.audioUrl}
                  controls
                  src={content.audio.audioUrl}
                  className="w-full h-10"
                />
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  onClick={handleSaveAll}
                  disabled={isSaving}
                  className={`${
                    savedSuccess
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-[#d85c63] hover:bg-[#c24b52]"
                  } text-white text-xs h-9 font-semibold shadow-xs transition-colors`}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                      Menyimpan...
                    </>
                  ) : savedSuccess ? (
                    <>
                      <CheckCircle2 className="size-3.5 mr-1.5" />
                      Tersimpan!
                    </>
                  ) : (
                    <>
                      <Save className="size-3.5 mr-1.5" />
                      Simpan Pengaturan Audio
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── TAB 3: LEADS BUKU TAMU ───────────────────────────── */}
      {activeSubTab === "leads" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-foreground tracking-tight">
                Leads Buku Tamu Ruang Sambutan
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Daftar ibu-ibu grup yang telah mengisi nama & nomor WhatsApp saat masuk ke /sambutan.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchLead}
                  onChange={(e) => setSearchLead(e.target.value)}
                  placeholder="Cari nama / nomor WA..."
                  className="pl-8 bg-background border-border text-foreground text-xs h-9 w-48 sm:w-60 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                />
              </div>
              <Button
                onClick={refreshLeads}
                variant="outline"
                size="icon"
                className="size-9 border-border text-foreground hover:bg-secondary"
                title="Muat Ulang"
              >
                <RefreshCw className="size-4" />
              </Button>
            </div>
          </div>

          {filteredLeads.length === 0 ? (
            <Card className="border border-border bg-card text-center py-12 text-muted-foreground rounded-xl">
              <Users className="size-10 mx-auto mb-3 text-[#d85c63]/60" />
              <p className="text-sm font-semibold text-foreground">Belum ada leads buku tamu yang tercatat</p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
                Ketika bunda dari grup WhatsApp membuka link /sambutan dan mengisi form nama & WhatsApp, data otomatis masuk ke sini untuk siap di-follow up.
              </p>
            </Card>
          ) : (
            <div className="rounded-xl border border-border overflow-hidden bg-card shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] font-semibold border-b border-border">
                    <tr>
                      <th className="px-4 py-3">Nama Bunda</th>
                      <th className="px-4 py-3">Nomor WhatsApp</th>
                      <th className="px-4 py-3">Waktu Masuk</th>
                      <th className="px-4 py-3">Sumber</th>
                      <th className="px-4 py-3 text-right">Aksi Follow-Up</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-foreground">
                    {filteredLeads.map((lead, idx) => {
                      const rawPhone = lead.phone_number || lead.phone || "";
                      const cleanPhone = normalizePhone(rawPhone);
                      const createdAtStr = lead.created_at || lead.createdAt || new Date().toISOString();
                      const waChatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Halo Bunda ${lead.name}, salam hangat dari Mas Aldi Wonk Aksan. Terima kasih sudah berkunjung ke Ruang Sambutan kami. Bagaimana perasaan Bunda hari ini setelah menyimak video dan audio relaksasinya?`,
                      )}`;

                      return (
                        <tr key={lead.id || `${rawPhone}-${idx}`} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-semibold text-foreground flex items-center gap-2">
                            <span className="size-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#d85c63] flex items-center justify-center text-[10px] font-bold shrink-0">
                              {lead.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="truncate">{lead.name}</span>
                          </td>
                          <td className="px-4 py-3 font-mono text-foreground/80">
                            {rawPhone}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-[11px]">
                            {new Date(createdAtStr).toLocaleString("id-ID", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant="outline"
                              className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300/60 text-[10px] font-medium"
                            >
                              {lead.source}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              asChild
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] h-7.5 px-3 font-semibold shadow-xs"
                            >
                              <a href={waChatUrl} target="_blank" rel="noreferrer">
                                <MessageCircle className="size-3 mr-1" />
                                Chat WhatsApp
                              </a>
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: CTA WHATSAPP KONVERSI ─────────────────────── */}
      {activeSubTab === "wa" && (
        <Card className="border border-border/80 bg-card text-card-foreground shadow-xs rounded-xl">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <MessageCircle className="size-4 text-[#d85c63]" />
              Pengaturan Akses & WhatsApp Konversi
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Kelola kata sandi proteksi halaman /sambutan dan konfigurasi WhatsApp konsultasi privat.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            {/* Password Proteksi Eksklusif */}
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <span className="text-base">🔐</span>
                  <span>Kata Sandi Akses Halaman /sambutan</span>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono border-amber-500/40 text-amber-700 dark:text-amber-300">
                  Akses Terproteksi
                </Badge>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Kata sandi yang harus diketikkan pengunjung saat membuka <code className="text-[#d85c63] font-mono font-semibold">/sambutan</code> agar materi terasa privat & eksklusif bagi anggota grup komunitas (Default: <strong>bangkit</strong>). Pengunjung dapat mengetik menggunakan huruf kecil maupun huruf besar.
              </p>

              <div className="flex items-center gap-2 max-w-md">
                <div className="relative flex-1">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={content.password ?? ""}
                    onChange={(e) => {
                      setContent({
                        ...content,
                        password: e.target.value,
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="bangkit"
                    className="bg-background border-border text-foreground font-mono font-bold text-xs h-9 pr-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 transition-colors"
                    title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setContent({ ...content, password: "bangkit" });
                    setHasUnsavedChanges(true);
                    toast.info("Kata sandi diatur ke bawaan: bangkit (klik Simpan untuk menerapkan)");
                  }}
                  className="text-xs h-9 px-3 shrink-0 border-amber-500/30 hover:bg-amber-500/10 text-foreground"
                  title="Kembalikan kata sandi ke bawaan: bangkit"
                >
                  Reset ke 'bangkit'
                </Button>
              </div>

              <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 pt-0.5">
                <span>Kata sandi aktif yang tersimpan:</span>
                <code className="bg-amber-500/15 text-amber-900 dark:text-amber-200 px-2 py-0.5 rounded font-mono font-bold">
                  {content.password || "bangkit"}
                </code>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Nomor WhatsApp Tujuan (Awali dengan 62)
              </label>
              <Input
                value={content.wa.targetPhone}
                onChange={(e) => {
                  setContent({
                    ...content,
                    wa: { ...content.wa, targetPhone: e.target.value },
                  });
                  setHasUnsavedChanges(true);
                }}
                placeholder="6287858087062"
                className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Label Tombol CTA
              </label>
              <Input
                value={content.wa.ctaText}
                onChange={(e) => {
                  setContent({
                    ...content,
                    wa: { ...content.wa, ctaText: e.target.value },
                  });
                  setHasUnsavedChanges(true);
                }}
                className="bg-background border-border text-foreground text-xs h-9 focus-visible:ring-2 focus-visible:ring-[#d85c63]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Template Pesan WhatsApp
              </label>
              <Textarea
                value={content.wa.messageTemplate}
                onChange={(e) => {
                  setContent({
                    ...content,
                    wa: { ...content.wa, messageTemplate: e.target.value },
                  });
                  setHasUnsavedChanges(true);
                }}
                rows={4}
                className="bg-background border-border text-foreground text-xs focus-visible:ring-2 focus-visible:ring-[#d85c63]"
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                Tip: Gunakan token <code className="text-[#d85c63] bg-rose-50 dark:bg-rose-950/50 px-1.5 py-0.5 rounded font-mono font-semibold">&#123;NAME&#125;</code> untuk otomatis menyisipkan nama bunda yang diisi di form buku tamu.
              </p>
            </div>

            <div className="flex justify-end pt-3">
              <Button
                onClick={handleSaveAll}
                disabled={isSaving}
                className={`${
                  savedSuccess
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-[#d85c63] hover:bg-[#c24b52]"
                } text-white text-xs h-9 font-semibold shadow-xs transition-colors`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                    Menyimpan...
                  </>
                ) : savedSuccess ? (
                  <>
                    <CheckCircle2 className="size-3.5 mr-1.5" />
                    Berhasil Tersimpan!
                  </>
                ) : (
                  <>
                    <Save className="size-3.5 mr-1.5" />
                    Simpan Pengaturan WhatsApp & Kata Sandi
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
