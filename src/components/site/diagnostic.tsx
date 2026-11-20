import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Unlock,
} from "lucide-react";
import { waLink } from "@/lib/site";
import { useMarketingConfig, getSiteContent, useSiteContent } from "@/lib/content-store";
import { saveDiagnosticSubmission } from "@/lib/lead-service";
import { trackLeadEvent } from "@/lib/analytics";
import { toast } from "sonner";

export type TestId = string;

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
    options?: { label: string; value: number }[];
    bands: { max: number; level: string; verdict: string }[];
  }
> = {
  "luka-batin": {
    code: "TEST 01",
    title: "Test Tingkat Keparahan Luka Batin Akibat Perselingkuhan",
    subtitle:
      "Mengukur seberapa parah rasa cemas, bayangan buruk di pikiran, dan rasa nyesek di dada yang masih sering muncul tiba-tiba.",
    questions: [
      "Bayangan atau rekaman kejadian saat tahu perselingkuhan itu sering muncul tiba-tiba di pikiran saya.",
      "Saya sering sulit tidur atau terbangun tengah malam karena pikiran muter terus (overthinking).",
      "Dada saya terasa nyesek, sesak, atau jantung berdebar saat mendengar nada HP, notifikasi, atau nama tertentu.",
      "Saya terdorong memeriksa HP, media sosial, atau lokasi suami karena takut dibohongi lagi.",
      "Saya merasa harga diri saya jatuh dan sering membandingkan diri saya dengan wanita lain itu.",
      "Saya sering menahan tangis di depan anak atau orang lain dan berpura-pura baik-baik saja.",
      "Body saya terasa lelah banget, sulit fokus kegiatan sehari-hari, dan kehilangan semangat.",
      "Saya merasa marah sekali, tapi setelah marah malah merasa bersalah atau makin sedih.",
    ],
    options: [
      { label: "Tidak pernah", value: 0 },
      { label: "Jarang (kadang-kadang)", value: 1 },
      { label: "Sering", value: 2 },
      { label: "Hampir setiap hari / Setiap saat", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Tingkat Keparahan Luka Batin: Ringan",
        verdict:
          "Kecemasan Anda masih di level awal. Namun jika tidak diselesaikan dari pikiran bawah sadar, bayangan nyesek itu bisa mengendap menjadi beban emosional yang mengganggu ketenangan tidur Anda.",
      },
      {
        max: 14,
        level: "Tingkat Keparahan Luka Batin: Sedang",
        verdict:
          "Pikiran bawah sadar Anda mulai menyimpan pemicu emosi (trigger). Wajar sekali jika Anda sering capek dan emosi naik-turun. Ini waktu terbaik untuk melepaskan beban emosi tersebut.",
      },
      {
        max: 24,
        level: "Tingkat Keparahan Luka Batin: Sangat Tinggi",
        verdict:
          "Tubuh dan pikiran Anda sudah sangat lelah menanggung beban ini sendirian. Rasa nyesek & kecurigaan terus-menerus ini bukan karena Anda lemah, tapi karena beban emosional yang perlu dibantu dilepaskan.",
      },
    ],
  },
  "suami-pelakor": {
    code: "TEST 02",
    title: "Test Menghadapi Suami yang Masih Berhubungan Sama Pelakor",
    subtitle:
      "Untuk ibu-ibu yang suaminya masih diam-diam/terang-terangan berhubungan sama orang ketiga. Cek seberapa kuat Anda bertahan tanpa harus kehilangan kewarasan.",
    questions: [
      "Suami masih diam-diam atau terang-terangan berhubungan dengan wanita itu.",
      "Saat saya minta kejujuran, suami malah balik marah, menyalahkan saya, atau membalikkan fakta.",
      "Suami membuat saya merasa seolah-olah saya yang berlebihan atau gila karena curiga.",
      "Saya merasa capek emosi karena harus terus-terusan jadi 'detektif' meriksa HP dan melacak suami.",
      "Suami sering memberi janji manis akan berubah, tapi beberapa hari kemudian diulangi lagi.",
      "Saya merasa terjebak: mau lepas takut tidak sanggup, tapi bertahan batin saya hancur tiap hari.",
      "Saya sering merasa tidak berharga dan bingung harus bersikap seperti apa di depan suami.",
      "Saya mulai kehilangan diri saya yang dulu ceria dan penuh percaya diri.",
    ],
    options: [
      { label: "Tidak pernah terjadi", value: 0 },
      { label: "Jarang / Kadang-kadang", value: 1 },
      { label: "Sering terjadi", value: 2 },
      { label: "Hampir setiap hari / Sangat sering", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Tingkat Tekanan Emosi: Masih Terkendali",
        verdict:
          "Anda masih bisa berpikir jernih, namun tindakan suami bisa terus mengikis ketenangan Anda jika Anda tidak segera mempertegas batas diri Anda.",
      },
      {
        max: 14,
        level: "Tingkat Tekanan Emosi: Mengancam Kewarasan",
        verdict:
          "Anda sedang berada di bawah manipulasi emosi yang membuat Anda bolak-balik merasa bersalah. Fokus utama Anda sekarang bukan mengubah suami, tapi menyelamatkan kewarasan & kesehatan batin Anda.",
      },
      {
        max: 24,
        level: "Tingkat Tekanan Emosi: Bahaya Keras & Exhausted",
        verdict:
          "Batin Anda sudah di titik jenuh dan sangat lelah. Memaksa bertahan tanpa bantuan pendampingan akan terus menguras kesehatan fisik dan mental Anda. Anda butuh ruang aman untuk menguatkan diri kembali.",
      },
    ],
  },
  "tulus-berubah": {
    code: "TEST 03",
    title: "Test Apakah Suami Beneran Tulus Berubah & Meninggalkan Pelakor?",
    subtitle:
      "Audit apakah janji dan penyesalan suami beneran tulus dari hati, atau cuma manis di bibir biar Anda diam dan gak curiga lagi.",
    questions: [
      "Suami mengakui perbuatannya secara jujur dan terbuka tanpa saya cecar berulang kali.",
      "Suami bersedia transparan (akses HP, kabar, jadwal) tanpa merasa risih atau marah.",
      "Suami sudah benar-benar memutus kontak dengan wanita itu di depan mata saya.",
      "Saat saya teringat luka lama dan menangis, suami mendengarkan tanpa bilang 'kamu bahas itu terus!'.",
      "Suami tidak lagi menyalahkan saya atau mencari alasan atas perselingkuhannya.",
      "Suami aktif menunjukkan bukti perubahan nyata, bukan sekadar kata-kata manis di bibir.",
      "Saya merasakan kesungguhan suami untuk mengembalikan rasa aman dan kepercayaan saya.",
      "Suami mau diajak konsultasi atau berusaha bersama untuk memulihkan hubungan.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Masih setengah hati", value: 1 },
      { label: "Sering / Cukup konsisten", value: 2 },
      { label: "Selalu & transparan sepenuhnya", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Tingkat Ketulusan Suami: Sangat Meragukan (Manipulatif)",
        verdict:
          "Penyesalan suami kemungkinan besar baru sebatas takut dampaknya, belum tulus meresapi luka yang Anda rasakan. Hati-hati dengan janji manis tanpa perubahan perilaku yang konsisten.",
      },
      {
        max: 14,
        level: "Tingkat Ketulusan Suami: Setengah Hati / Belum Konsisten",
        verdict:
          "Ada niat untuk membaik, tapi suami masih sering defensif atau setengah-setengah. Hubungan ini butuh aturan dan kesepakatan tegas agar perbaikannya tidak jalan di tempat.",
      },
      {
        max: 24,
        level: "Tingkat Ketulusan Suami: Ada Kesungguhan Nyata",
        verdict:
          "Indikasi penyesalan dan transparansi suami cukup baik. Yang Anda butuhkan sekarang adalah proses pemulihan luka di hati Anda sendiri agar tidak terus hidup dalam ketakutan bayangan masa lalu.",
      },
    ],
  },
  "bertahan-vs-lepas": {
    code: "TEST 04",
    title: "Test Kebingungan Bertahan vs Lepas: Karena Cinta atau Takut Sendirian?",
    subtitle:
      "Cek apakah Anda bertahan karena masih ada harapan perbaikan yang sehat, atau hanya karena merasa takut & tidak berdaya jika harus berdiri sendiri.",
    questions: [
      "Saya bertahan terutama karena takut tidak sanggup membiayai hidup atau mengurus anak sendirian.",
      "Saya merasa tidak akan ada orang lain yang mau menerima atau mencintai saya lagi.",
      "Saya sering memaafkan perselingkuhan suami hanya karena takut kehilangan status perkawinan.",
      "Di dalam hati kecil saya, saya sudah kehilangan rasa hormat dan rasa percaya pada suami.",
      "Saya bertahan demi anak, tapi rumah tangga kami selalu diwarnai pertengkaran dan dingin.",
      "Saya merasa sangat bergantung secara emosional pada suami meskipun dia terus menyakiti saya.",
      "Saya takut sekali membayangkan masa depan jika harus melangkah sendirian tanpa suami.",
      "Saya merasa tidak punya tempat cerita dan bingung harus melangkah ke mana.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Kadang merasa begitu", value: 1 },
      { label: "Sering / Cukup menggambarkan saya", value: 2 },
      { label: "Sangat sesuai dengan perasaan saya", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Kondisi Bertahan: Masih Ada Harapan Sehat",
        verdict:
          "Alasan Anda bertahan masih didasari nilai dan harapan perbaikan yang relatif sehat. Fokus Anda adalah merawat komunikasi dan memulihkan rasa percaya.",
      },
      {
        max: 14,
        level: "Kondisi Bertahan: Terjebak Rasa Takut & Ketergantungan",
        verdict:
          "Sebagian besar alasan Anda bertahan berasal dari rasa takut tidak berdaya dan cemas akan masa depan, bukan karena hubungan yang sehat. Anda butuh menumbuhkan rasa percaya diri kembali.",
      },
      {
        max: 24,
        level: "Kondisi Bertahan: Sangat Terikat Ketakutan (Kewarasan Terancam)",
        verdict:
          "Anda bertahan di dalam hubungan yang terus menyakiti diri Anda karena merasa tidak punya pilihan lain. Ingat, Anda berharga. Langkah pertama Anda adalah memulihkan kekuatan diri dari dalam.",
      },
    ],
  },
  "nikah-siri": {
    code: "TEST 05",
    title: "Test Diagnosa Suami Nikah Siri: Penyesalan Tulus vs Manipulasi Berkedok Poligami",
    subtitle:
      "Khusus untuk istri sah yang suaminya terlanjur nikah siri/nikah lagi diam-diam. Cek apakah suami beneran berniat adil & bertobat, atau hanya memanfaatkan Anda agar mau dipoligami secara sepihak.",
    questions: [
      "Suami mengakui nikah siri tersebut dan menunjukkan penyesalan yang jujur atas cara diam-diamnya.",
      "Suami mendengarkan keberatan saya tanpa balik menyalahkan saya sebagai istri yang egois atau kurang bersyukur.",
      "Suami bersedia memutus/menceraikan nikah siri tersebut demi memulihkan rumah tangga sah kami.",
      "Suami tetap menjaga keadilan nafkah fisik, materi, dan waktu untuk saya dan anak-anak tanpa menelantarkan kami.",
      "Suami tidak pernah mengancam akan lebih memilih istri siri jika saya menolak dipoligami.",
      "Suami berusaha menghargai perasaan saya dan tidak menuntut/memaksa saya untuk 'harus ikhlas' secara sepihak.",
      "Suami mau mendengarkan tangisan dan rasa sakit batin saya dengan sabar dan empati.",
      "Suami terbuka diajak konsultasi dengan ahli untuk menyelesaikan masalah nikah siri ini secara adil dan tegas.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Kadang-kadang", value: 1 },
      { label: "Sering / Cukup konsisten", value: 2 },
      { label: "Sangat sesuai / Selalu terjadi", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Status Hubungan: Poligami Manipulatif & Pemaksaan Sepihak",
        verdict:
          "Suami menggunakan nikah siri sebagai bentuk legitimasi perselingkuhan dan menuntut Anda mengalah. Anda berada di bawah tekanan emosional berkedok rasa bersalah. Fokus Anda saat ini adalah mengembalikan kedaulatan batin & perlindungan kewarasan diri Anda.",
      },
      {
        max: 14,
        level: "Status Hubungan: Posisi Menggantung / Suami Ingin Dua-Duanya",
        verdict:
          "Suami ragu-ragu dan tidak ingin kehilangan Anda maupun istri sirinya, sehingga membuat Anda hidup dalam ketidakpastian. Perlu batas tegas (boundaries) agar Anda tidak terus-menerus dikorbankan.",
      },
      {
        max: 24,
        level: "Status Hubungan: Ada Kesadaran Bertobat & Keinginan Kembali Utuh",
        verdict:
          "Suami menyadari kekhilafannya dan ada ikhtiar nyata untuk membereskan pernikahan siri tersebut demi mengutamakan rumah tangga sah Anda. Anda butuh pendampingan untuk memulihkan luka batin yang sudah terlanjur pecah.",
      },
    ],
  },
  "dampak-anak": {
    code: "TEST 06",
    title: "Test Evaluasi Dampak Perselingkuhan Terhadap Anak & Suasana Rumah",
    subtitle:
      "Mengukur seberapa parah konflik, kecemasan, dan ketegangan akibat perselingkuhan berdampak pada kondisi emosional anak dan ketenangan rumah tangga.",
    questions: [
      "Anak-anak pernah melihat atau mendengar pertengkaran hebat kami terkait perselingkuhan ini.",
      "Saya sering tanpa sengaja meluapkan rasa marah atau emosi pada anak karena pikiran saya sedang sangat tertekan.",
      "Perubahan sikap anak terlihat jelas (menjadi lebih rewel, pemarah, diam/tertutup, atau prestasi sekolah turun).",
      "Suasana di rumah terasa dingin, tegang, dan penuh kecanggihan sehingga membuat anak tidak nyaman di rumah.",
      "Saya sering terpaksa menangis atau menahan sesak di depan anak dan merasa bersalah karena tidak bisa menjadi ibu yang ceria.",
      "Suami menjadi lebih cuek, kurang peduli, atau jarang menghabiskan waktu berkualitas bersama anak-anak.",
      "Anak-anak mulai menunjukkan kecemasan saat melihat orang tuanya dingin atau takut jika orang tuanya berpisah.",
      "Saya dan suami sulit bekerja sama secara kompak dalam mengasuh dan mendidik anak karena konflik ini.",
    ],
    options: [
      { label: "Sama sekali tidak", value: 0 },
      { label: "Jarang / Kadang-kadang", value: 1 },
      { label: "Sering terjadi", value: 2 },
      { label: "Hampir setiap hari / Sangat sering", value: 3 },
    ],
    bands: [
      {
        max: 7,
        level: "Level Dampak: Masih Minim & Terkendali",
        verdict:
          "Anak-anak dan suasana rumah relatif masih terlindungi dari dampak konflik. Namun, menjaga kestabilan emosi ibu di pikiran bawah sadar sangat penting agar ketenangan rumah tangga tetap terjaga.",
      },
      {
        max: 14,
        level: "Level Dampak: Terjadi Ketegangan & Membutuhkan Perhatian",
        verdict:
          "Konflik dan luka perselingkuhan mulai merembes ke suasana rumah dan mempengaruhi ketenangan emosi anak-anak. Anak bisa merasakan ketegangan orang tua meskipun tidak diucapkan. Penting untuk memulihkan emosi Anda agar anak mendapatkan figur orang tua yang stabil.",
      },
      {
        max: 24,
        level: "Level Dampak: Sangat Tinggi (Anak & Suasana Rumah Terancam)",
        verdict:
          "Ketegangan dan emosi terpendam sudah sangat membebani suasana rumah dan mengganggu kenyamanan psikologis anak. Memulihkan luka batin Anda dari akar pikiran bawah sadar adalah langkah mendesak demi memulihkan kedamaian rumah dan masa depan emosional anak-anak.",
      },
    ],
  },
};

