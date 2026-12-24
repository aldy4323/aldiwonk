import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MessageCircle,
  Mail,
  Save,
  Check,
  Copy,
  ExternalLink,
  Info,
  Phone,
  Server,
  Sparkles,
  Send,
  Plus,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Users,
  Radio,
} from "lucide-react";
import { toast } from "sonner";
import { getMarketingConfig, setMarketingConfig, type MarketingConfig } from "@/lib/content-store";
import { cleanWhatsappNumber } from "@/lib/site";
import {
  getEmailSeries,
  saveEmailSeries,
  getEmailBroadcasts,
  getEmailDeliveryLogs,
  type EmailSeriesStep,
  type EmailBroadcastRecord,
  type EmailDeliveryLog,
} from "@/lib/email-series-store";

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  placeholder?: string;
  type?: string;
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
          className="text-sm resize-y font-mono"
          placeholder={placeholder}
        />
      ) : (
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-sm"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

async function adminHeaders(): Promise<Record<string, string>> {
  const session = (await supabase?.auth.getSession())?.data.session;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session?.access_token || ""}`,
  };
}

export function MarketingManager() {
  const [config, setConfig] = useState<MarketingConfig>(() => getMarketingConfig());
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<"whatsapp" | "email">("whatsapp");
  const [emailSubTab, setEmailSubTab] = useState<"smtp" | "series" | "broadcast" | "logs">("smtp");

  // Email Series State
  const [seriesSteps, setSeriesSteps] = useState<EmailSeriesStep[]>(() => getEmailSeries());
  const [seriesSaving, setSeriesSaving] = useState(false);

  // Broadcast State
  const [broadcasts, setBroadcasts] = useState<EmailBroadcastRecord[]>(() => getEmailBroadcasts());
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");
  const [broadcastCtaText, setBroadcastCtaText] = useState("");
  const [broadcastCtaUrl, setBroadcastCtaUrl] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  // SMTP Testing State
  const [isTestingSmtp, setIsTestingSmtp] = useState(false);
  const [testEmailTarget, setTestEmailTarget] = useState("");
  const [isSendingTestMail, setIsSendingTestMail] = useState(false);

  // Delivery Logs
  const [deliveryLogs, setDeliveryLogs] = useState<EmailDeliveryLog[]>(() =>
    getEmailDeliveryLogs(),
  );

  useEffect(() => {
    const handleSeriesUpdate = () => setSeriesSteps(getEmailSeries());
    const handleBroadcastUpdate = () => setBroadcasts(getEmailBroadcasts());
    const handleLogsUpdate = () => setDeliveryLogs(getEmailDeliveryLogs());

    window.addEventListener("email-series-updated", handleSeriesUpdate);
    window.addEventListener("email-broadcasts-updated", handleBroadcastUpdate);
    window.addEventListener("email-logs-updated", handleLogsUpdate);

    return () => {
      window.removeEventListener("email-series-updated", handleSeriesUpdate);
      window.removeEventListener("email-broadcasts-updated", handleBroadcastUpdate);
      window.removeEventListener("email-logs-updated", handleLogsUpdate);
    };
  }, []);

  function handleSave() {
    const cleanedNumber = cleanWhatsappNumber(config.whatsappNumber) || "6287858087062";
    const cleanedCompanion =
      cleanWhatsappNumber(config.companionWhatsappNumber || "") || "6285338351744";
    const cleanedAi = cleanWhatsappNumber(config.aiWhatsappNumber || "") || "6287858087060";
    const updatedConfig = {
      ...config,
      whatsappNumber: cleanedNumber,
      companionWhatsappNumber: cleanedCompanion,
      aiWhatsappNumber: cleanedAi,
    };
    setConfig(updatedConfig);
    setMarketingConfig(updatedConfig);
    setSaved(true);
    toast.success("Konfigurasi Marketing berhasil disimpan!");
    setTimeout(() => setSaved(false), 3000);
  }

  function copyWaLink() {
    const cleanedNumber = cleanWhatsappNumber(config.whatsappNumber);
    const msg = encodeURIComponent(config.waConsultTemplate);
    const link = `https://wa.me/${cleanedNumber}?text=${msg}`;
    navigator.clipboard.writeText(link);
    toast.success("Link WhatsApp konsultasi berhasil dicopy!");
  }

  // Verify SMTP Connection via API
  async function handleTestSmtpConnection() {
    setIsTestingSmtp(true);
    try {
      const res = await fetch("/api/marketing/verify-smtp", {
        method: "POST",
        headers: await adminHeaders(),
        body: JSON.stringify({ config }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Koneksi SMTP Berhasil!");
      } else {
        toast.error(data.message || "Gagal terhubung ke SMTP.");
      }
    } catch (err: any) {
      toast.error(`Error koneksi: ${err?.message || "Kesalahan jaringan"}`);
    } finally {
      setIsTestingSmtp(false);
    }
  }

  // Send Test Email via API
  async function handleSendTestEmail() {
    if (!testEmailTarget.trim()) {
      toast.error("Silakan masukkan alamat email tujuan uji coba!");
      return;
    }
    setIsSendingTestMail(true);
    try {
      const res = await fetch("/api/marketing/test-email", {
        method: "POST",
        headers: await adminHeaders(),
        body: JSON.stringify({ targetEmail: testEmailTarget.trim(), config }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          `Email uji coba berhasil dikirim ke ${testEmailTarget}! Periksa inbox/spam Anda.`,
        );
        setDeliveryLogs(getEmailDeliveryLogs());
      } else {
        toast.error(data.message || data.error || "Gagal mengirim email uji coba.");
      }
    } catch (err: any) {
      toast.error(`Error: ${err?.message}`);
    } finally {
      setIsSendingTestMail(false);
    }
  }

  // Save Email Series Changes
  function handleSaveSeries() {
    setSeriesSaving(true);
    saveEmailSeries(seriesSteps);
    toast.success("Rangkaian Email Series berhasil disimpan!");
    setTimeout(() => setSeriesSaving(false), 800);
  }

  // Add Step to Series
  function handleAddSeriesStep() {
    const nextStepNum = seriesSteps.length + 1;
    const newStep: EmailSeriesStep = {
      id: `step-${Date.now()}`,
      stepNumber: nextStepNum,
      delayDays: nextStepNum === 1 ? 0 : (nextStepNum - 1) * 3,
      title: `Email #${nextStepNum}: Pesan Nurturing Lanjutan`,
      subject: `Insight Pemulihan & Refleksi Batin #${nextStepNum} — Coach Aldi Wonk`,
      bodyContent: `Halo Kak {nama},\n\nSemoga hari ini Kakak senantiasa diberikan ketenangan batin.\n\n[Tulis materi edukasi atau refleksi Kakak di sini...]\n\nHangat,\nAldi Wonk Aksan`,
      isActive: true,
    };
    const updated = [...seriesSteps, newStep];
    setSeriesSteps(updated);
    saveEmailSeries(updated);
    toast.success(`Email #${nextStepNum} berhasil ditambahkan!`);
  }

  // Remove Step from Series
  function handleRemoveSeriesStep(id: string) {
    if (seriesSteps.length <= 1) {
      toast.error("Minimal harus menyisakan 1 email autoresponder.");
      return;
    }
    const updated = seriesSteps
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
    setSeriesSteps(updated);
    saveEmailSeries(updated);
    toast.info("Langkah email berhasil dihapus.");
  }

  // Trigger Mass Broadcast
  async function handleSendBroadcast() {
    if (!broadcastSubject.trim() || !broadcastBody.trim()) {
      toast.error("Subjek dan Isi Pesan broadcast wajib diisi!");
      return;
    }

    const confirmSend = window.confirm(
      `Apakah Anda yakin ingin mengirim broadcast "${broadcastSubject}" ke seluruh daftar kontak leads aktif di database?`,
    );
    if (!confirmSend) return;

    setIsBroadcasting(true);
    try {
      const res = await fetch("/api/marketing/broadcast", {
        method: "POST",
        headers: await adminHeaders(),
        body: JSON.stringify({
          subject: broadcastSubject,
          bodyContent: broadcastBody,
          ctaText: broadcastCtaText.trim() || undefined,
          ctaUrl: broadcastCtaUrl.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Broadcast berhasil dikirim!");
        setBroadcastSubject("");
        setBroadcastBody("");
        setBroadcastCtaText("");
        setBroadcastCtaUrl("");
        setBroadcasts(getEmailBroadcasts());
        setDeliveryLogs(getEmailDeliveryLogs());
      } else {
        toast.error(data.message || "Gagal memproses broadcast.");
      }
    } catch (err: any) {
      toast.error(`Terjadi kesalahan: ${err?.message}`);
    } finally {
      setIsBroadcasting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <MessageCircle className="size-5 text-gold" />
            Marketing & Lead Nurturing Manager
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pusat kendali WhatsApp Marketing dan Sistem Email Marketing Mandiri (Self-Hosted).
          </p>
        </div>
        <Button
          onClick={handleSave}
          size="sm"
          className="bg-gold text-navy hover:bg-gold-soft font-semibold"
        >
          {saved ? <Check className="size-3.5 mr-1.5" /> : <Save className="size-3.5 mr-1.5" />}
          {saved ? "Tersimpan!" : "Simpan Pengaturan"}
        </Button>
      </div>

      {/* Main Tabs */}
      <div className="flex border-b border-border">
        {(["whatsapp", "email"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t
                ? "border-gold text-gold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "whatsapp" ? (
              <>
                <MessageCircle className="size-4" /> WhatsApp Marketing
              </>
            ) : (
              <>
                <Mail className="size-4" /> Email Marketing Mandiri (Self-Hosted)
              </>
            )}
          </button>
        ))}
      </div>

      {/* ── WHATSAPP TAB ── */}
      {tab === "whatsapp" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Phone className="size-4 text-emerald-500" />
                Pengaturan Nomor WhatsApp Resmi (3 Jalur Layanan)
              </CardTitle>
              <CardDescription className="text-xs">
                Format internasional tanpa + (mis: 6287858087062)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="1. Nomor WhatsApp Utama Coach Aldi (Konsultasi, Landing Page & Admin)"
                value={config.whatsappNumber}
                onChange={(v) => setConfig((c) => ({ ...c, whatsappNumber: v }))}
                placeholder="6287858087062"
                hint="Dipakai pada tombol WhatsApp utama, halaman /membership, /membership-offer, /sambutan, dan alert krisis."
              />
              <Field
                label="2. Nomor Pendampingan & Teman Siaga"
                value={config.companionWhatsappNumber || "6285338351744"}
                onChange={(v) => setConfig((c) => ({ ...c, companionWhatsappNumber: v }))}
                placeholder="6285338351744"
                hint="Dipakai pada seluruh jalur Pendampingan, Teman Siaga, dan S.O.S Panik di Ruang Belajar (/belajar)."
              />
              <Field
                label="3. Nomor AI Penggali Akar Luka Batin"
                value={config.aiWhatsappNumber || "6287858087060"}
                onChange={(v) => setConfig((c) => ({ ...c, aiWhatsappNumber: v }))}
                placeholder="6287858087060"
                hint="Dipakai khusus untuk fitur AI Penggali Akar Luka Batin di Ruang Belajar (/belajar)."
              />
              <div className="flex items-start gap-2.5 text-xs text-muted-foreground bg-emerald-950/20 border border-emerald-500/30 rounded-md p-3">
                <Info className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-emerald-300">
                    Otomatis Sinkron Ke Seluruh Halaman
                  </p>
                  <p className="leading-relaxed">
                    Utama:{" "}
                    <code className="bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-300 font-mono">
                      {cleanWhatsappNumber(config.whatsappNumber) || "6287858087062"}
                    </code>{" "}
                    · Teman Siaga:{" "}
                    <code className="bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-300 font-mono">
                      {cleanWhatsappNumber(config.companionWhatsappNumber || "") || "6285338351744"}
                    </code>{" "}
                    · AI Akar Luka:{" "}
                    <code className="bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-300 font-mono">
                      {cleanWhatsappNumber(config.aiWhatsappNumber || "") || "6287858087060"}
                    </code>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageCircle className="size-4 text-emerald-500" />
                Template Pesan — Konsultasi
              </CardTitle>
              <CardDescription className="text-xs">
                Pesan default ketika pengunjung klik tombol "Konsultasi Privat"
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Template Pesan Konsultasi"
                value={config.waConsultTemplate}
                onChange={(v) => setConfig((c) => ({ ...c, waConsultTemplate: v }))}
                multiline
                rows={5}
              />
              <Button variant="outline" size="sm" onClick={copyWaLink} className="text-xs">
                <Copy className="size-3.5 mr-1.5" />
                Copy Link WA Konsultasi
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── EMAIL TAB ── */}
      {tab === "email" && (
        <div className="space-y-6">
          {/* Sub Navigation Bar for Email Marketing */}
          <div className="flex flex-wrap gap-2 border-b border-border pb-3">
            {[
              { id: "smtp", label: "Server SMTP & Pengirim", icon: Server },
              { id: "series", label: "Autoresponder & Email Series", icon: Clock },
              { id: "broadcast", label: "Broadcast (Kirim Massal)", icon: Radio },
              { id: "logs", label: "Log Pengiriman", icon: CheckCircle2 },
            ].map((sub) => {
              const Icon = sub.icon;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setEmailSubTab(sub.id as any)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-all ${
                    emailSubTab === sub.id
                      ? "bg-gold text-navy shadow-sm"
                      : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {sub.label}
                </button>
              );
            })}
          </div>

          {/* 1. SUB-TAB: SMTP / SERVER CONFIG */}
          {emailSubTab === "smtp" && (
            <div className="space-y-6">
              <div className="flex items-start gap-3 rounded-md border border-gold/30 bg-gold/5 p-4 text-xs text-muted-foreground">
                <Info className="size-4 text-gold shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    Sistem Email Marketing Mandiri (Self-Hosted)
                  </p>
                  <p>
                    Anda tidak perlu membayar biaya langganan bulanan ke platform pihak ketiga.
                    Sistem ini mengirimkan email langsung menggunakan protokol SMTP domain atau
                    server VPS Anda dengan kapasitas kontak tak terbatas (unlimited).
                  </p>
                </div>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Server className="size-4 text-gold" />
                    Pilihan Mode Pengiriman Email
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Metode / Provider</label>
                    <Select
                      value={config.emailProvider}
                      onValueChange={(v) =>
                        setConfig((c) => ({
                          ...c,
                          emailProvider: v as MarketingConfig["emailProvider"],
                        }))
                      }
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="self-hosted">
                          🚀 Self-Hosted / Server Sendiri (SMTP VPS / Domain) — Unlimited Kontak
                        </SelectItem>
                        <SelectItem value="brevo">📧 Brevo (ex-Sendinblue) — API Key</SelectItem>
                        <SelectItem value="mailchimp">📧 Mailchimp</SelectItem>
                        <SelectItem value="convertkit">📧 Kit (ConvertKit)</SelectItem>
                        <SelectItem value="none">— Matikan Pengiriman Email —</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {config.emailProvider === "self-hosted" && (
                    <div className="space-y-4 pt-2 border-t border-border">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Host SMTP"
                          value={config.smtpHost || ""}
                          onChange={(v) => setConfig((c) => ({ ...c, smtpHost: v }))}
                          placeholder="mail.aldiwonkaksan.com / smtp.gmail.com"
                          hint="Host mail server Anda"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Field
                            label="Port SMTP"
                            value={String(config.smtpPort || 465)}
                            onChange={(v) =>
                              setConfig((c) => ({ ...c, smtpPort: Number(v) || 465 }))
                            }
                            placeholder="465"
                            hint="Biasanya 465 (SSL) atau 587 (TLS)"
                          />
                          <div className="flex flex-col justify-end pb-2">
                            <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={config.smtpSecure !== false}
                                onChange={(e) =>
                                  setConfig((c) => ({ ...c, smtpSecure: e.target.checked }))
                                }
                                className="rounded"
                              />
                              <span>Gunakan SSL/TLS</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Username / Email SMTP"
                          value={config.smtpUser || ""}
                          onChange={(v) => setConfig((c) => ({ ...c, smtpUser: v }))}
                          placeholder="halo@aldiwonkaksan.com"
                        />
                        <Field
                          label="Password SMTP"
                          type="password"
                          value={config.smtpPass || ""}
                          onChange={(v) => setConfig((c) => ({ ...c, smtpPass: v }))}
                          placeholder="••••••••••••"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Nama Pengirim (Sender Name)"
                          value={config.senderName || "Coach Aldi Wonk Aksan"}
                          onChange={(v) => setConfig((c) => ({ ...c, senderName: v }))}
                          placeholder="Coach Aldi Wonk Aksan"
                        />
                        <Field
                          label="Email Pengirim (Sender Email)"
                          value={config.senderEmail || "halo@aldiwonkaksan.com"}
                          onChange={(v) => setConfig((c) => ({ ...c, senderEmail: v }))}
                          placeholder="halo@aldiwonkaksan.com"
                        />
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleTestSmtpConnection}
                          disabled={isTestingSmtp}
                          className="text-xs border-gold/40 text-gold hover:bg-gold/10"
                        >
                          <Server className="size-3.5 mr-1.5" />
                          {isTestingSmtp ? "Memverifikasi..." : "🔌 Tes Koneksi SMTP"}
                        </Button>
                      </div>

                      {/* Uji Coba Kirim Email Langsung */}
                      <div className="mt-4 p-4 rounded-md bg-secondary/40 border border-border space-y-3">
                        <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Send className="size-3.5 text-gold" /> Uji Coba Kirim Email (Test Send)
                        </label>
                        <p className="text-[11px] text-muted-foreground">
                          Kirimkan email contoh ke alamat email Anda untuk memastikan email masuk ke
                          kotak masuk (inbox).
                        </p>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Masukkan email Anda (contoh: email.anda@gmail.com)"
                            value={testEmailTarget}
                            onChange={(e) => setTestEmailTarget(e.target.value)}
                            className="text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={handleSendTestEmail}
                            disabled={isSendingTestMail}
                            className="bg-gold text-navy hover:bg-gold-soft font-semibold text-xs shrink-0"
                          >
                            {isSendingTestMail ? "Mengirim..." : "Kirim Test Email"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Asset URLs */}
                  <div className="pt-4 border-t border-border space-y-4">
                    <h3 className="text-xs font-semibold text-gold uppercase tracking-wider">
                      Aset Lead Magnet Default (E-Book & Grup WhatsApp)
                    </h3>
                    <Field
                      label="Link Download File E-Book Default"
                      value={config.ebookDownloadUrl || ""}
                      onChange={(v) => setConfig((c) => ({ ...c, ebookDownloadUrl: v }))}
                      placeholder="https://aldiwonkaksan.com/panduan-trauma.pdf"
                      hint="Link ini menggantikan variabel {link_ebook} di template email autoresponder"
                    />
                    <Field
                      label="Link Undangan Grup WhatsApp / Komunitas"
                      value={config.waGroupInviteUrl || ""}
                      onChange={(v) => setConfig((c) => ({ ...c, waGroupInviteUrl: v }))}
                      placeholder="https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo"
                      hint="Link ini otomatis mengupdate seluruh landing page & autoresponder. Anda juga bisa membagikan link pintar https://aldiwonkaksan.com/join-group"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 2. SUB-TAB: EMAIL SERIES DESIGNER */}
          {emailSubTab === "series" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Alur Otomatisasi Email Series (Nurturing Drip Sequence)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Email akan dikirimkan otomatis sesuai selisih hari pendaftaran pengunjung.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddSeriesStep}
                    className="text-xs border-gold/40 text-gold hover:bg-gold/10"
                  >
                    <Plus className="size-3.5 mr-1" /> Tambah Email ke Rangkaian
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveSeries}
                    disabled={seriesSaving}
                    className="bg-gold text-navy hover:bg-gold-soft font-semibold text-xs"
                  >
                    <Save className="size-3.5 mr-1" />
                    {seriesSaving ? "Menyimpan..." : "Simpan Email Series"}
                  </Button>
                </div>
              </div>

              {/* Variable Chips Helper */}
              <div className="p-3 rounded-md bg-secondary/30 border border-border text-xs flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground">Variabel Dinamis:</span>
                {["{nama}", "{email}", "{link_ebook}", "{link_grup}", "{link_konsultasi}"].map(
                  (v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(v);
                        toast.success(`Variabel ${v} berhasil disalin!`);
                      }}
                      className="font-mono bg-card px-2 py-0.5 rounded border border-border text-gold hover:border-gold transition-colors text-[11px]"
                    >
                      {v}
                    </button>
                  ),
                )}
                <span className="text-[10px] text-muted-foreground ml-auto">
                  (Klik untuk copy variabel)
                </span>
              </div>

              {/* Steps List */}
              <div className="space-y-4">
                {seriesSteps.map((step, idx) => (
                  <Card key={step.id} className="border-border">
                    <CardHeader className="pb-3 bg-secondary/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="font-mono text-xs border-gold text-gold"
                          >
                            {step.delayDays === 0
                              ? "Hari ke-0 (Langsung Instan)"
                              : `Hari ke-${step.delayDays}`}
                          </Badge>
                          <CardTitle className="text-sm font-semibold">{step.title}</CardTitle>
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                            <input
                              type="checkbox"
                              checked={step.isActive}
                              onChange={(e) => {
                                const updated = [...seriesSteps];
                                updated[idx].isActive = e.target.checked;
                                setSeriesSteps(updated);
                              }}
                              className="rounded"
                            />
                            <span>{step.isActive ? "Aktif" : "Nonaktif"}</span>
                          </label>
                          {seriesSteps.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveSeriesStep(step.id)}
                              className="text-muted-foreground hover:text-red-400 h-7 w-7 p-0"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <Field
                            label="Subjek Email"
                            value={step.subject}
                            onChange={(v) => {
                              const updated = [...seriesSteps];
                              updated[idx].subject = v;
                              setSeriesSteps(updated);
                            }}
                            placeholder="Subjek email yang menarik..."
                          />
                        </div>
                        <div>
                          <Field
                            label="Jeda Pengiriman (Hari)"
                            type="number"
                            value={String(step.delayDays)}
                            onChange={(v) => {
                              const updated = [...seriesSteps];
                              updated[idx].delayDays = Number(v) || 0;
                              setSeriesSteps(updated);
                            }}
                            placeholder="0"
                            hint="0 = Detik saat daftar"
                          />
                        </div>
                      </div>

                      <Field
                        label="Isi Pesan Email (Teks / Surat Personal)"
                        value={step.bodyContent}
                        onChange={(v) => {
                          const updated = [...seriesSteps];
                          updated[idx].bodyContent = v;
                          setSeriesSteps(updated);
                        }}
                        multiline
                        rows={7}
                      />

                      <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-border">
                        <Field
                          label="Teks Tombol CTA (Opsional)"
                          value={step.ctaText || ""}
                          onChange={(v) => {
                            const updated = [...seriesSteps];
                            updated[idx].ctaText = v;
                            setSeriesSteps(updated);
                          }}
                          placeholder="Unduh Panduan Sekarang"
                        />
                        <Field
                          label="URL Tombol CTA (Opsional)"
                          value={step.ctaUrl || ""}
                          onChange={(v) => {
                            const updated = [...seriesSteps];
                            updated[idx].ctaUrl = v;
                            setSeriesSteps(updated);
                          }}
                          placeholder="{link_ebook} atau https://..."
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 3. SUB-TAB: BROADCAST TOOL */}
          {emailSubTab === "broadcast" && (
            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Radio className="size-4 text-gold" />
                        Buat Email Broadcast Massal
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Kirim pengumuman, refleksi, atau materi baru ke seluruh leads aktif.
                      </CardDescription>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-emerald-500/40 text-emerald-400 text-xs"
                    >
                      ⚡ Unlimited Broadcast
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Field
                    label="Subjek Email Broadcast"
                    value={broadcastSubject}
                    onChange={setBroadcastSubject}
                    placeholder="Contoh: [Penting] Jadwal Webinar Pemulihan Trauma Pekan Ini"
                  />

                  <Field
                    label="Isi Pesan Broadcast"
                    value={broadcastBody}
                    onChange={setBroadcastBody}
                    multiline
                    rows={8}
                    placeholder="Tulis pesan Anda di sini... Gunakan {nama} untuk memanggil nama penerima."
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Teks Tombol Aksi (Opsional)"
                      value={broadcastCtaText}
                      onChange={setBroadcastCtaText}
                      placeholder="Daftar Sekarang →"
                    />
                    <Field
                      label="Link Tombol Aksi (Opsional)"
                      value={broadcastCtaUrl}
                      onChange={setBroadcastCtaUrl}
                      placeholder="https://..."
                    />
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Users className="size-3.5 text-gold" />
                      Email akan dikirimkan ke seluruh alamat email kontak di database Anda.
                    </p>
                    <Button
                      type="button"
                      onClick={handleSendBroadcast}
                      disabled={isBroadcasting}
                      className="bg-gold text-navy hover:bg-gold-soft font-semibold text-xs px-5"
                    >
                      <Send className="size-3.5 mr-1.5" />
                      {isBroadcasting ? "Mengirimkan Broadcast..." : "Kirim Broadcast Sekarang"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Broadcast History */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">
                    Riwayat Broadcast Terakhir
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {broadcasts.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      Belum ada riwayat broadcast yang dikirim.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {broadcasts.map((b) => (
                        <div key={b.id} className="py-3 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-foreground">{b.subject}</p>
                            <p className="text-[11px] text-muted-foreground">
                              Terkirim pada: {new Date(b.sentAt || "").toLocaleString("id-ID")}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className="font-mono text-[11px] text-gold border-gold/40"
                          >
                            {b.recipientsCount} Penerima
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* 4. SUB-TAB: LOGS */}
          {emailSubTab === "logs" && (
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-emerald-400" />
                    Riwayat Pengiriman Email
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Catatan email autoresponder dan broadcast yang telah diproses oleh sistem.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeliveryLogs(getEmailDeliveryLogs())}
                  className="text-xs h-7"
                >
                  <RefreshCw className="size-3 mr-1" /> Muat Ulang
                </Button>
              </CardHeader>
              <CardContent>
                {deliveryLogs.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">
                    Belum ada catatan pengiriman email. Begitu form di landing page disubmit, status
                    pengiriman akan tercatat di sini.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="pb-2 font-medium">Waktu</th>
                          <th className="pb-2 font-medium">Penerima</th>
                          <th className="pb-2 font-medium">Subjek</th>
                          <th className="pb-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {deliveryLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-secondary/20">
                            <td className="py-2.5 text-muted-foreground whitespace-nowrap">
                              {new Date(log.sentAt).toLocaleString("id-ID")}
                            </td>
                            <td className="py-2.5 font-medium text-foreground">
                              {log.recipientName} ({log.recipientEmail})
                            </td>
                            <td className="py-2.5 text-muted-foreground">{log.subject}</td>
                            <td className="py-2.5">
                              {log.status === "sent" ? (
                                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px]">
                                  Terkirim
                                </Badge>
                              ) : (
                                <Badge className="bg-red-500/10 text-red-400 border-red-500/30 text-[10px]">
                                  Gagal: {log.errorMessage || "Error"}
                                </Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
