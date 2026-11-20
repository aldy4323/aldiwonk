import { useState, useEffect, lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ShieldCheck,
  Lock,
  MessageCircle,
  MoonStar,
  Smartphone,
  HeartCrack,
  BatteryLow,
  ArrowRight,
  Check,
} from "lucide-react";
import heroCandleDesktopImage from "@/assets/hero-aldi-candle-desktop.jpg";
import heroCandleMobileImage from "@/assets/hero-aldi-candle-mobile.jpg";
import practitionerImage from "@/assets/hero-aldi-new.jpg";
import { toast } from "sonner";
import type { TestId } from "@/components/site/diagnostic";
const DiagnosticDialog = lazy(() =>
  import("@/components/site/diagnostic").then((m) => ({ default: m.DiagnosticDialog })),
);
import { Navbar } from "@/components/site/navbar";
import { getWaConsultLink } from "@/lib/site";
import { useSiteContent, getActiveTemplate, useMarketingConfig } from "@/lib/content-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bangkit Dari Luka Batin Akibat Perselingkuhan — Aldi Wonk Aksan (CHt, CI)" },
      {
        name: "description",
        content:
          "Pendampingan luka batin & hipnoterapi eksklusif pemulihan hati bersama Aldi Wonk Aksan (CHt, CI). Privasi 100% terjamin (NDA Protected).",
      },
      { name: "robots", content: "index, follow, max-snippet:-1, max-image-preview:large" },
      {
        property: "og:title",
        content: "Bangkit Dari Luka Batin Akibat Perselingkuhan — Aldi Wonk Aksan",
      },
      {
        property: "og:description",
        content:
          "Program pemulihan rahasia & privat untuk memutus bayangan pengkhianatan, memulihkan kedaulatan batin, dan memulihkan ketenangan hidup Anda.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://aldiwonkaksan.com/" },
      { property: "og:image", content: "https://aldiwonkaksan.com/logo.png" },
      { property: "og:image:width", content: "512" },
      { property: "og:image:height", content: "512" },
      { property: "og:image:type", content: "image/png" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Bangkit Dari Luka Batin Akibat Perselingkuhan — Aldi Wonk Aksan",
      },
      {
        name: "twitter:description",
        content:
          "Program pemulihan rahasia & privat untuk memutus bayangan pengkhianatan dan memulihkan ketenangan hidup Anda.",
      },
      { name: "twitter:image", content: "https://aldiwonkaksan.com/logo.png" },
    ],
    links: [
      { rel: "canonical", href: "https://aldiwonkaksan.com/" },
      {
        rel: "preload",
        href: heroCandleDesktopImage,
        as: "image",
        imageSrcSet: `${heroCandleMobileImage} 480w, ${heroCandleDesktopImage} 702w`,
        imageSizes: "(max-width: 767px) 100vw, 50vw",
      },
    ],
  }),
  component: Index,
});

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-[0.28em] text-muted-foreground uppercase">
      {children}
    </p>
  );
}

