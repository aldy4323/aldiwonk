import { useState } from "react";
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
import heroCandleImage from "@/assets/hero-aldi-candle.jpg";
import practitionerImage from "@/assets/hero-aldi-new.jpg";
import { DiagnosticDialog, TEST_META, type TestId } from "@/components/site/diagnostic";
import { Navbar } from "@/components/site/navbar";
import { WA_CONSULT } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aldi Wonk Aksan — Pemulihan Trauma Perselingkuhan" },
      {
        name: "description",
        content:
          "Hipnoterapi klinis & trauma-informed coaching untuk wanita korban perselingkuhan. Ikuti test diagnostik mandiri gratis. Privasi 100% terjaga.",
      },
      { property: "og:title", content: "Aldi Wonk Aksan — Pemulihan Trauma Perselingkuhan" },
      {
        property: "og:description",
        content:
          "Lepaskan trauma pengkhianatan, pulihkan harga diri, ambil kembali kendali hidup Anda. Test diagnostik mandiri gratis.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-[0.28em] text-muted-foreground uppercase">{children}</p>
  );
}

function Index() {
  const [activeTest, setActiveTest] = useState<TestId | null>(null);

  const scrollToDiagnostik = () => {
    const element = document.getElementById("diagnostik");
    if (element) {
      const yOffset = -76;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <main className="bg-background text-foreground">
      <Navbar onOpenDiagnostic={(testId) => setActiveTest(testId ?? "luka-batin")} />
      {/* ============ 1. HERO ============ */}
      <section id="hero" className="relative overflow-hidden bg-navy text-ivory">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 py-20 md:py-28 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            {/* [Pre-headline] */}
            <p className="inline-flex items-center gap-2 rounded-sm border border-gold/40 px-3 py-1.5 font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
              <Lock className="size-3.5" /> Ruang aman · Privasi 100% terjaga
            </p>

            {/* [Headline H1] */}
            <h1 className="mt-8 text-4xl leading-[1.08] font-semibold tracking-tight md:text-6xl">
              Melepaskan Trauma Perselingkuhan.
              <span className="block text-gold">Memulihkan Diri.</span>
              Mengambil Kembali Kendali Hidup Anda.
            </h1>

            {/* [Sub-headline] */}
            <p className="mt-7 max-w-xl text-base leading-relaxed text-ivory/75 md:text-lg">
              Program pemulihan terpadu yang menggabungkan <strong>Sains Pikiran Bawah Sadar</strong>{" "}
              (Hipnoterapi Klinis) dengan <strong>Coaching Berbasis Aksi</strong> — untuk memutus
              belenggu bayangan pengkhianatan, mengembalikan ketenangan tidur Anda, dan memulihkan
              kejernihan dalam mengambil keputusan.
            </p>

            {/* [Tombol CTA] */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                onClick={scrollToDiagnostik}
                className="h-12 bg-gold px-7 text-base text-navy hover:bg-gold-soft"
              >
                Akses Test Diagnostik Mandiri — Gratis <ArrowRight />
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-ivory/30 bg-transparent px-7 text-base text-ivory hover:bg-ivory/10 hover:text-ivory"
              >
                <a href={WA_CONSULT} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> Konsultasi Privat 1-on-1
                </a>
              </Button>
            </div>

            {/* [Trust Bar] */}
            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ivory/15 pt-8 sm:grid-cols-4">
              {[
                ["Trauma Specialist", "Pemulihan trauma & luka batin"],
                ["CHt · CI", "Hypnotherapist & Instructor"],
                ["C.LC", "Certified Life Coach"],
                ["1.000+ Jam", "Pendampingan klinis"],
              ].map(([a, b]) => (
                <div key={a}>
                  <p className="font-display text-lg text-gold">{a}</p>
                  <p className="text-xs text-ivory/60">{b}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-ivory/55">
              <ShieldCheck className="size-4 text-gold shrink-0" />
              <span>
                Terikat komitmen kerahasiaan (non-disclosure). Cerita Anda berhenti di ruang sesi.
              </span>
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative">
              <div className="absolute -inset-3 border border-gold/25" aria-hidden />
              <img
                src={heroCandleImage}
                alt="Aldi Wonk Aksan — Founder Teman Move On & Clinical Hypnotherapist"
                width={1024}
                height={1280}
                className="relative w-full object-cover"
              />
            </div>
            <p className="mt-6 border-l-2 border-gold pl-4 font-display text-lg leading-snug text-ivory/85 italic">
              “Anda tidak sedang berlebihan. Anda sedang mengalami trauma — dan trauma bisa
              dipulihkan.”
            </p>
            <p className="mt-2 pl-4 text-xs text-ivory/50">
              — Aldi Wonk Aksan, Founder Teman Move On
            </p>
          </div>
        </div>
      </section>

      {/* ============ 2. EMPATHY & AGITATION ============ */}
      <section id="cermin" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>02 — Cermin Kebenaran</Eyebrow>
            <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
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
                  <Icon className="size-5 text-accent" />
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
                Anda. Sementara trauma pengkhianatan tersimpan di{" "}
                <strong>pikiran bawah sadar</strong>: tempat memori emosional, refleks waspada, dan
                respons tubuh dibentuk.
              </p>
              <p className="mt-4 leading-relaxed">
                Itulah sebabnya Anda bisa <em>tahu</em> harus melepaskan, tapi tetap{" "}
                <em>merasa</em> panik. Bukan karena Anda lemah atau kurang beriman — tetapi karena
                perintah logika tidak pernah sampai ke ruang tempat luka itu disimpan. Waktu tidak
                menyembuhkan trauma; waktu hanya memindahkannya ke tempat yang lebih dalam.
              </p>
              <p className="mt-4 font-display text-xl">
                Yang Anda butuhkan bukan lebih banyak kesabaran. Yang Anda butuhkan adalah{" "}
                <span className="text-accent-foreground underline decoration-accent decoration-2 underline-offset-4">
                  proses pelepasan yang tepat sasaran.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 3. LEAD MAGNET ============ */}
      <section id="diagnostik" className="bg-navy text-ivory">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="font-mono text-xs tracking-[0.28em] text-gold uppercase">
              03 — Diagnostik Mandiri
            </p>
            <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
              Sebelum memutuskan apa pun, ketahui dulu posisi Anda hari ini.
            </h2>
            <p className="mt-5 leading-relaxed text-ivory/80">
              Silakan <strong>pilih 1 test diagnostik mandiri</strong> di bawah ini yang paling menggambarkan kondisi Anda saat ini (hanya butuh ± 2 menit). Gratis, 100% rahasia, dan tanpa penghakiman.
            </p>

            <div className="mt-6 flex items-start gap-3 rounded-lg border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold">
              <span className="text-base shrink-0">💡</span>
              <span>
                <strong>Petunjuk:</strong> Cukup pilih <strong>1 test</strong> yang paling mewakili masalah Anda. Jika bingung mau mulai dari mana, disarankan memilih <strong>TEST 01</strong>.
              </span>
            </div>
          </div>

          {/* [Card Grid] */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {TEST_META.map((t) => (
              <div
                key={t.id}
                className={`relative flex flex-col border p-8 transition-all ${
                  t.recommended
                    ? "border-gold bg-navy-soft shadow-lg shadow-gold/10 ring-1 ring-gold/40"
                    : "border-ivory/15 bg-navy-soft hover:border-gold/50"
                }`}
              >
                {t.badge && (
                  <div className="mb-4 inline-flex self-start rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-gold">
                    ★ {t.badge}
                  </div>
                )}
                <p className="font-mono text-xs tracking-[0.28em] text-gold">{t.code}</p>
                <h3 className="mt-3 font-display text-2xl leading-snug">{t.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">{t.subtitle}</p>
                <ul className="mt-6 space-y-2.5">
                  {t.points.map((p) => (
                    <li key={p} className="flex gap-3 text-sm text-ivory/80">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold" />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 pt-2">
                  <Button
                    size="lg"
                    onClick={() => setActiveTest(t.id)}
                    className={`w-full ${
                      t.recommended
                        ? "bg-gold text-navy font-semibold hover:bg-gold-soft shadow-md shadow-gold/20"
                        : "bg-gold text-navy hover:bg-gold-soft"
                    }`}
                  >
                    Mulai Test Sekarang <ArrowRight />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* [Micro-copy] */}
          <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-ivory/55">
            <Lock className="mt-0.5 size-3.5 shrink-0 text-gold" />
            <span>
              Privasi Anda prioritas: Anda cukup mengisi <strong>inisial nama</strong> dan{" "}
              <strong>nomor WhatsApp aktif</strong> untuk menerima pembahasan hasil analisis. Tidak ada
              data yang dipublikasikan, dijual, atau dibagikan kepada pihak lain — termasuk kepada
              pasangan Anda.
            </span>
          </p>
        </div>
      </section>

      {/* ============ 4. FRAMEWORK ============ */}
      <section id="metode" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-2xl">
          <Eyebrow>04 — Metodologi</Eyebrow>
          <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            3-Stage Recovery Methodology
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            Pemulihan bukan soal melupakan, melainkan soal urutan yang benar: lepaskan dulu muatan
            emosinya, bangun ulang cara berpikirnya, baru ambil keputusannya.
          </p>
        </div>

        <div className="mt-14 grid gap-px border border-border bg-border md:grid-cols-3">
          {[
            {
              n: "Stage 01",
              t: "Emotional Release",
              s: "Level Bawah Sadar",
              d: "Pelepasan residu amarah, panik, dan bayangan traumatis melalui Hipnoterapi Klinis Terintegrasi. Kita menurunkan intensitas memori emosional sehingga tubuh Anda berhenti bereaksi berlebihan terhadap pemicu harian.",
              o: [
                "Tidur kembali nyenyak",
                "Reaksi panik menurun drastis",
                "Bayangan intrusif melemah",
              ],
            },
            {
              n: "Stage 02",
              t: "Mindset Reframing",
              s: "Level Kognitif",
              d: "Membongkar false guilt (“jangan-jangan ini salah saya”), merekonstruksi harga diri, dan menyusun healthy boundaries melalui Trauma-Informed Coaching yang terstruktur.",
              o: [
                "Rasa bersalah palsu terurai",
                "Harga diri kembali berdiri",
                "Batas diri yang tegas & sehat",
              ],
            },
            {
              n: "Stage 03",
              t: "Life Reconstruction",
              s: "Level Aksi & Otonomi",
              d: "Menyusun keputusan jernih tanpa beban rasa takut — apakah rekonsiliasi yang terukur dengan syarat jelas, atau berpisah dengan bermartabat dan rencana hidup yang utuh.",
              o: [
                "Keputusan diambil dari kekuatan",
                "Rencana hidup konkret",
                "Kedaulatan emosi kembali",
              ],
            },
          ].map((s) => (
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
      <section id="praktisi" className="border-y border-border bg-secondary">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Photo & Credentials */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <Eyebrow>05 — Praktisi</Eyebrow>
                <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
                  Aldi Wonk Aksan
                </h2>
                <p className="mt-2 font-mono text-sm tracking-wide text-muted-foreground">
                  CHt · CI · C.LC — Trauma Recovery Specialist & Founder Teman Move On
                </p>
              </div>

              {/* Professional Photo Frame */}
              <div className="relative group overflow-hidden border border-border bg-card p-2 shadow-sm">
                <div className="absolute -inset-2 border border-accent/20 pointer-events-none" aria-hidden />
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
                  <img
                    src={practitionerImage}
                    alt="Aldi Wonk Aksan — Praktisi Pemulihan Trauma & Hipnoterapis Klinis"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Credibility Badge Overlay */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 text-white">
                    <p className="font-display text-base font-medium tracking-wide">Aldi Wonk Aksan</p>
                    <p className="text-xs text-white/80 font-mono mt-0.5">Praktisi Pemulihan Trauma & Hipnoterapis Klinis</p>
                  </div>
                </div>
              </div>

              {/* Credentials List */}
              <div className="space-y-3 pt-2">
                {[
                  ["Trauma Specialist", "Spesialisasi Pemulihan Trauma — pendampingan berbasis metode bawah sadar & pemulihan luka batin akibat pengkhianatan."],
                  [
                    "CHt",
                    "Certified Hypnotherapist — intervensi pikiran bawah sadar secara terstruktur.",
                  ],
                  ["CI", "Certified Instructor — pendidik praktisi hipnoterapi bersertifikasi."],
                  ["C.LC", "Certified Life Coach — pendampingan aksi dan pengambilan keputusan."],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-4 border-b border-border pb-3">
                    <span className="w-36 shrink-0 font-display text-sm font-semibold text-accent-foreground">
                      {k}
                    </span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Quote, Narrative & Impact Stats */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-6 leading-relaxed">
                <blockquote className="border-l-2 border-accent pl-6 italic font-display text-2xl leading-snug text-foreground">
                  “Saya tidak pernah bertanya ‘kenapa kamu bertahan?’. Pertanyaan itu hanya menambah
                  luka. Saya bertanya: apa yang perlu kita lepaskan lebih dulu agar Anda bisa berpikir
                  jernih?”
                </blockquote>
                <p className="text-muted-foreground">
                  Selama bertahun-tahun mendampingi wanita korban perselingkuhan, saya menemukan satu
                  pola yang berulang: mereka datang bukan karena kurang kuat, tetapi karena sudah
                  terlalu lama kuat sendirian. Mereka sudah mencoba berdoa, bercerita ke sahabat,
                  membaca ratusan konten pemulihan — namun tubuh mereka tetap panik setiap kali ponsel
                  pasangan berbunyi.
                </p>
                <p className="text-muted-foreground">
                  Pendekatan saya berbasis sains dan praktik klinis, bukan dogma atau ceramah moral.
                  Tidak ada penghakiman terhadap keputusan Anda — baik Anda memilih memperbaiki
                  hubungan maupun mengakhirinya. Tugas saya adalah memastikan keputusan itu lahir dari
                  kejernihan, bukan dari trauma.
                </p>
                <p className="text-muted-foreground">
                  Melalui ekosistem <strong>Teman Move On</strong>, saya memandu proses pemulihan
                  privat 1-on-1 dan membangun ruang aman bagi wanita yang ingin kembali memiliki
                  dirinya sendiri — tenang, berdaulat, dan utuh.
                </p>
              </div>

              <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
                {[
                  ["1.000+", "Jam sesi pendampingan"],
                  ["Zero", "Judgment policy"],
                  ["100%", "Kerahasiaan klien"],
                ].map(([a, b]) => (
                  <div key={a} className="bg-card p-6">
                    <p className="font-display text-2xl font-bold text-accent-foreground">{a}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{b}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 6. CASE STUDIES ============ */}
      <section id="studi-kasus" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-2xl">
          <Eyebrow>06 — Studi Kasus Anonim</Eyebrow>
          <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            Transformasi nyata, identitas tetap terlindungi.
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Seluruh nama disamarkan menjadi inisial dan dipublikasikan hanya atas persetujuan
            tertulis klien.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {[
            {
              who: "Ibu R.S., 34 tahun",
              ctx: "Ibu dua anak · 9 tahun pernikahan",
              before:
                "Setiap hari memeriksa ponsel suami diam-diam sejak pukul 2 pagi. Serangan panik saat mendengar notifikasi. Berat badan turun 7 kg dalam dua bulan dan hampir mengundurkan diri dari pekerjaan.",
              turn: "Stage 01 melepaskan memori emosional atas kejadian pengkhianatan sehingga reaksi panik meredam. Stage 02 membongkar keyakinan “saya kurang menarik makanya dia mencari yang lain”. Stage 03 menyusun kesepakatan rekonsiliasi terukur dengan syarat transparansi yang jelas.",
              after:
                "Tidur pulas kembali sejak pekan ketiga. Berhenti memeriksa ponsel tanpa merasa gelisah. Kini menjalani rekonsiliasi dengan batas yang tegas — dan tahu persis apa yang akan ia lakukan bila syarat itu dilanggar.",
            },
            {
              who: "Ibu D.A., 29 tahun",
              ctx: "Karyawan swasta · 4 tahun pernikahan",
              before:
                "Menangis di kamar mandi kantor hampir setiap hari. Merasa bersalah atas perselingkuhan suami dan berulang kali meminta maaf atas hal yang tidak ia lakukan. Tidak mampu mengambil keputusan apa pun.",
              turn: "Stage 01 meredakan gelombang amarah dan rasa malu yang tertahan. Stage 02 mengurai false guilt dan membangun ulang harga diri serta batas komunikasi. Stage 03 memetakan skenario hidup dan kesiapan finansialnya secara realistis.",
              after:
                "Mengambil keputusan berpisah dengan tenang dan bermartabat, tanpa drama dan tanpa dendam. Kembali produktif, mendapat promosi, dan menyebut dirinya “pertama kalinya merasa memiliki hidup saya sendiri”.",
            },
          ].map((c) => (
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
      <section id="faq" className="bg-navy text-ivory">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.28em] text-gold uppercase">
                07 — Langkah Anda Berikutnya
              </p>
              <h2 className="mt-6 text-3xl leading-[1.12] font-semibold tracking-tight md:text-5xl">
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
                  <a href={WA_CONSULT} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> Chat Privat via WhatsApp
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
                  <ShieldCheck className="size-5" /> Non-Disclosure Guarantee
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ivory/70">
                  Seluruh isi percakapan, identitas, dan rekam sesi Anda bersifat rahasia dan terikat
                  kode etik praktisi. Tidak akan pernah dipublikasikan atau dibagikan kepada siapa
                  pun — termasuk kepada pihak keluarga maupun pasangan Anda.
                </p>
              </div>
            </div>

            {/* [FAQ] */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.28em] text-ivory/50 uppercase">
                Pertanyaan yang sering diajukan
              </p>
              <Accordion type="single" collapsible className="mt-4">
                {[
                  [
                    "Apakah sesi online seefektif sesi offline?",
                    "Ya. Hipnoterapi bekerja melalui komunikasi dan kondisi relaksasi, bukan melalui sentuhan fisik. Banyak klien justru merasa lebih aman dan lebih cepat terbuka ketika berada di ruang pribadinya sendiri. Yang dibutuhkan hanya koneksi stabil, earphone, dan ruangan yang tenang selama sesi berlangsung.",
                  ],
                  [
                    "Bagaimana jika pasangan saya menolak berubah?",
                    "Proses ini dimulai dari Anda, bukan dari dia. Pemulihan Anda tidak boleh disandera oleh kesediaan orang lain untuk berubah. Ketika luka batin Anda dilepaskan dan batas diri Anda tegak, Anda akan mampu menilai secara jernih apakah hubungan ini layak diperjuangkan atau layak dilepaskan — dan Anda tetap utuh apa pun pilihannya.",
                  ],
                  [
                    "Apakah identitas saya benar-benar aman?",
                    "Sepenuhnya aman. Anda boleh menggunakan inisial saja sejak awal. Data Anda tidak masuk ke daftar publik, tidak dipakai untuk iklan, dan studi kasus hanya ditayangkan setelah izin tertulis dengan identitas yang disamarkan.",
                  ],
                  [
                    "Apakah saya harus menceritakan semua detail yang menyakitkan?",
                    "Tidak. Anda memegang kendali penuh atas apa yang ingin diceritakan. Metode ini bekerja pada respons emosional, bukan pada rekonstruksi detail kejadian. Anda tidak perlu mengulang luka untuk bisa sembuh.",
                  ],
                  [
                    "Berapa lama proses pemulihannya?",
                    "Bervariasi sesuai kedalaman luka dan tujuan Anda. Sebagian besar klien merasakan penurunan intensitas kecemasan sejak sesi pertama, dengan program terstruktur umumnya berjalan beberapa sesi mengikuti tiga tahap metodologi.",
                  ],
                ].map(([q, a], i) => (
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

          <footer className="mt-20 flex flex-col gap-3 border-t border-ivory/15 pt-8 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} Aldi Wonk Aksan (CHt, CI, C.LC) · Trauma Recovery Specialist · Teman Move On
            </p>
            <p>
              Layanan ini bersifat pendampingan non-medis dan bukan pengganti penanganan psikiatri
              darurat.
            </p>
          </footer>
        </div>
      </section>

      <DiagnosticDialog test={activeTest} onOpenChange={(o) => !o && setActiveTest(null)} />
    </main>
  );
}