const QUALIFICATION_QUESTIONS = [
  {
    question:
      "Seberapa besar beban emosi akibat perselingkuhan ini mengganggu kesehatan, ketenangan rumah tangga, atau fokus karir/bisnis Anda saat ini?",
    options: [
      { label: "A. Sedikit mengganggu, masih bisa ditahan sendiri", value: 0 },
      { label: "B. Lumayan mengganggu fokus kerja & suasana rumah", value: 1 },
      {
        label: "C. Sangat fatal (Merusak kesehatan mental/fisik, fokus karir, & keputusan penting)",
        value: 3,
      },
    ],
  },
  {
    question:
      "Jika ditemukan metode pemulihan yang tepat & privat, manakah yang paling menggambarkan kesiapan Anda saat ini?",
    options: [
      { label: "A. Saya hanya mencari materi & panduan gratis mandiri", value: 0 },
      { label: "B. Saya siap mengalokasikan anggaran untuk pemulihan privat bertahap", value: 2 },
      {
        label:
          "C. Saya mencari penanganan VIP eksklusif, 100% privat, & siap berinvestasi penuh demi kerahasiaan & kepastian hasil",
        value: 3,
      },
    ],
  },
];

export function DiagnosticDialog({
  test,
  onOpenChange,
}: {
  test: TestId | null;
  onOpenChange: (open: boolean) => void;
}) {
  const marketingConfig = useMarketingConfig();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  // Micro-commitment: unlock step (false = step 1 CTA, true = step 2 form)
  const [unlocked, setUnlocked] = useState(false);
  // Urgency timer state
  const [urgencySeconds, setUrgencySeconds] = useState(10 * 60);
  const urgencyRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Random remaining slots (2–4) — stable per open
  const [remainingSlots] = useState(() => Math.floor(Math.random() * 3) + 2);

  const siteContent = useSiteContent();
  const customAss = test ? siteContent.diagnostik.assessments?.find((a) => a.id === test) : null;
  const staticData = test && test in TESTS ? TESTS[test as keyof typeof TESTS] : null;

  // Don't render inactive assessment dialog
  if (customAss && customAss.active === false) {
    return null;
  }

  const data = customAss
    ? {
        code: customAss.code,
        title: customAss.title,
        subtitle: customAss.subtitle,
        questions: customAss.questions?.length
          ? customAss.questions
          : (staticData?.questions ?? TESTS["luka-batin"]?.questions ?? []),
        options: customAss.options?.length ? customAss.options : (staticData?.options ?? SCALE),
        bands: customAss.bands?.length
          ? customAss.bands
          : (staticData?.bands ?? TESTS["luka-batin"]?.bands ?? []),
      }
    : staticData;
  const coreTotal = data ? data.questions.length : 0;
  const total = coreTotal + QUALIFICATION_QUESTIONS.length;
  const finished = step >= total;

  const coreAnswers = answers.slice(0, coreTotal);
  const coreScore = coreAnswers.reduce((a, b) => a + b, 0);
  const urgencyAnswer = answers[coreTotal] ?? 0;
  const investmentAnswer = answers[coreTotal + 1] ?? 0;

  const band = data?.bands
    ? (data.bands.find((b) => coreScore <= b.max) ?? data.bands[data.bands.length - 1])
    : undefined;

  // Dynamic Routing Logic
  const isFreeLead = investmentAnswer === 0;
  const isVipLead =
    investmentAnswer === 3 || (investmentAnswer === 2 && (coreScore >= 14 || urgencyAnswer === 3));

  function reset() {
    setStep(0);
    setAnswers([]);
    setName("");
    setIsSaving(false);
    setSavedSuccess(false);
    setUnlocked(false);
    setUrgencySeconds(10 * 60);
    if (urgencyRef.current) clearInterval(urgencyRef.current);
  }

  // Start urgency countdown when results appear
  useEffect(() => {
    if (!finished) return;
    if (urgencyRef.current) clearInterval(urgencyRef.current);
    urgencyRef.current = setInterval(() => {
      setUrgencySeconds((s) => {
        if (s <= 1) {
          clearInterval(urgencyRef.current!);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (urgencyRef.current) clearInterval(urgencyRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  function answer(value: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = value;
      return next;
    });
    setStep((s) => s + 1);
  }

  if (!data) return null;

  const isValidEmail = (e: string) => !e.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
  // Privacy-first: only name required (removed phone barrier)
  const isFormValid = name.trim().length > 0;

  async function handleCompleteAndOpenWA() {
    if (!isFormValid) return;
    setIsSaving(true);
    const tierTag = isFreeLead
      ? "[Tier: FREE LEAD]"
      : isVipLead
        ? "[Tier: VIP EXECUTIVE]"
        : "[Tier: STANDARD]";

    const title = data?.title || "Test Refleksi Diri Mandiri";
    let waMsg = "";
    if (isFreeLead) {
      waMsg = `Halo Coach Aldi Wonk, saya ${name.trim()}.\n\nSaya baru selesai mengisi ${title}.\nHasil Refleksi Diri: ${band?.level || "-"}\n\nSaya ingin menerima hasil analisis lengkap & E-Book Panduan Pemulihan Mandiri via WhatsApp. Terima kasih.`;
    } else {
      waMsg = `Halo Coach Aldi Wonk, saya ${name.trim()}.\n\nSaya baru selesai mengisi ${title}.\nHasil Refleksi Diri: ${band?.level || "-"}\n\nSaya ingin berkonsultasi privat 1-on-1 & mendiskusikan langkah pemulihan batin. Terima kasih.`;
    }
    const finalWaHref = waLink(waMsg, undefined, marketingConfig);

    try {
      await saveDiagnosticSubmission({
        test_type: test!,
        initial_name: name.trim(),
        phone_number: "-",
        score: coreScore,
        max_score: coreTotal * 3,
        level_title: `${band?.level || "-"} ${tierTag}`,
        verdict: band?.verdict || "-",
        answers_json: answers,
      });

      // Track conversion event for Meta Pixel & GA4
      trackLeadEvent({
        test_type: test!,
        level_title: `${band?.level || "-"} ${tierTag}`,
        score: coreScore,
        initial_name: name.trim(),
      });

      setSavedSuccess(true);
      toast.success("Hasil tes Anda berhasil disimpan!");

      // Direct location redirect for mobile browsers (avoids popup blocker issues)
      setTimeout(() => {
        window.location.href = finalWaHref;
      }, 300);
    } catch (err) {
      console.error("Submission error:", err);
      // Fallback redirect even on network/save error so user never gets stuck
      window.location.href = finalWaHref;
    } finally {
      setIsSaving(false);
    }
  }

  const currentQuestionText = !finished
    ? step < coreTotal
      ? data.questions[step]
      : (QUALIFICATION_QUESTIONS[step - coreTotal]?.question ?? "")
    : "";

  const currentOptions = !finished
    ? step < coreTotal
      ? data.options || SCALE
      : (QUALIFICATION_QUESTIONS[step - coreTotal]?.options ?? [])
    : [];

  const title = data?.title || "Test Refleksi Diri Mandiri";
  let activeWaMsg = "";
  if (isFreeLead) {
    activeWaMsg = `Halo Coach Aldi Wonk, saya ${name.trim() || "Klien"}.\n\nSaya baru selesai mengisi ${title}.\nHasil Refleksi Diri: ${band?.level || "-"}\n\nSaya ingin menerima hasil analisis lengkap & E-Book Panduan Pemulihan Mandiri via WhatsApp. Terima kasih.`;
  } else {
    activeWaMsg = `Halo Coach Aldi Wonk, saya ${name.trim() || "Klien"}.\n\nSaya baru selesai mengisi ${title}.\nHasil Refleksi Diri: ${band?.level || "-"}\n\nSaya ingin berkonsultasi privat 1-on-1 & mendiskusikan langkah pemulihan batin. Terima kasih.`;
  }
  const currentWaHref = waLink(activeWaMsg, undefined, marketingConfig);

  // Format urgency timer mm:ss
  const urgencyMins = String(Math.floor(urgencySeconds / 60)).padStart(2, "0");
  const urgencySecs = String(urgencySeconds % 60).padStart(2, "0");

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
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>
                  Pertanyaan {step + 1} dari {total}
                </span>
                {step >= coreTotal && (
                  <span className="text-gold font-semibold uppercase tracking-wider text-[10px]">
                    Tahap Filter Kualifikasi
                  </span>
                )}
              </div>
            </div>
            <p className="font-display text-xl leading-snug">{currentQuestionText}</p>
            <div className="grid gap-2">
              {currentOptions.map((s: { label: string; value: number }) => (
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
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-500">
            {isFreeLead ? (
              <div className="flex items-center justify-between rounded-full bg-amber-500/10 border border-amber-500/30 px-3.5 py-1.5 text-xs text-amber-500 font-medium">
                <span className="font-mono">JALUR REFLEKSI DIRI &amp; PANDUAN MANDIRI</span>
                <span>AKSES GRATIS</span>
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-full bg-gold/15 border border-gold/40 px-3.5 py-1.5 text-xs text-gold font-medium">
                <span className="font-mono">KUALIFIKASI: PRIORITAS PENANGANAN VIP</span>
                <span className="font-semibold uppercase">Jadwal Terbatas</span>
              </div>
            )}

            <div className="rounded-sm border border-accent/40 bg-secondary p-5">
              <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground">
                HASIL ANALISIS REFLEKSI DIRI
              </p>
              <p className="mt-2 font-display text-2xl">{band?.level}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Skor Indikatif: {coreScore} dari {coreTotal * 3}
              </p>

              <div className="relative mt-4 overflow-hidden" style={{ maxHeight: "88px" }}>
                <p className="text-sm leading-relaxed text-muted-foreground">{band?.verdict}</p>
                <div
                  className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none"
                  style={{
                    background: "linear-gradient(to bottom, transparent, hsl(var(--secondary)))",
                  }}
                />
              </div>
              <p className="mt-3 text-xs text-gold italic">
                ↓ Ada 1 pola tersembunyi di balik skor ini yang perlu dibahas privat bersama Coach
                Aldi.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-md border border-red-500/25 bg-red-500/8 px-3.5 py-2.5 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
                <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                Slot konsultasi privat minggu ini:{" "}
                <strong className="text-red-300">{remainingSlots} sisa</strong>
              </div>
              <span className="font-mono text-xs text-red-300/80 tracking-wider">
                {urgencyMins}:{urgencySecs}
              </span>
            </div>

            {isFreeLead ? (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-4 text-xs space-y-2">
                <p className="font-semibold text-amber-500 uppercase tracking-wider text-[11px]">
                  📚 Panduan &amp; Hasil Analisis Mandiri via WhatsApp:
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Hasil refleksi diri Anda siap dikirimkan. Anda juga berhak menerima E-Book
                  &amp; Panduan Pemulihan Batin Mandiri secara gratis langsung di WhatsApp Anda.
                </p>
              </div>
            ) : (
              <div className="rounded-md border border-gold/30 bg-gold/5 p-4 text-xs space-y-2">
                <p className="font-semibold text-gold uppercase tracking-wider text-[11px]">
                  👑 Layanan Konsultasi Prioritas VIP (Direct Access):
                </p>
                <ul className="space-y-1.5 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-gold shrink-0" />
                    <span>1x Sesi Evaluation &amp; Diagnostic Call 1-on-1 Privat</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-gold shrink-0" />
                    <span>Perjanjian Kerahasiaan (NDA Protected) · 100% Anonim</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-gold shrink-0" />
                    <span>Akses Langsung Jalur Prioritas WhatsApp Coach Aldi Wonk</span>
                  </li>
                </ul>
              </div>
            )}

            {!unlocked && (
              <div className="space-y-3">
                <p className="text-[13px] text-muted-foreground leading-relaxed border-l-2 border-gold/50 pl-3">
                  Coach Aldi akan jelaskan{" "}
                  <strong className="text-foreground">pola spesifik</strong> di balik skor Anda
                  &mdash; dan langkah pertama yang paling efektif untuk kondisi Anda &mdash; via
                  obrolan privat.
                </p>
                <Button
                  size="lg"
                  className="w-full bg-gold text-navy hover:bg-gold-soft font-bold h-auto min-h-[50px] py-3 text-sm px-4 leading-snug"
                  onClick={() => setUnlocked(true)}
                >
                  <Unlock className="size-4 mr-2 shrink-0" />
                  Ya, Saya Mau Dapat Pembahasan Lengkapnya →
                </Button>
              </div>
            )}

            {unlocked && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                  Baik! Isi nama panggilan Anda agar Coach Aldi bisa menyapa Anda secara personal:
                </p>

                <div className="space-y-1.5">
                  <Label htmlFor="nama" className="text-xs font-semibold text-foreground">
                    Nama Panggilan <span className="text-destructive">*</span>
                    <span className="text-muted-foreground font-normal ml-1">
                      (cukup nama/inisial, privasi terjaga)
                    </span>
                  </Label>
                  <Input
                    id="nama"
                    name="nama"
                    autoComplete="given-name"
                    spellCheck={false}
                    placeholder="Contoh: Bu Maya / Ani / R.S.…"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="text-sm"
                    maxLength={40}
                  />
                </div>

                {savedSuccess ? (
                  <a
                    href={currentWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center rounded-md bg-green-600 text-white hover:bg-green-700 font-semibold h-auto min-h-[50px] py-3 text-sm sm:text-base px-4 leading-snug text-center animate-pulse shadow-lg transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
                  >
                    <CheckCircle2 aria-hidden="true" className="size-5 mr-2 shrink-0" />
                    KLIK DI SINI UNTUK BUKA WHATSAPP SEKARANG
                  </a>
                ) : (
                  <Button
                    size="lg"
                    className="w-full bg-gold text-navy hover:bg-gold-soft font-semibold disabled:opacity-50 disabled:cursor-not-allowed h-auto min-h-[48px] py-3 text-xs sm:text-sm px-4 leading-snug whitespace-normal text-center"
                    disabled={!isFormValid || isSaving}
                    onClick={handleCompleteAndOpenWA}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 aria-hidden="true" className="size-4 animate-spin mr-2" />{" "}
                        Menyiapkan &amp; Buka WhatsApp…
                      </>
                    ) : isFreeLead ? (
                      "Klaim Hasil Diagnosa & E-Book Mandiri via WA"
                    ) : (
                      "Buka Obrolan Privat dengan Coach Aldi →"
                    )}
                  </Button>
                )}

                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground bg-muted/30 rounded px-3 py-2">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold" />
                  <span>
                    Coach Aldi{" "}
                    <strong className="text-foreground">
                      tidak akan menghubungi Anda terlebih dahulu
                    </strong>
                    . Obrolan dimulai dari Anda — 100% di kendali Anda. Tidak ada follow-up otomatis
                    atau broadcast.
                  </span>
                </p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export const TEST_META = [
  {
    id: "luka-batin" as TestId,
    code: "TEST 01",
    title: TESTS["luka-batin"]?.title || "Test Tingkat Keparahan Luka Batin",
    subtitle: TESTS["luka-batin"]?.subtitle || "",
    badge: "REKOMENDASI AWAL • PALING DIBUTUHKAN",
    recommended: true,
    points: [
      "Mengukur level cemas & bayangan nyesek di dada",
      "Indikator overthinking & ketenangan tidur",
      "Dorongan berlebihan memeriksa HP / medsos suami",
    ],
  },
  {
    id: "suami-pelakor" as TestId,
    code: "TEST 02",
    title: TESTS["suami-pelakor"]?.title || "Test Menghadapi Suami",
    subtitle: TESTS["suami-pelakor"]?.subtitle || "",
    points: [
      "Khusus jika suami masih berhubungan dengan pelakor",
      "Mengukur level capek emosi & manipulasi (gaslighting)",
      "Perlindungan kewarasan & kedaulatan diri Anda",
    ],
  },
  {
    id: "tulus-berubah" as TestId,
    code: "TEST 03",
    title: TESTS["tulus-berubah"]?.title || "Test Apakah Suami Beneran Tulus Berubah",
    subtitle: TESTS["tulus-berubah"]?.subtitle || "",
    points: [
      "Audit ketulusan janji perbaikan suami secara nyata",
      "Mengevaluasi transparansi & penyesalan yang jujur",
      "Memastikan janji bukan sekadar manis di bibir",
    ],
  },
  {
    id: "bertahan-vs-lepas" as TestId,
    code: "TEST 04",
    title: TESTS["bertahan-vs-lepas"]?.title || "Test Kebingungan Bertahan vs Lepas",
    subtitle: TESTS["bertahan-vs-lepas"]?.subtitle || "",
    badge: "PALING BANYAK DICARI",
    points: [
      "Cek alasan bertahan: Cinta atau takut sendirian?",
      "Mengukur ketergantungan emosional & rasa cemas",
      "Menilai potensi pemulihan harapan rumah tangga",
    ],
  },
  {
    id: "nikah-siri" as TestId,
    code: "TEST 05",
    title: TESTS["nikah-siri"]?.title || "Test Diagnosa Suami Nikah Siri",
    subtitle: TESTS["nikah-siri"]?.subtitle || "",
    points: [
      "Deteksi manipulasi nikah siri berkedok poligami",
      "Mengukur keadilan nafkah & waktu untuk istri sah",
      "Kedaulatan batin istri menghadapi pemaksaan sepihak",
    ],
  },
  {
    id: "dampak-anak" as TestId,
    code: "TEST 06",
    title: TESTS["dampak-anak"]?.title || "Test Evaluasi Dampak Perselingkuhan",
    subtitle: TESTS["dampak-anak"]?.subtitle || "",
    points: [
      "Mengukur imbas konflik pada kondisi emosional anak",
      "Mencegah luapan emosi ibu tak disengaja pada anak",
      "Memulihkan kedamaian & ketenangan suasana rumah",
    ],
  },
];
