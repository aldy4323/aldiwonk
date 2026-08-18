import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ShieldCheck, Lock, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { waLink } from "@/lib/site";
import { saveDiagnosticSubmission } from "@/lib/lead-service";
import { toast } from "sonner";

export type TestId = "luka-batin" | "pernikahan";

const SCALE = [
  { label: "Tidak pernah", value: 0 },
  { label: "Jarang", value: 1 },
  { label: "Sering", value: 2 },
  { label: "Hampir setiap hari", value: 3 },
];

const TESTS: Record<
  TestId,
  {
    code: string;
    title: string;
    subtitle: string;
    questions: string[];
    bands: { max: number; level: string; verdict: string }[];
  }
> = {
  "luka-batin": {
    code: "TOOL 01",
    title: "Test Luka Batin Akibat Perselingkuhan",
    subtitle:
      "Mengukur level trauma bawah sadar, hypervigilance, dan intensitas luka batin yang masih aktif.",
    questions: [
      "Bayangan atau imajinasi tentang pengkhianatan itu muncul tiba-tiba tanpa saya undang.",
      "Saya sulit tidur atau terbangun larut malam karena pikiran berputar tentang kejadian itu.",
      "Dada saya sesak atau jantung berdebar saat mendengar nada dering, notifikasi, atau nama tertentu.",
      "Saya terdorong memeriksa HP, media sosial, atau lokasi pasangan meski sudah berjanji berhenti.",
      "Saya merasa harga diri saya jatuh dan membandingkan diri dengan orang ketiga.",
      "Saya menahan tangis di depan orang lain dan berpura-pura baik-baik saja.",
      "Saya mudah lelah, sulit fokus bekerja, atau kehilangan minat pada hal yang dulu saya sukai.",
      "Saya merasa marah, lalu merasa bersalah karena marah.",
    ],
    bands: [
      {
        max: 7,
        level: "Luka Ringan — Fase Stabilisasi",
        verdict:
          "Sistem emosi Anda masih relatif stabil. Fokus pemulihan Anda adalah menjaga batas diri agar luka tidak mengendap menjadi trauma jangka panjang.",
      },
      {
        max: 14,
        level: "Luka Sedang — Trauma Mulai Mengendap",
        verdict:
          "Pikiran bawah sadar Anda mulai menyimpan pemicu (trigger) yang aktif harian. Ini fase paling ideal untuk intervensi Emotional Release sebelum pola kecemasan menetap.",
      },
      {
        max: 24,
        level: "Luka Berat — Hypervigilance Aktif",
        verdict:
          "Indikasi trauma bawah sadar tinggi disertai kewaspadaan berlebih. Ini bukan kelemahan karakter, ini respons perlindungan otak yang perlu dilepaskan secara klinis, bukan dilawan sendirian.",
      },
    ],
  },
  pernikahan: {
    code: "TOOL 02",
    title: "Test Pernikahan Pasca Pengkhianatan",
    subtitle:
      "Audit kejernihan relasi: sisa kepercayaan, itikad perbaikan, dan penilaian objektif kelayakan hubungan.",
    questions: [
      "Pasangan saya mengakui perbuatannya secara utuh tanpa saya paksa berulang kali.",
      "Pasangan saya bersedia transparan (akses, jadwal, komunikasi) tanpa merasa terancam.",
      "Pasangan saya sudah benar-benar memutus kontak dengan pihak ketiga.",
      "Ketika saya menyampaikan luka saya, ia mendengarkan tanpa menyalahkan balik.",
      "Saya masih merasakan keinginan tulus untuk memperbaiki, bukan sekadar takut kehilangan status.",
      "Saya merasa aman secara emosional maupun finansial saat membayangkan tetap bertahan.",
      "Kami masih mampu membicarakan masa depan tanpa berakhir dengan pertengkaran.",
      "Saya merasa dihargai sebagai pribadi, bukan hanya sebagai istri atau pengurus rumah.",
    ],
    bands: [
      {
        max: 7,
        level: "Kejernihan Rendah — Relasi Berisiko Tinggi",
        verdict:
          "Fondasi rekonsiliasi belum terbentuk. Prioritas Anda saat ini adalah memulihkan kedaulatan diri lebih dulu, agar keputusan apa pun diambil dari kekuatan, bukan dari rasa takut.",
      },
      {
        max: 14,
        level: "Kejernihan Sedang — Perlu Audit Terstruktur",
        verdict:
          "Ada sisa itikad baik, namun belum konsisten. Hubungan ini masih bisa dievaluasi secara terukur dengan kesepakatan dan batas diri yang jelas.",
      },
      {
        max: 24,
        level: "Kejernihan Tinggi — Potensi Rekonsiliasi Terukur",
        verdict:
          "Indikator perbaikan cukup kuat. Yang Anda butuhkan adalah proses penyembuhan luka batin agar kepercayaan dapat dibangun ulang tanpa kecurigaan harian.",
      },
    ],
  },
};

