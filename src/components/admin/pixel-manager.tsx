import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Save, Check, Radio, AlertCircle, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  getPixelConfig,
  setPixelConfig,
  DEFAULT_PIXELS,
  type PixelConfig,
} from "@/lib/content-store";

interface PixelCardProps {
  name: string;
  description: string;
  docsUrl: string;
  color: string;
  icon: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}

function PixelCard({
  name,
  description,
  docsUrl,
  color,
  icon,
  placeholder,
  value,
  onChange,
}: PixelCardProps) {
  const active = value.trim().length > 0;
  return (
    <Card
      className={`border-2 transition-all ${active ? "border-emerald-500/50 bg-emerald-500/5" : "border-border"}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <CardTitle className="text-sm font-semibold">{name}</CardTitle>
              <CardDescription className="text-xs">{description}</CardDescription>
            </div>
          </div>
          <Badge
            variant={active ? "default" : "secondary"}
            className={`text-xs ${active ? "bg-emerald-500 text-white" : ""}`}
          >
            {active ? "✓ Aktif" : "Nonaktif"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="text-sm font-mono"
          />
          {value.trim() && (
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0 text-destructive hover:bg-destructive/10"
              onClick={() => onChange("")}
            >
              Hapus
            </Button>
          )}
        </div>
        <a
          href={docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-gold transition-colors"
        >
          <ExternalLink className="size-3" /> Cara mendapatkan ID ini →
        </a>
      </CardContent>
    </Card>
  );
}

export function PixelManager() {
  const [config, setConfig] = useState<PixelConfig>(() => getPixelConfig());
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setPixelConfig(config);
    setSaved(true);
    toast.success(
      "Konfigurasi pixel berhasil disimpan! Reload halaman untuk mengaktifkan tracking.",
    );
    setTimeout(() => setSaved(false), 3000);
  }

  const activeCount = [config.metaPixelId, config.tiktokPixelId, config.gtmId, config.ga4Id].filter(
    Boolean,
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <Radio className="size-5 text-accent-foreground" />
            Pixel & Tracking Manager
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Integrasikan tracking pixel untuk mengukur performa iklan dan pengunjung. {activeCount}{" "}
            dari 4 pixel aktif.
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

      {/* Info Banner */}
      <div className="flex items-start gap-3 rounded-sm border border-gold/30 bg-gold/5 p-4 text-sm">
        <AlertCircle className="size-4 text-gold shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs text-muted-foreground">
          <p>
            <strong className="text-foreground">Cara kerja:</strong> Masukkan ID pixel Anda di bawah
            ini dan klik Simpan. Script tracking akan otomatis aktif di semua halaman. Tidak perlu
            edit kode apapun.
          </p>
          <p>
            Perubahan akan aktif setelah <strong>reload halaman</strong> (bukan reload admin panel,
            tapi halaman utama landing page).
          </p>
        </div>
      </div>

      {/* Pixel Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <PixelCard
            name="Meta (Facebook) Pixel"
            description="Tracking iklan Facebook & Instagram (Dataset ID)"
            docsUrl="https://www.facebook.com/business/help/952192354843755"
            color="blue"
            icon="📘"
            placeholder="e.g. 933226294972662"
            value={config.metaPixelId}
            onChange={(v) => setConfig((c) => ({ ...c, metaPixelId: v }))}
          />
          <div className="rounded-sm border border-border/80 bg-card p-3 space-y-1.5 text-xs">
            <label className="font-semibold text-foreground flex items-center justify-between">
              <span>Meta Test Event Code (Uji Peristiwa)</span>
              {config.metaTestEventCode && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/30"
                >
                  Mode Uji Aktif
                </Badge>
              )}
            </label>
            <p className="text-[11px] text-muted-foreground">
              Sertakan kode ini dari tab <strong>Uji Peristiwa</strong> di Meta Events Manager
              (contoh: <code className="bg-muted px-1 rounded">TEST39112</code>). Kosongkan jika
              sudah selesai uji coba.
            </p>
            <Input
              placeholder="e.g. TEST39112"
              value={config.metaTestEventCode || ""}
              onChange={(e) => setConfig((c) => ({ ...c, metaTestEventCode: e.target.value }))}
              className="h-8 text-xs font-mono"
            />
          </div>
        </div>
        <PixelCard
          name="TikTok Pixel"
          description="Tracking iklan TikTok Ads"
          docsUrl="https://ads.tiktok.com/help/article/get-started-pixel"
          color="black"
          icon="🎵"
          placeholder="e.g. ABCDE123456FGHIJ"
          value={config.tiktokPixelId}
          onChange={(v) => setConfig((c) => ({ ...c, tiktokPixelId: v }))}
        />
        <PixelCard
          name="Google Tag Manager"
          description="Container untuk semua tag & event tracking"
          docsUrl="https://support.google.com/tagmanager/answer/6103696"
          color="blue"
          icon="🏷️"
          placeholder="e.g. GTM-XXXXXXX"
          value={config.gtmId}
          onChange={(v) => setConfig((c) => ({ ...c, gtmId: v }))}
        />
        <PixelCard
          name="Google Analytics 4"
          description="Analitik pengunjung & konversi"
          docsUrl="https://support.google.com/analytics/answer/9539598"
          color="orange"
          icon="📊"
          placeholder="e.g. G-XXXXXXXXXX"
          value={config.ga4Id}
          onChange={(v) => setConfig((c) => ({ ...c, ga4Id: v }))}
        />
      </div>

      {/* Active Summary */}
      {activeCount > 0 && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-medium text-emerald-600 flex items-center gap-2">
              <Check className="size-3.5" />
              {activeCount} pixel aktif:{" "}
              {[
                config.metaPixelId && "Meta Pixel",
                config.tiktokPixelId && "TikTok Pixel",
                config.gtmId && "Google Tag Manager",
                config.ga4Id && "Google Analytics 4",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
