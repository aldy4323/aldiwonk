import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Palette, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { getActiveTemplate, setActiveTemplate, type TemplateId } from "@/lib/content-store";

interface Template {
  id: TemplateId;
  name: string;
  tagline: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    text: string;
  };
  preview: React.ReactNode;
}

const TEMPLATES: Template[] = [
  {
    id: "navy-authority",
    name: "Navy Authority",
    tagline: "Dark & Premium",
    description:
      "Template default — Navy gelap dengan aksen gold. Kesan profesional, premium, dan penuh otoritas.",
    colors: {
      primary: "#1a2744",
      secondary: "#b8972e",
      accent: "#c9a94d",
      bg: "#0f1a2e",
      text: "#f5f0e8",
    },
    preview: (
      <div className="h-28 rounded-sm overflow-hidden flex flex-col">
        <div className="flex-1 bg-[#0f1a2e] p-3 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 bg-[#c9a94d] rounded-full opacity-80" />
            <div className="h-2 w-28 bg-white/20 rounded-full" />
            <div className="h-1.5 w-20 bg-white/10 rounded-full" />
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-16 bg-[#c9a94d] rounded-sm flex items-center justify-center">
              <span className="text-[6px] font-bold text-[#0f1a2e]">CTA BUTTON</span>
            </div>
            <div className="h-5 w-16 border border-white/30 rounded-sm flex items-center justify-center">
              <span className="text-[6px] text-white/60">Konsultasi</span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "sage-minimal",
    name: "Sage Minimal",
    tagline: "Clean & Natural",
    description:
      "Tema bersih dengan warna sage hijau alami. Cocok untuk kesan terpercaya, organik, dan tenang.",
    colors: {
      primary: "#4a7c59",
      secondary: "#8ab399",
      accent: "#3d6b4a",
      bg: "#f8faf8",
      text: "#1a2e1f",
    },
    preview: (
      <div className="h-28 rounded-sm overflow-hidden flex flex-col">
        <div className="flex-1 bg-[#f8faf8] p-3 flex flex-col justify-between border border-[#d4e8d8]">
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 bg-[#4a7c59] rounded-full opacity-80" />
            <div className="h-2 w-28 bg-[#1a2e1f]/20 rounded-full" />
            <div className="h-1.5 w-20 bg-[#1a2e1f]/10 rounded-full" />
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-16 bg-[#4a7c59] rounded-sm flex items-center justify-center">
              <span className="text-[6px] font-bold text-white">CTA BUTTON</span>
            </div>
            <div className="h-5 w-16 border border-[#4a7c59]/40 rounded-sm flex items-center justify-center">
              <span className="text-[6px] text-[#4a7c59]">Konsultasi</span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "rose-warm",
    name: "Rose Warm",
    tagline: "Warm & Feminine",
    description:
      "Tema hangat dengan rose dan cream. Kesan dekat, empatik, dan ramah — ideal untuk target audiens wanita.",
    colors: {
      primary: "#9b4d6a",
      secondary: "#c47d97",
      accent: "#8b3d5a",
      bg: "#fdf6f0",
      text: "#2d1520",
    },
    preview: (
      <div className="h-28 rounded-sm overflow-hidden flex flex-col">
        <div className="flex-1 bg-[#fdf6f0] p-3 flex flex-col justify-between border border-[#e8c4cf]">
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 bg-[#9b4d6a] rounded-full opacity-80" />
            <div className="h-2 w-28 bg-[#2d1520]/20 rounded-full" />
            <div className="h-1.5 w-20 bg-[#2d1520]/10 rounded-full" />
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-16 bg-[#9b4d6a] rounded-sm flex items-center justify-center">
              <span className="text-[6px] font-bold text-white">CTA BUTTON</span>
            </div>
            <div className="h-5 w-16 border border-[#9b4d6a]/40 rounded-sm flex items-center justify-center">
              <span className="text-[6px] text-[#9b4d6a]">Konsultasi</span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
];

// Apply template CSS variables to <html>
function applyTemplate(id: TemplateId) {
  const root = document.documentElement;
  const t = TEMPLATES.find((t) => t.id === id);
  if (!t) return;

  const map: Record<TemplateId, Record<string, string>> = {
    "navy-authority": {
      "--navy": "217 57% 18%",
      "--navy-soft": "217 50% 22%",
      "--gold": "42 60% 55%",
      "--gold-soft": "42 55% 60%",
      "--ivory": "37 50% 93%",
      "--background": "220 60% 6%",
      "--foreground": "37 50% 93%",
      "--card": "217 55% 12%",
      "--card-foreground": "37 50% 93%",
      "--primary": "42 60% 55%",
      "--primary-foreground": "217 57% 18%",
      "--accent": "42 60% 55%",
      "--accent-foreground": "42 60% 55%",
      "--muted": "217 30% 20%",
      "--muted-foreground": "220 20% 65%",
      "--border": "217 30% 22%",
      "--secondary": "217 40% 15%",
      "--secondary-foreground": "37 50% 93%",
    },
    "sage-minimal": {
      "--navy": "138 25% 30%",
      "--navy-soft": "138 20% 35%",
      "--gold": "138 35% 40%",
      "--gold-soft": "138 30% 45%",
      "--ivory": "138 10% 97%",
      "--background": "138 15% 97%",
      "--foreground": "138 30% 12%",
      "--card": "0 0% 100%",
      "--card-foreground": "138 30% 12%",
      "--primary": "138 35% 40%",
      "--primary-foreground": "0 0% 100%",
      "--accent": "138 35% 40%",
      "--accent-foreground": "138 35% 30%",
      "--muted": "138 15% 92%",
      "--muted-foreground": "138 15% 45%",
      "--border": "138 15% 85%",
      "--secondary": "138 15% 93%",
      "--secondary-foreground": "138 30% 12%",
    },
    "rose-warm": {
      "--navy": "340 42% 38%",
      "--navy-soft": "340 38% 43%",
      "--gold": "340 45% 45%",
      "--gold-soft": "340 40% 50%",
      "--ivory": "30 60% 97%",
      "--background": "30 50% 98%",
      "--foreground": "340 50% 14%",
      "--card": "0 0% 100%",
      "--card-foreground": "340 50% 14%",
      "--primary": "340 45% 45%",
      "--primary-foreground": "0 0% 100%",
      "--accent": "340 45% 45%",
      "--accent-foreground": "340 45% 35%",
      "--muted": "340 20% 93%",
      "--muted-foreground": "340 20% 48%",
      "--border": "340 20% 85%",
      "--secondary": "30 40% 95%",
      "--secondary-foreground": "340 50% 14%",
    },
  };

  const vars = map[id];
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

export function TemplateSelector() {
  const [active, setActive] = useState<TemplateId>(() => getActiveTemplate());
  const [applying, setApplying] = useState<TemplateId | null>(null);

  function handleSelect(id: TemplateId) {
    setApplying(id);
    setTimeout(() => {
      setActive(id);
      setActiveTemplate(id);
      applyTemplate(id);
      setApplying(null);
      toast.success(`Template "${TEMPLATES.find((t) => t.id === id)?.name}" berhasil diterapkan!`);
    }, 500);
  }

  function handlePreview(id: TemplateId) {
    applyTemplate(id);
    toast.info(
      `Preview template "${TEMPLATES.find((t) => t.id === id)?.name}" — klik Terapkan untuk menyimpan.`,
      {
        duration: 3000,
      },
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display text-xl font-semibold flex items-center gap-2">
          <Palette className="size-5 text-accent-foreground" />
          Template Landing Page
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Pilih tema visual landing page. Preview langsung terlihat saat hover. Klik "Terapkan"
          untuk menyimpan pilihan.
        </p>
      </div>

      {/* Template Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {TEMPLATES.map((t) => {
          const isActive = active === t.id;
          const isApplying = applying === t.id;
          return (
            <div
              key={t.id}
              className={`relative rounded-sm border-2 overflow-hidden transition-all duration-200 ${
                isActive
                  ? "border-gold shadow-lg shadow-gold/20 ring-1 ring-gold/30"
                  : "border-border hover:border-gold/40"
              }`}
            >
              {/* Active badge */}
              {isActive && (
                <div className="absolute top-2 right-2 z-10">
                  <Badge className="bg-gold text-navy text-xs font-semibold">
                    <Check className="size-3 mr-1" /> Aktif
                  </Badge>
                </div>
              )}

              {/* Preview */}
              <div className="p-3 bg-secondary/30">{t.preview}</div>

              {/* Info */}
              <div className="p-4 space-y-3 bg-card">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold text-base">{t.name}</h3>
                    <span className="font-mono text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5">
                      {t.tagline}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                {/* Color swatches */}
                <div className="flex gap-1.5">
                  {Object.values(t.colors).map((color, i) => (
                    <div
                      key={i}
                      className="size-5 rounded-full border border-white/20 shadow-sm"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs flex-1"
                    onClick={() => handlePreview(t.id)}
                  >
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    className={`text-xs flex-1 ${
                      isActive
                        ? "bg-secondary text-foreground cursor-default"
                        : "bg-gold text-navy hover:bg-gold-soft"
                    }`}
                    disabled={isActive || applying !== null}
                    onClick={() => handleSelect(t.id)}
                  >
                    {isApplying ? (
                      <>
                        <RefreshCw className="size-3 mr-1 animate-spin" /> Menerapkan...
                      </>
                    ) : isActive ? (
                      <>
                        <Check className="size-3 mr-1" /> Aktif
                      </>
                    ) : (
                      "Terapkan"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Note */}
      <div className="rounded-sm border border-border bg-secondary/40 p-4 text-xs text-muted-foreground space-y-1">
        <p className="font-medium text-foreground">ℹ️ Catatan:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>Template aktif diterapkan secara instan tanpa perlu reload.</li>
          <li>
            Klik <strong>Preview</strong> untuk melihat tampilan sementara, lalu klik{" "}
            <strong>Terapkan</strong> untuk menyimpan.
          </li>
          <li>Pilihan template tersimpan di browser dan akan aktif setiap kali halaman dibuka.</li>
        </ul>
      </div>
    </div>
  );
}