export function DiagnosticDialog({
  test,
  onOpenChange,
}: {
  test: TestId | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const data = test ? TESTS[test] : null;
  const total = data ? data.questions.length : 0;
  const finished = step >= total;
  const score = answers.reduce((a, b) => a + b, 0);
  const band = data?.bands.find((b) => score <= b.max) ?? data?.bands.at(-1);

  function reset() {
    setStep(0);
    setAnswers([]);
    setName("");
    setPhone("");
    setIsSaving(false);
    setSavedSuccess(false);
  }

  function answer(value: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = value;
      return next;
    });
    setStep((s) => s + 1);
  }

  if (!data) return null;

  const waHref = waLink(
    `Halo Kak Aldi, saya baru menyelesaikan ${data.title}.\n\nInisial: ${name || "-"}\nWhatsApp: ${phone || "-"}\nSkor: ${score}/${total * 3}\nHasil: ${band?.level}\n\nSaya ingin mendapatkan pembahasan hasil dan langkah pemulihan saya. Terima kasih.`,
  );

  async function handleCompleteAndOpenWA() {
    setIsSaving(true);
    try {
      await saveDiagnosticSubmission({
        test_type: test!,
        initial_name: name.trim() || "-",
        phone_number: phone.trim() || "-",
        score,
        max_score: total * 3,
        level_title: band?.level || "-",
        verdict: band?.verdict || "-",
        answers_json: answers,
      });

      setSavedSuccess(true);
      toast.success("Hasil test Anda tersimpan dengan aman");
    } catch (err) {
      console.error("Submission error:", err);
    } finally {
      setIsSaving(false);
      window.open(waHref, "_blank");
    }
  }

  return (
    <Dialog
      open={test !== null}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setTimeout(reset, 200);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <p className="font-mono text-xs tracking-[0.2em] text-accent-foreground/70">{data.code}</p>
          <DialogTitle className="font-display text-2xl leading-tight">{data.title}</DialogTitle>
        </DialogHeader>

        {!finished ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Progress value={(step / total) * 100} className="h-1" />
              <p className="text-xs text-muted-foreground">
                Pertanyaan {step + 1} dari {total} · Jawab sejujurnya, tidak ada jawaban yang salah.
              </p>
            </div>
            <p className="font-display text-xl leading-snug">{data.questions[step]}</p>
            <div className="grid gap-2">
              {SCALE.map((s) => (
                <button
                  key={s.value}
                  onClick={() => answer(s.value)}
                  className="flex items-center justify-between rounded-sm border border-border bg-card px-4 py-3 text-left text-sm transition-colors hover:border-accent hover:bg-secondary"
                >
                  {s.label}
                  <ArrowRight className="opacity-40" />
                </button>
              ))}
            </div>
            {step > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft /> Kembali
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-sm border border-accent/40 bg-secondary p-5">
              <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground">
                HASIL ANALISIS AWAL
              </p>
              <p className="mt-2 font-display text-2xl">{band?.level}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Skor indikatif: {score} dari {total * 3}
              </p>
              <p className="mt-4 text-sm leading-relaxed">{band?.verdict}</p>
            </div>

            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="inisial">Inisial nama (opsional)</Label>
                  <Input
                    id="inisial"
                    placeholder="Contoh: R.S."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="wa">Nomor WhatsApp aktif</Label>
                  <Input
                    id="wa"
                    inputMode="tel"
                    placeholder="08xxxxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Lock className="mt-0.5 size-3.5 shrink-0" />
                Data Anda tidak dipublikasikan, tidak dibagikan ke pihak mana pun, dan hanya
                digunakan untuk mengirim pembahasan hasil analisis Anda. Anda bebas memakai inisial.
              </p>
              <Button
                size="lg"
                className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold"
                disabled={isSaving}
                onClick={handleCompleteAndOpenWA}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" /> Menyiapkan & Menyimpan Hasil...
                  </>
                ) : savedSuccess ? (
                  <>
                    <CheckCircle2 className="size-4 mr-2" /> Data Tersimpan · Buka WhatsApp
                  </>
                ) : (
                  "Kirim & Terima Pembahasan Hasil"
                )}
              </Button>
              <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 text-gold" /> Dijawab langsung oleh praktisi, bukan bot.
              </p>
            </div>
          </div>
        )}
      </DialogContent>

    </Dialog>
  );
}

export const TEST_META = [
  {
    id: "luka-batin" as TestId,
    code: "TOOL 01",
    title: TESTS["luka-batin"].title,
    subtitle: TESTS["luka-batin"].subtitle,
    points: [
      "Level trauma bawah sadar yang masih aktif",
      "Indikator hypervigilance & dorongan memeriksa gadget",
      "Intensitas luka batin dan dampaknya pada tidur",
    ],
  },
  {
    id: "pernikahan" as TestId,
    code: "TOOL 02",
    title: TESTS.pernikahan.title,
    subtitle: TESTS.pernikahan.subtitle,
    points: [
      "Audit kejernihan relasi secara objektif",
      "Evaluasi sisa kepercayaan & itikad perbaikan",
      "Penilaian kelayakan hubungan tanpa penghakiman",
    ],
  },
];