function Index() {
  const [activeTest, setActiveTest] = useState<TestId | null>(null);
  const content = useSiteContent();
  const marketingConfig = useMarketingConfig();
  const waConsultLink = getWaConsultLink(undefined, marketingConfig);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: (content.faq || []).map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const handleWaConsultClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const freshLink = getWaConsultLink(undefined, marketingConfig);
    window.open(freshLink, "_blank", "noopener,noreferrer");
  };

  const handleOpenDiagnostic = (testId?: TestId) => {
    const activeList = content.diagnostik.assessments?.filter((a) => a.active !== false) || [];
    if (activeList.length === 0) {
      toast.info("Tidak ada assessment diagnostik yang aktif saat ini.");
      return;
    }
    if (testId) {
      const target = content.diagnostik.assessments?.find((a) => a.id === testId);
      if (target && target.active !== false) {
        setActiveTest(testId);
        return;
      }
    }
    if (activeList[0]) {
      setActiveTest(activeList[0].id as TestId);
    }
  };

  useEffect(() => {
    // Apply active template CSS vars
    // Apply active template CSS vars
    const templateId = getActiveTemplate();
    const templateVars: Record<string, Record<string, string>> = {
      "navy-authority": {},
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
    const vars = templateVars[templateId] || {};
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  }, []);

  const scrollToDiagnostik = () => {
    const element = document.getElementById("diagnostik");
    if (element) {
      const yOffset = -76;
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <main id="main-content" className="bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar onOpenDiagnostic={(testId) => setActiveTest(testId ?? "luka-batin")} />
      {/* ============ 1. HERO ============ */}
      <section id="hero" className="relative overflow-hidden bg-navy text-ivory scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-10 sm:gap-14 px-4 sm:px-6 py-12 sm:py-20 md:py-28 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            {/* [Pre-headline] */}
            <p className="inline-flex max-w-full flex-wrap items-center gap-1.5 sm:gap-2 rounded-sm border border-gold/40 px-2.5 sm:px-3 py-1.5 font-mono text-[9px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.2em] text-gold uppercase leading-normal sm:leading-relaxed break-words">
              <Lock aria-hidden="true" className="size-3.5 shrink-0" />{" "}
              <span>RUANG AMAN EXECUTIVE · PRIVASI 100% TERJAGA (NDA PROTECTED)</span>
            </p>

            {/* [Headline H1] */}
            <h1 className="mt-6 sm:mt-8 text-3xl leading-[1.12] sm:leading-[1.08] font-semibold tracking-tight md:text-5xl lg:text-6xl text-balance">
              Bangkit Dari Luka Batin{" "}
              <span className="block text-gold">Akibat Perselingkuhan</span>
            </h1>

            {/* [Sub-headline] */}
            <p className="mt-5 sm:mt-7 max-w-xl text-base leading-relaxed text-ivory/80 md:text-lg">
              Program pemulihan privat & terpadu yang memadukan{" "}
              <strong>Sains Pikiran Bawah Sadar</strong> (Hipnoterapi Terapan) dengan{" "}
              <strong>Executive Emotional Coaching</strong> — dirancang khusus untuk memutus bayangan
              pengkhianatan, mengembalikan ketenangan tidur, serta memulihkan kedaulatan batin &
              reputasi Anda.
            </p>

            {/* [Tombol CTA] */}
            <div className="mt-8 sm:mt-9 flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                onClick={scrollToDiagnostik}
                className="h-11 sm:h-12 bg-gold px-5 sm:px-7 text-sm sm:text-base text-navy hover:bg-gold-soft justify-center"
              >
                Akses Test Diagnostik Mandiri — Gratis{" "}
                <ArrowRight aria-hidden="true" className="size-4 ml-1" />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 sm:h-12 border-ivory/30 bg-transparent px-5 sm:px-7 text-sm sm:text-base text-ivory hover:bg-ivory/10 hover:text-ivory justify-center"
              >
                <a
                  href={waConsultLink}
                  onClick={handleWaConsultClick}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle aria-hidden="true" className="size-4 mr-2" /> Konsultasi Privat
                  1-on-1
                </a>
              </Button>
            </div>
            <p className="mt-3 text-xs text-ivory/60 flex items-center gap-2">
              <span className="inline-block size-1.5 rounded-full bg-gold animate-pulse" />
              <span>Gratis · Butuh ± 2 menit · 100% Rahasia · Tanpa Komitmen</span>
            </p>

            {/* [Trust Bar] */}
            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ivory/15 pt-8 sm:grid-cols-4">
              {[
                ["Emotional Coach", "Pemulihan luka batin & ketenangan"],
                ["CHt · CI", "Hypnotherapist & Instructor"],
                ["C.LC", "Certified Life Coach"],
                ["1.000+ Jam", "Sesi pendampingan"],
              ].map(([a, b]) => (
                <div key={a}>
                  <p className="font-display text-lg text-gold">{a}</p>
                  <p className="text-xs text-ivory/60">{b}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-ivory/55">
              <ShieldCheck aria-hidden="true" className="size-4 text-gold shrink-0" />
              <span>
                Terikat komitmen kerahasiaan (non-disclosure). Cerita Anda berhenti di ruang sesi.
              </span>
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative">
              <div className="absolute -inset-3 border border-gold/25" aria-hidden="true" />
              <picture>
                <source
                  media="(max-width: 767px)"
                  srcSet={heroCandleMobileImage}
                  width={480}
                  height={700}
                />
                <img
                  src={heroCandleDesktopImage}
                  alt="Aldi Wonk Aksan — Founder Teman Move On & Certified Hypnotherapist"
                  width={702}
                  height={1024}
                  fetchPriority="high"
                  loading="eager"
                  decoding="sync"
                  className="relative w-full object-cover"
                />
              </picture>
            </div>
            <p className="mt-6 border-l-2 border-gold pl-4 font-display text-lg leading-snug text-ivory/85 italic">
              “Anda tidak sedang berlebihan. Beban luka batin Anda nyata — dan ketenangan itu bisa
              dipulihkan.”
            </p>
            <p className="mt-2 pl-4 text-xs text-ivory/50">
              — Aldi Wonk Aksan, Founder Teman Move On
            </p>
          </div>
        </div>
      </section>

      {/* ============ 2. EMPATHY & AGITATION ============ */}
      <section
        id="cermin"
        className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 md:py-28 scroll-mt-20"
      >
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>02 — Cermin Kebenaran</Eyebrow>
            <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl text-balance">
              Dari luar Anda terlihat kuat. Di dalam, pikiran Anda tidak pernah benar-benar
              beristirahat.
            </h2>
            <div className="rule-line mt-8 w-24" />
          </div>

          <div className="lg:col-span-8">
            {/* [Card Grid] */}
            <div className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
              {[
                {
                  icon: MoonStar,
                  t: "Overthinking Larut Malam",
                  d: "Jam 1 pagi, semua orang tidur, tapi kepala Anda memutar ulang percakapan, tanggal, dan detail yang tidak pernah Anda minta untuk diingat.",
                },
                {
                  icon: HeartCrack,
                  t: "Dada Sesak Tanpa Aba-aba",
                  d: "Satu nada dering, satu notifikasi, satu nama yang lewat di layar — dan tubuh Anda langsung bereaksi sebelum pikiran sempat menjelaskan.",
                },
                {
                  icon: Smartphone,
                  t: "Dorongan Memeriksa Gadget",
                  d: "Anda sudah berjanji berhenti. Tapi tangan Anda tetap bergerak membuka riwayat chat, lokasi, dan media sosial. Setiap kali, harga diri Anda ikut terkikis.",
                },
                {
                  icon: BatteryLow,
                  t: "Kelelahan Mental Kronis",
                  d: "Anda masih bekerja, masih mengurus anak, masih tersenyum. Tapi rasanya seperti menjalani hidup dengan baterai yang tidak pernah penuh.",
                },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="bg-card p-7">
                  <Icon aria-hidden="true" className="size-5 text-accent" />
                  <h3 className="mt-4 font-display text-xl">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>

            {/* [Reframe Block] */}
            <div className="mt-10 border-l-2 border-accent bg-secondary p-8">
              <Eyebrow>Mengapa “coba ikhlas” tidak pernah cukup</Eyebrow>
              <p className="mt-4 leading-relaxed">
                Nasihat “yang sabar ya”, “ikhlaskan saja”, atau “nanti juga sembuh sendiri” bekerja
                pada level <strong>pikiran sadar</strong> — hanya sekitar 12% dari kapasitas mental
                Anda. Sementara luka pengkhianatan tersimpan di{" "}
                <strong>pikiran bawah sadar</strong>: tempat memori emosional, refleks waspada, dan
                respons tubuh dibentuk.
              </p>
              <p className="mt-4 leading-relaxed">
                Itulah sebabnya Anda bisa <em>tahu</em> harus melepaskan, tapi tetap <em>merasa</em>{" "}
                panik. Bukan karena Anda lemah atau kurang beriman — tetapi karena perintah logika
                tidak pernah sampai ke ruang tempat luka itu disimpan. Waktu tidak begitu saja menghapus
                luka batin; waktu hanya memindahkannya ke tempat yang lebih dalam.
              </p>
              <p className="mt-4 font-display text-xl">
                Yang Anda butuhkan bukan lebih banyak kesabaran. Yang Anda butuhkan adalah{" "}
                <span className="text-accent-foreground underline decoration-accent decoration-2 underline-offset-4">
                  proses pelepasan yang tepat sasaran.
                </span>
              </p>
            </div>

            {/* [Loss Aversion Callout Block] */}
            <div className="mt-6 rounded-sm border border-destructive/30 bg-destructive/5 p-6 text-sm">
              <p className="font-mono text-xs tracking-[0.2em] font-semibold text-destructive uppercase flex items-center gap-2">
                <span>⚠️</span> Dampak Jika Beban Emosi Dibiarkan Berlarut-larut
              </p>
              <ul className="mt-3 space-y-2 text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-destructive font-bold">•</span>
                  <span>
                    <strong>Kelelahan Fisik & Imunitas Drop:</strong> Pikiran bawah sadar bertahan
                    di fase <em>flight-or-fight</em> kronis, memicu migrain, gangguan pencernaan,
                    dan insomnia parah.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive font-bold">•</span>
                  <span>
                    <strong>Pengikisan Harga Diri:</strong> Semakin lama dibiarkan, keyakinan palsu{" "}
                    <em>“saya kurang menarik / saya yang bersalah”</em> semakin tertanam kuat secara
                    otomatis.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive font-bold">•</span>
                  <span>
                    <strong>Suasana Rumah Tegang & Efek ke Anak:</strong> Tanpa disadari, emosi yang
                    tertahan dapat terpancar dalam interaksi harian dan diserap oleh anak-anak.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 3. LEAD MAGNET ============ */}
      <section id="diagnostik" className="bg-navy text-ivory scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="font-mono text-xs tracking-[0.28em] text-gold uppercase">
              03 — Diagnostik Mandiri
            </p>
            <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl text-balance">
              {content.diagnostik.sectionTitle}
            </h2>
            <p className="mt-5 leading-relaxed text-ivory/80">{content.diagnostik.sectionDesc}</p>

            {content.diagnostik.hint && (
              <div className="mt-6 flex items-start gap-3 rounded-lg border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold">
                <span className="text-base shrink-0">💡</span>
                <span>
                  <strong>Petunjuk:</strong> {content.diagnostik.hint}
                </span>
              </div>
            )}
          </div>

          {/* [Card Grid] */}
          {(() => {
            const activeAssessments =
              content.diagnostik.assessments?.filter((a) => a.active !== false) || [];
            if (activeAssessments.length === 0) {
              return (
                <div className="mt-8 rounded-xl border border-ivory/15 bg-navy-soft/60 p-8 text-center text-ivory/70">
                  <p className="font-display text-lg font-semibold text-gold">
                    Assessment Diagnostik Sedang Non-Aktif
                  </p>
                  <p className="mt-2 text-xs text-ivory/50">
                    Saat ini seluruh tes diagnostik sedang dinonaktifkan dari Admin Panel.
                  </p>
                </div>
              );
            }
            return (
              <div className="mt-12 grid gap-6 md:grid-cols-2">
                {activeAssessments.map((t) => (
                  <div
                    key={t.id}
                    className={`group relative flex flex-col justify-between rounded-xl border p-7 sm:p-8 transition-[border-color,box-shadow,background-color] duration-300 ${
                      t.recommended
                        ? "border-gold bg-gradient-to-b from-gold/10 via-navy-soft to-navy-soft shadow-xl shadow-gold/10 ring-1 ring-gold/40"
                        : "border-ivory/15 bg-navy-soft/90 backdrop-blur-sm hover:border-gold/50 hover:shadow-lg hover:shadow-gold/5"
                    }`}
                  >
                    {/* Accent top border highlight line */}
                    <div
                      className={`absolute top-0 inset-x-0 h-1 rounded-t-xl transition-opacity duration-300 ${
                        t.recommended
                          ? "bg-gold opacity-100"
                          : "bg-gold/40 opacity-0 group-hover:opacity-100"
                      }`}
                    />

                    <div>
                      {/* Fixed Height Top Badge Bar (Aligns headers across all cards horizontally) */}
                      <div className="mb-4 flex min-h-[28px] items-center">
                        {t.badge ? (
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-gold shadow-sm shadow-gold/10">
                            <span className="text-gold">★</span> {t.badge}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-ivory/10 bg-ivory/5 px-3 py-1 text-[11px] font-medium tracking-wide text-ivory/50">
                            <span className="inline-block size-1.5 rounded-full bg-gold/60" />{" "}
                            DIAGNOSTIK MANDIRI
                          </div>
                        )}
                      </div>

                      {/* Code & Title */}
                      <p className="font-mono text-xs font-semibold tracking-[0.28em] text-gold uppercase">
                        {t.code}
                      </p>
                      <h3 className="mt-2.5 font-display text-2xl font-semibold leading-snug text-ivory group-hover:text-gold transition-colors duration-200">
                        {t.title}
                      </h3>

                      {/* Subtitle */}
                      <p className="mt-3 text-sm leading-relaxed text-ivory/70">{t.subtitle}</p>

                      {/* Key Indicators / Points */}
                      {t.points && t.points.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-ivory/10">
                          <p className="mb-3 font-mono text-[11px] font-semibold tracking-wider text-gold/80 uppercase">
                            Indikator Diagnostik:
                          </p>
                          <ul className="space-y-2.5">
                            {t.points.map((p, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-3 text-sm text-ivory/85 leading-snug"
                              >
                                <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold border border-gold/30 text-[10px] font-bold">
                                  ✓
                                </div>
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Footer CTA Button */}
                    <div className="mt-8 pt-4">
                      <Button
                        size="lg"
                        onClick={() => handleOpenDiagnostic(t.id)}
                        className={`w-full h-11 text-sm font-semibold transition-colors duration-200 flex items-center justify-center gap-2 ${
                          t.recommended
                            ? "bg-gold text-navy hover:bg-gold-soft shadow-md shadow-gold/20"
                            : "bg-gold text-navy hover:bg-gold-soft"
                        }`}
                      >
                        <span>Mulai Test Sekarang</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 group-hover:translate-x-1 transition-transform duration-200"
                        />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {/* [Micro-copy] */}
          <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-ivory/55">
            <Lock className="mt-0.5 size-3.5 shrink-0 text-gold" />
            <span>
              Privasi Anda prioritas: Anda cukup mengisi <strong>inisial nama</strong> dan{" "}
              <strong>nomor WhatsApp aktif</strong> untuk menerima pembahasan hasil analisis. Tidak
              ada data yang dipublikasikan, dijual, atau dibagikan kepada pihak lain — termasuk
              kepada pasangan Anda.
            </span>
          </p>
        </div>
      </section>

      {/* ============ 4. FRAMEWORK ============ */}
      <section
        id="metode"
        className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 md:py-28 scroll-mt-20"
      >
        <div className="max-w-2xl">
          <Eyebrow>04 — Metodologi</Eyebrow>
          <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl text-balance">
            {content.metodologi.sectionTitle}
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            {content.metodologi.sectionDesc}
          </p>
        </div>

        <div className="mt-14 grid gap-px border border-border bg-border md:grid-cols-3">
          {content.metodologi.stages.map((s) => (
            <div key={s.n} className="bg-card p-8">
              <p className="font-mono text-xs tracking-[0.28em] text-muted-foreground">{s.n}</p>
              <h3 className="mt-4 font-display text-2xl">{s.t}</h3>
              <p className="mt-1 text-sm text-accent-foreground/80">{s.s}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
              <div className="rule-line my-6" />
              <ul className="space-y-2">
                {s.o.map((o) => (
                  <li key={o} className="flex gap-2.5 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ============ 5. PRACTITIONER ============ */}
      <section id="praktisi" className="border-y border-border bg-secondary scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Photo & Credentials */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <Eyebrow>05 — Praktisi</Eyebrow>
                <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-tight md:text-4xl text-balance">
                  {content.praktisi.name}
                </h2>
                <p className="mt-2 font-mono text-sm tracking-wide text-muted-foreground tabular-nums">
                  {content.praktisi.credentials}
                </p>
              </div>

              {/* Professional Photo Frame */}
              <div className="relative group overflow-hidden border border-border bg-card p-2 shadow-sm">
                <div
                  className="absolute -inset-2 border border-accent/20 pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                  <img
                    src={practitionerImage}
                    alt="Aldi Wonk Aksan — Praktisi Pemulihan Batin & Certified Hypnotherapist"
                    width={777}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Credibility Badge Overlay */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 text-white">
                    <p className="font-display text-base font-medium tracking-wide">
                      {content.praktisi.name}
                    </p>
                    <p className="text-xs text-white/80 font-mono mt-0.5">
                      Praktisi Pemulihan Batin & Certified Hypnotherapist
                    </p>
                  </div>
                </div>
              </div>

              {/* Credentials List */}
              <div className="space-y-3 pt-2">
                {content.praktisi.credList.map(([k, v]) => (
                  <div key={k} className="flex gap-3 sm:gap-4 border-b border-border pb-3">
                    <span className="w-28 sm:w-36 shrink-0 font-display text-xs sm:text-sm font-semibold text-accent-foreground">
                      {k}
                    </span>
                    <span className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Quote, Narrative & Impact Stats */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-6 leading-relaxed">
                <blockquote className="border-l-2 border-accent pl-6 italic font-display text-2xl leading-snug text-foreground">
                  {content.praktisi.quote}
                </blockquote>
                <p className="text-muted-foreground">{content.praktisi.bio1}</p>
                <p className="text-muted-foreground">{content.praktisi.bio2}</p>
                <p className="text-muted-foreground">{content.praktisi.bio3}</p>
              </div>

              <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
                {content.praktisi.stats.map(([a, b]) => (
                  <div key={a} className="bg-card p-6">
                    <p className="font-display text-2xl font-bold text-accent-foreground">{a}</p>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{b}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 6. CASE STUDIES ============ */}
      <section
        id="studi-kasus"
        className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 md:py-28 scroll-mt-20"
      >
        <div className="max-w-2xl">
          <Eyebrow>06 — Studi Kasus Anonim</Eyebrow>
          <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl text-balance">
            Transformasi nyata, identitas tetap terlindungi.
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Seluruh nama disamarkan menjadi inisial dan dipublikasikan hanya atas persetujuan
            tertulis klien.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {content.studiKasus.map((c) => (
            <article key={c.who} className="border border-border bg-card p-8">
              <h3 className="font-display text-2xl">{c.who}</h3>
              <p className="mt-1 font-mono text-xs tracking-wider text-muted-foreground">{c.ctx}</p>
              <div className="mt-7 space-y-6">
                {[
                  ["Sebelum", c.before],
                  ["Titik Balik — Metode 3 Tahap", c.turn],
                  ["Hasil Saat Ini", c.after],
                ].map(([k, v], i) => (
                  <div key={k} className="border-l-2 pl-5" style={{ borderColor: undefined }}>
                    <p
                      className={`font-mono text-[11px] tracking-[0.2em] uppercase ${i === 2 ? "text-accent-foreground" : "text-muted-foreground"}`}
                    >
                      {k}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ============ 7. FINAL CONVERSION ============ */}
      <section id="faq" className="bg-navy text-ivory scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.28em] text-gold uppercase">
                07 — Langkah Anda Berikutnya
              </p>
              <h2 className="mt-6 text-3xl leading-[1.12] font-semibold tracking-tight md:text-5xl text-balance">
                Anda sudah cukup lama bertahan sendirian.
                <span className="block text-gold">Sekarang giliran Anda dipulihkan.</span>
              </h2>
              <p className="mt-6 max-w-lg leading-relaxed text-ivory/75">
                Satu percakapan awal bisa mengubah arah tahun Anda. Tidak ada penghakiman, tidak ada
                paksaan untuk melanjutkan program — hanya ruang aman untuk memahami apa yang
                sebenarnya sedang terjadi pada diri Anda.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-12 bg-gold px-7 text-base text-navy hover:bg-gold-soft"
                >
                  <a
                    href={waConsultLink}
                    onClick={handleWaConsultClick}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle aria-hidden="true" /> Chat Privat via WhatsApp
                  </a>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={scrollToDiagnostik}
                  className="h-12 border-ivory/30 bg-transparent px-7 text-base text-ivory hover:bg-ivory/10 hover:text-ivory"
                >
                  Mulai dari Test Gratis
                </Button>
              </div>

              <div className="mt-9 border border-gold/30 p-5">
                <p className="flex items-center gap-2 font-display text-lg text-gold">
                  <ShieldCheck aria-hidden="true" className="size-5" /> Non-Disclosure Guarantee
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ivory/70">
                  Seluruh isi percakapan, identitas, dan rekam sesi Anda bersifat rahasia dan
                  terikat kode etik praktisi. Tidak akan pernah dipublikasikan atau dibagikan kepada
                  siapa pun — termasuk kepada pihak keluarga maupun pasangan Anda.
                </p>
              </div>
            </div>

            {/* [FAQ] */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.28em] text-ivory/50 uppercase">
                Pertanyaan yang sering diajukan
              </p>
              <Accordion type="single" collapsible className="mt-4">
                {content.faq.map(({ q, a }, i) => (
                  <AccordionItem key={i} value={`i${i}`} className="border-ivory/15">
                    <AccordionTrigger className="text-left font-display text-lg text-ivory hover:no-underline">
                      {q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-ivory/70">
                      {a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <footer className="mt-20 border-t border-ivory/15 pt-8 text-xs text-ivory/50 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} Aldi Wonk Aksan (CHt, CI, C.LC) · Mindset & Emotional Recovery Coach · Teman Move On
              </p>
              <div className="flex items-center gap-4 text-ivory/60">
                <a href="/privacy" className="hover:text-gold transition-colors underline underline-offset-2">
                  Kebijakan Privasi
                </a>
                <span>·</span>
                <a href="/terms" className="hover:text-gold transition-colors underline underline-offset-2">
                  Syarat & Ketentuan
                </a>
              </div>
            </div>
            <p className="text-ivory/40 leading-relaxed text-[11px]">
              Penafian: Layanan ini merupakan program edukasi, pendampingan batin, dan bimbingan mindset pribadi (coaching & self-development non-medis), serta bukan pengganti diagnosis, pengobatan medis, terapi psikiatri, atau penanganan darurat profesional.
            </p>
            <p className="text-ivory/30 leading-relaxed text-[10.5px]">
              Situs ini bukan bagian dari situs Facebook atau Meta Inc. Selain itu, situs ini TIDAK di-endorse oleh Meta dengan cara apa pun. FACEBOOK adalah merek dagang dari META Platforms, Inc.
            </p>
          </footer>
        </div>
      </section>

      <Suspense fallback={null}>
        <DiagnosticDialog test={activeTest} onOpenChange={(o) => !o && setActiveTest(null)} />
      </Suspense>
    </main>
  );
}
