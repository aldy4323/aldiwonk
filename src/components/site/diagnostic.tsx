import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { waLink } from "@/lib/site";
import { useMarketingConfig, useSiteContent } from "@/lib/content-store";
import { saveDiagnosticSubmission } from "@/lib/lead-service";
import { trackLeadEvent } from "@/lib/analytics";

export type TestId = string;

const SCALE = [
  { label: "Belum", value: 0 },
  { label: "Kadang-kadang", value: 1 },
  { label: "Sering", value: 2 },
  { label: "Sudah", value: 3 },
];

/**
 * Short self-reflection dialog. The result is shown without asking for any data; answers are only
 * stored when the visitor chooses to continue to WhatsApp.
 */
export function DiagnosticDialog({
  test,
  onOpenChange,
}: {
  test: TestId | null;
  onOpenChange: (open: boolean) => void;
}) {
  const marketingConfig = useMarketingConfig();
  const siteContent = useSiteContent();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const data = test ? siteContent.diagnostik.assessments?.find((a) => a.id === test) : null;
  if (!data || data.active === false) return null;

  const questions = data.questions ?? [];
  const options = data.options?.length ? data.options : SCALE;
  const bands = data.bands ?? [];
  const total = questions.length;
  const finished = step >= total;
  const score = answers.slice(0, total).reduce((a, b) => a + b, 0);
  const band = bands.find((b) => score <= b.max) ?? bands[bands.length - 1];

  function reset() {
    setStep(0);
    setAnswers([]);
    setName("");
    setIsSaving(false);
  }

  function answer(value: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = value;
      return next;
    });
    setStep((s) => s + 1);
  }

  async function handleContinue() {
    if (!name.trim() || !data) return;
    setIsSaving(true);
    const waHref = waLink(
      `Halo Coach Aldi, saya ${name.trim()}. Saya sudah mengisi latihan refleksi "${data.title}" dan ingin bertanya tentang sesi coaching.`,
      undefined,
      marketingConfig,
    );
    try {
      await saveDiagnosticSubmission({
        test_type: data.id,
        initial_name: name.trim(),
        phone_number: "-",
        score,
        max_score: total * 3,
        level_title: band?.level || "-",
        verdict: band?.verdict || "-",
        answers_json: answers,
      });
      trackLeadEvent();
    } catch (err) {
      console.error("Submission error:", err);
    }
    // Same-tab redirect: popup blockers stop window.open on mobile. Runs even if saving failed.
    setTimeout(() => {
      window.location.href = waHref;
      setIsSaving(false);
    }, 300);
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
          <p className="font-mono text-xs tracking-[0.2em] text-accent-foreground/70">
            {data.code}
          </p>
          <DialogTitle className="font-display text-2xl leading-tight">{data.title}</DialogTitle>
        </DialogHeader>

        {!finished ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Progress value={(step / total) * 100} className="h-1" />
              <p className="text-xs text-muted-foreground">
                Pertanyaan {step + 1} dari {total}
              </p>
            </div>
            <p className="font-display text-xl leading-snug">{questions[step]}</p>
            <div className="grid gap-2">
              {options.map((s) => (
                <button
                  key={s.label}
                  onClick={() => answer(s.value)}
                  className="flex items-center justify-between rounded-sm border border-border bg-card px-4 py-3 text-left text-sm transition-colors hover:border-accent hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent min-h-[44px]"
                >
                  <span>{s.label}</span>
                  <ArrowRight aria-hidden="true" className="size-4 opacity-40 shrink-0 ml-2" />
                </button>
              ))}
            </div>
            {step > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft aria-hidden="true" /> Kembali
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-sm border border-accent/40 bg-secondary p-5">
              <p className="text-xs text-muted-foreground">Catatan refleksi</p>
              <p className="mt-2 font-display text-2xl">{band?.level}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{band?.verdict}</p>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Ini bahan refleksi, bukan tes psikologi atau diagnosis. Jika merasa tidak aman, hubungi
              112, SAPA 129, atau 119 ext 8.
            </p>

            <div className="space-y-3 border-t border-border pt-5">
              <p className="text-sm">
                Ingin membahasnya bersama Coach Aldi? Isi nama panggilan, lalu lanjut ke WhatsApp.
              </p>
              <div className="space-y-1.5">
                <Label htmlFor="nama" className="text-xs font-semibold text-foreground">
                  Nama panggilan atau inisial
                </Label>
                <Input
                  id="nama"
                  name="nama"
                  autoComplete="given-name"
                  spellCheck={false}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-sm"
                  maxLength={40}
                />
              </div>
              <Button
                size="lg"
                className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold h-auto min-h-[48px] py-3 text-sm whitespace-normal"
                disabled={!name.trim() || isSaving}
                onClick={handleContinue}
              >
                {isSaving && <Loader2 aria-hidden="true" className="size-4 animate-spin mr-2" />}
                Lanjut ke WhatsApp
              </Button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Dengan menekan tombol ini, nama dan jawaban Anda disimpan di sistem kami. Lihat{" "}
                <a href="/kebijakan-privasi" className="underline underline-offset-2">
                  Kebijakan Privasi
                </a>
                .
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
