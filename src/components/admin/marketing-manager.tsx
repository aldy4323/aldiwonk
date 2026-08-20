import { useState } from "react";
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
import { MessageCircle, Mail, Save, Check, Copy, ExternalLink, Info, Phone } from "lucide-react";
import { toast } from "sonner";
import { getMarketingConfig, setMarketingConfig, type MarketingConfig } from "@/lib/content-store";
import { cleanWhatsappNumber } from "@/lib/site";

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  placeholder?: string;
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
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-sm"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

export function MarketingManager() {
  const [config, setConfig] = useState<MarketingConfig>(() => getMarketingConfig());
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<"whatsapp" | "email">("whatsapp");

  function handleSave() {
    const cleanedNumber = cleanWhatsappNumber(config.whatsappNumber);
    const updatedConfig = { ...config, whatsappNumber: cleanedNumber };
    setConfig(updatedConfig);
    setMarketingConfig(updatedConfig);
    setSaved(true);
    toast.success("Konfigurasi WhatsApp Marketing berhasil disimpan!");
    setTimeout(() => setSaved(false), 3000);
  }

  function copyWaLink() {
    const cleanedNumber = cleanWhatsappNumber(config.whatsappNumber);
    const msg = encodeURIComponent(config.waConsultTemplate);
    const link = `https://wa.me/${cleanedNumber}?text=${msg}`;
    navigator.clipboard.writeText(link);
    toast.success("Link WhatsApp konsultasi berhasil dicopy!");
  }

  const emailProviderLinks: Record<string, string> = {
    brevo: "https://app.brevo.com/",
    mailchimp: "https://mailchimp.com/",
    convertkit: "https://app.kit.com/",
    none: "",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <MessageCircle className="size-5 text-accent-foreground" />
            Marketing Manager
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Konfigurasi WhatsApp Marketing dan Email Marketing untuk nurturing leads.
          </p>
        </div>
        <Button
          onClick={handleSave}
          size="sm"
          className="bg-gold text-navy hover:bg-gold-soft font-semibold"
        >
          {saved ? <Check className="size-3.5 mr-1.5" /> : <Save className="size-3.5 mr-1.5" />}
          {saved ? "Tersimpan!" : "Simpan"}
        </Button>
      </div>

      {/* Tabs */}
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
                <Mail className="size-4" /> Email Marketing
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
                Nomor WhatsApp Aktif
              </CardTitle>
              <CardDescription className="text-xs">
                Format internasional tanpa + (mis: 6281271191841)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Nomor WhatsApp (format: 628xxx)"
                value={config.whatsappNumber}
                onChange={(v) => setConfig((c) => ({ ...c, whatsappNumber: v }))}
                placeholder="6281271191841"
                hint="Gunakan format internasional: 62 + nomor tanpa 0 di depan. Contoh: 6281271191841"
              />
              <div className="flex items-start gap-2.5 text-xs text-muted-foreground bg-emerald-950/20 border border-emerald-500/30 rounded-md p-3">
                <Info className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-emerald-300">
                    Otomatis Sinkron Ke Seluruh Landing Page
                  </p>
                  <p className="leading-relaxed">
                    Nomor aktif{" "}
                    <code className="bg-emerald-950 px-1.5 py-0.5 rounded text-emerald-300 font-mono">
                      {cleanWhatsappNumber(config.whatsappNumber) || "Belum diisi"}
                    </code>{" "}
                    ini akan digunakan secara otomatis untuk:
                  </p>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-300">
                    <li>
                      Tombol <strong>"Konsultasi Privat 1-on-1"</strong> (Navbar & Hero Section)
                    </li>
                    <li>
                      Tombol <strong>"Chat Privat via WhatsApp"</strong> (Bottom CTA Section)
                    </li>
                    <li>
                      Tombol pengiriman hasil setelah mengisi{" "}
                      <strong>Form Diagnostik Mandiri</strong>
                    </li>
                  </ul>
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
                Pesan default yang muncul ketika pengunjung klik tombol "Konsultasi Privat"
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Template Pesan Konsultasi"
                value={config.waConsultTemplate}
                onChange={(v) => setConfig((c) => ({ ...c, waConsultTemplate: v }))}
                multiline
                rows={6}
              />
              <Button variant="outline" size="sm" onClick={copyWaLink} className="text-xs">
                <Copy className="size-3.5 mr-1.5" />
                Copy Link WA Konsultasi
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageCircle className="size-4 text-blue-500" />
                Template Pesan — Follow Up CRM
              </CardTitle>
              <CardDescription className="text-xs">
                Template pesan untuk follow up lead dari CRM. Gunakan {"{nama}"}, {"{test}"},{" "}
                {"{hasil}"} sebagai variabel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Field
                label="Template Follow Up"
                value={config.waFollowupTemplate}
                onChange={(v) => setConfig((c) => ({ ...c, waFollowupTemplate: v }))}
                multiline
                rows={7}
                hint="Variabel yang tersedia: {nama} = inisial klien, {test} = jenis test, {hasil} = level hasil diagnosa"
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── EMAIL TAB ── */}
      {tab === "email" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-sm border border-gold/30 bg-gold/5 p-4 text-sm">
            <Info className="size-4 text-gold shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">Email Marketing Integration:</strong> Hubungkan
                dengan provider email marketing untuk otomatis menambahkan leads ke daftar kontak
                Anda.
              </p>
              <p>
                Setiap klien yang menyelesaikan test diagnostik akan otomatis ditambahkan ke daftar
                email (jika fitur ini dikonfigurasi).
              </p>
            </div>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Email Marketing Provider</CardTitle>
              <CardDescription className="text-xs">
                Pilih platform email marketing yang Anda gunakan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Provider</label>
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
                    <SelectItem value="none">— Tidak menggunakan email marketing —</SelectItem>
                    <SelectItem value="brevo">
                      📧 Brevo (ex-Sendinblue) — Gratis s/d 300 email/hari
                    </SelectItem>
                    <SelectItem value="mailchimp">📧 Mailchimp — Gratis s/d 500 kontak</SelectItem>
                    <SelectItem value="convertkit">
                      📧 Kit (ConvertKit) — Terbaik untuk creator
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {config.emailProvider !== "none" && (
                <>
                  <Field
                    label="API Key"
                    value={config.emailApiKey}
                    onChange={(v) => setConfig((c) => ({ ...c, emailApiKey: v }))}
                    placeholder="Masukkan API key dari dashboard provider..."
                    hint="Temukan API key di Settings → API di dashboard provider Anda"
                  />
                  <Field
                    label="List / Audience ID"
                    value={config.emailListId}
                    onChange={(v) => setConfig((c) => ({ ...c, emailListId: v }))}
                    placeholder="ID daftar kontak / audience..."
                    hint="ID list tempat leads akan ditambahkan secara otomatis"
                  />
                  {emailProviderLinks[config.emailProvider] && (
                    <a
                      href={emailProviderLinks[config.emailProvider]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-gold transition-colors"
                    >
                      <ExternalLink className="size-3" />
                      Buka Dashboard {config.emailProvider} →
                    </a>
                  )}
                </>
              )}

              {config.emailProvider === "none" && (
                <div className="rounded-sm border border-border bg-secondary/40 p-4 text-center space-y-2">
                  <Mail className="size-8 text-muted-foreground mx-auto opacity-40" />
                  <p className="text-xs text-muted-foreground">
                    Pilih provider email marketing di atas untuk mengaktifkan integrasi otomatis.
                  </p>
                  <p className="text-[11px] text-muted-foreground/70">
                    Rekomendasi: <strong>Brevo</strong> (gratis hingga 300 email/hari, UI mudah)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
