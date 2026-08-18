import base64
import json
import os

assets_dir = "/Users/aldiwonk/Documents/project vibe coding/autoritypage aldiwonk/aldiwonk/src/assets"

def get_base64_img(filename):
    filepath = os.path.join(assets_dir, filename)
    if os.path.exists(filepath):
        with open(filepath, "rb") as f:
            encoded = base64.b64encode(f.read()).decode("utf-8")
            ext = filename.split(".")[-1]
            mime = "image/jpeg" if ext in ["jpg", "jpeg"] else "image/png"
            return f"data:{mime};base64,{encoded}"
    return ""

img_candle_b64 = get_base64_img("hero-aldi-candle.jpg")
img_new_b64 = get_base64_img("hero-aldi-new.jpg")

wa_number = "6281234567890"
wa_consult_msg = "Halo Kak Aldi, saya ingin menjadwalkan Konsultasi Privat 1-on-1 terkait pemulihan trauma perselingkuhan.\n\nInisial: \nUsia: \nKondisi singkat yang saya rasakan: \nWaktu yang saya inginkan: \n\nTerima kasih."
wa_consult_url = f"https://wa.me/{wa_number}?text=" + json.dumps(wa_consult_msg)[1:-1] # URL encoded string

tests_data = {
  "luka-batin": {
    "code": "TOOL 01",
    "title": "Test Luka Batin Akibat Perselingkuhan",
    "subtitle": "Mengukur level trauma bawah sadar, hypervigilance, dan intensitas luka batin yang masih aktif.",
    "questions": [
      "Bayangan atau imajinasi tentang pengkhianatan itu muncul tiba-tiba tanpa saya undang.",
      "Saya sulit tidur atau terbangun larut malam karena pikiran berputar tentang kejadian itu.",
      "Dada saya sesak atau jantung berdebar saat mendengar nada dering, notifikasi, atau nama tertentu.",
      "Saya terdorong memeriksa HP, media sosial, atau lokasi pasangan meski sudah berjanji berhenti.",
      "Saya merasa harga diri saya jatuh dan membandingkan diri dengan orang ketiga.",
      "Saya menahan tangis di depan orang lain dan berpura-pura baik-baik saja.",
      "Saya mudah lelah, sulit fokus bekerja, atau kehilangan minat pada hal yang dulu saya sukai.",
      "Saya merasa marah, lalu merasa bersalah karena marah."
    ],
    "bands": [
      { "max": 7, "level": "Luka Ringan — Fase Stabilisasi", "verdict": "Sistem emosi Anda masih relatif stabil. Fokus pemulihan Anda adalah menjaga batas diri agar luka tidak mengendap menjadi trauma jangka panjang." },
      { "max": 14, "level": "Luka Sedang — Trauma Mulai Mengendap", "verdict": "Pikiran bawah sadar Anda mulai menyimpan pemicu (trigger) yang aktif harian. Ini fase paling ideal untuk intervensi Emotional Release sebelum pola kecemasan menetap." },
      { "max": 24, "level": "Luka Berat — Hypervigilance Aktif", "verdict": "Indikasi trauma bawah sadar tinggi disertai kewaspadaan berlebih. Ini bukan kelemahan karakter, ini respons perlindungan otak yang perlu dilepaskan secara klinis, bukan dilawan sendirian." }
    ]
  },
  "pernikahan": {
    "code": "TOOL 02",
    "title": "Test Pernikahan Pasca Pengkhianatan",
    "subtitle": "Audit kejernihan relasi: sisa kepercayaan, itikad perbaikan, dan penilaian objektif kelayakan hubungan.",
    "questions": [
      "Pasangan saya mengakui perbuatannya secara utuh tanpa saya paksa berulang kali.",
      "Pasangan saya bersedia transparan (akses, jadwal, komunikasi) tanpa merasa terancam.",
      "Pasangan saya sudah benar-benar memutus kontak dengan pihak ketiga.",
      "Ketika saya menyampaikan luka saya, ia mendengarkan tanpa menyalahkan balik.",
      "Saya masih merasakan keinginan tulus untuk memperbaiki, bukan sekadar takut kehilangan status.",
      "Saya merasa aman secara emosional maupun finansial saat membayangkan tetap bertahan.",
      "Kami masih mampu membicarakan masa depan tanpa berakhir dengan pertengkaran.",
      "Saya merasa dihargai sebagai pribadi, bukan hanya sebagai istri atau pengurus rumah."
    ],
    "bands": [
      { "max": 7, "level": "Kejernihan Rendah — Relasi Berisiko Tinggi", "verdict": "Fondasi rekonsiliasi belum terbentuk. Prioritas Anda saat ini adalah memulihkan kedaulatan diri lebih dulu, agar keputusan apa pun diambil dari kekuatan, bukan dari rasa takut." },
      { "max": 14, "level": "Kejernihan Sedang — Perlu Audit Terstruktur", "verdict": "Ada sisa itikad baik, namun belum konsisten. Hubungan ini masih bisa dievaluasi secara terukur dengan kesepakatan dan batas diri yang jelas." },
      { "max": 24, "level": "Kejernihan Tinggi — Potensi Rekonsiliasi Terukur", "verdict": "Indikator perbaikan cukup kuat. Yang Anda butuhkan adalah proses penyembuhan luka batin agar kepercayaan dapat dibangun ulang tanpa kecurigaan harian." }
    ]
  }
}

html_content = f"""<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Aldi Wonk Aksan — Pemulihan Trauma Perselingkuhan</title>
  <meta name="description" content="Hipnoterapi klinis & trauma-informed coaching untuk wanita korban perselingkuhan. Ikuti test diagnostik mandiri gratis. Privasi 100% terjaga.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  
  <style>
    /* RESET & CORE VARIABLES */
    *, *::before, *::after {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}
    
    :root {{
      --navy: #0A1128;
      --navy-light: #121B38;
      --navy-card: #182347;
      --gold: #D4AF37;
      --gold-hover: #E5C158;
      --gold-dark: #A3821F;
      --ivory: #F9F8F3;
      --ivory-muted: rgba(249, 248, 243, 0.72);
      --ivory-dim: rgba(249, 248, 243, 0.5);
      --border-light: rgba(249, 248, 243, 0.12);
      --border-gold: rgba(212, 175, 55, 0.3);
      --font-heading: 'Cinzel', serif;
      --font-body: 'Plus Jakarta Sans', sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }}

    body {{
      font-family: var(--font-body);
      background-color: var(--navy);
      color: var(--ivory);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }}

    a {{
      color: inherit;
      text-decoration: none;
    }}

    img {{
      max-width: 100%;
      height: auto;
      display: block;
    }}

    /* CONTAINER & UTILS */
    .container {{
      max-width: 1160px;
      margin: 0 auto;
      padding: 0 24px;
    }}

    .section-py {{
      padding-top: 80px;
      padding-bottom: 80px;
    }}

    @media (min-width: 768px) {{
      .section-py {{
        padding-top: 100px;
        padding-bottom: 100px;
      }}
    }}

    .eyebrow {{
      font-family: var(--font-mono);
      font-size: 12px;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: var(--gold);
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }}

    .eyebrow-muted {{
      color: var(--ivory-dim);
    }}

    .btn {{
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-family: var(--font-body);
      font-weight: 600;
      font-size: 15px;
      padding: 14px 28px;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.25s ease;
      border: 1px solid transparent;
      text-align: center;
    }}

    .btn-gold {{
      background-color: var(--gold);
      color: var(--navy);
    }}

    .btn-gold:hover {{
      background-color: var(--gold-hover);
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(212, 175, 55, 0.25);
    }}

    .btn-outline {{
      background-color: transparent;
      border-color: rgba(249, 248, 243, 0.25);
      color: var(--ivory);
    }}

    .btn-outline:hover {{
      background-color: rgba(249, 248, 243, 0.08);
      border-color: rgba(249, 248, 243, 0.4);
    }}

    /* HERO SECTION */
    .hero-section {{
      background-color: var(--navy);
      position: relative;
      overflow: hidden;
      border-bottom: 1px solid var(--border-light);
    }}

    .hero-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 48px;
      align-items: center;
    }}

    @media (min-width: 992px) {{
      .hero-grid {{
        grid-template-columns: 7fr 5fr;
        gap: 56px;
      }}
    }}

    .hero-badge {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border: 1px solid var(--border-gold);
      border-radius: 2px;
      font-family: var(--font-mono);
      font-size: 11px;
      letter-spacing: 0.18em;
      color: var(--gold);
      text-transform: uppercase;
      margin-bottom: 24px;
    }}

    .hero-title {{
      font-family: var(--font-heading);
      font-size: 36px;
      line-height: 1.15;
      font-weight: 700;
      margin-bottom: 24px;
    }}

    @media (min-width: 768px) {{
      .hero-title {{
        font-size: 52px;
      }}
    }}

    .text-gold {{
      color: var(--gold);
    }}

    .hero-subtitle {{
      font-size: 16px;
      line-height: 1.7;
      color: var(--ivory-muted);
      max-width: 580px;
      margin-bottom: 32px;
    }}

    @media (min-width: 768px) {{
      .hero-subtitle {{
        font-size: 18px;
      }}
    }}

    .hero-ctas {{
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 44px;
    }}

    @media (min-width: 576px) {{
      .hero-ctas {{
        flex-direction: row;
      }}
    }}

    .trust-bar {{
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px 16px;
      padding-top: 28px;
      border-top: 1px solid var(--border-light);
    }}

    @media (min-width: 576px) {{
      .trust-bar {{
        grid-template-columns: repeat(4, 1fr);
      }}
    }}

    .trust-item-val {{
      font-family: var(--font-heading);
      font-size: 18px;
      color: var(--gold);
      font-weight: 600;
    }}

    .trust-item-lbl {{
      font-size: 12px;
      color: var(--ivory-dim);
    }}

    .hero-guarantee {{
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--ivory-dim);
      margin-top: 20px;
    }}

    /* HERO IMAGE FRAME */
    .hero-img-box {{
      position: relative;
    }}

    .hero-img-border {{
      position: absolute;
      top: -12px;
      left: -12px;
      right: -12px;
      bottom: -12px;
      border: 1px solid var(--border-gold);
      pointer-events: none;
    }}

    .hero-img-wrap {{
      position: relative;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5);
    }}

    .hero-quote {{
      margin-top: 28px;
      padding-left: 18px;
      border-left: 3px solid var(--gold);
      font-family: var(--font-heading);
      font-size: 18px;
      line-height: 1.5;
      font-style: italic;
      color: var(--ivory-muted);
    }}

    .hero-author {{
      margin-top: 8px;
      padding-left: 18px;
      font-size: 12px;
      color: var(--ivory-dim);
    }}

    /* SECTION 2: EMPATHY & AGITATION */
    .section-empathy {{
      background-color: var(--navy-light);
      border-bottom: 1px solid var(--border-light);
    }}

    .empathy-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 40px;
    }}

    @media (min-width: 992px) {{
      .empathy-grid {{
        grid-template-columns: 4fr 8fr;
        gap: 60px;
      }}
    }}

    .section-title {{
      font-family: var(--font-heading);
      font-size: 28px;
      line-height: 1.3;
      font-weight: 600;
      margin-top: 16px;
    }}

    @media (min-width: 768px) {{
      .section-title {{
        font-size: 36px;
      }}
    }}

    .cards-grid-2x2 {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 1px;
      background-color: var(--border-light);
      border: 1px solid var(--border-light);
    }}

    @media (min-width: 600px) {{
      .cards-grid-2x2 {{
        grid-template-columns: 1fr 1fr;
      }}
    }}

    .empathy-card {{
      background-color: var(--navy-card);
      padding: 28px;
    }}

    .empathy-card-icon {{
      color: var(--gold);
      margin-bottom: 16px;
    }}

    .empathy-card-title {{
      font-family: var(--font-heading);
      font-size: 20px;
      margin-bottom: 10px;
    }}

    .empathy-card-desc {{
      font-size: 14px;
      color: var(--ivory-muted);
      line-height: 1.6;
    }}

    .reframe-block {{
      margin-top: 40px;
      background-color: var(--navy);
      border-left: 3px solid var(--gold);
      padding: 32px;
      border-radius: 0 4px 4px 0;
    }}

    .reframe-text {{
      font-size: 15px;
      color: var(--ivory-muted);
      line-height: 1.7;
      margin-top: 14px;
    }}

    .reframe-highlight {{
      color: var(--ivory);
      font-weight: 600;
      text-decoration: underline;
      text-decoration-color: var(--gold);
      text-underline-offset: 4px;
    }}

    /* SECTION 3: LEAD MAGNET / DIAGNOSTIC */
    .section-diagnostic {{
      background-color: var(--navy);
      border-bottom: 1px solid var(--border-light);
    }}

    .test-cards-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 28px;
      margin-top: 48px;
    }}

    @media (min-width: 768px) {{
      .test-cards-grid {{
        grid-template-columns: 1fr 1fr;
      }}
    }}

    .test-card {{
      background-color: var(--navy-light);
      border: 1px solid var(--border-light);
      padding: 36px;
      display: flex;
      flex-direction: column;
      transition: border-color 0.3s ease;
    }}

    .test-card:hover {{
      border-color: var(--border-gold);
    }}

    .test-card-code {{
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--gold);
      letter-spacing: 0.2em;
    }}

    .test-card-title {{
      font-family: var(--font-heading);
      font-size: 24px;
      margin-top: 14px;
      line-height: 1.3;
    }}

    .test-card-sub {{
      font-size: 14px;
      color: var(--ivory-muted);
      margin-top: 12px;
      line-height: 1.6;
    }}

    .test-card-points {{
      margin-top: 24px;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex-grow: 1;
    }}

    .test-card-point {{
      display: flex;
      gap: 12px;
      font-size: 14px;
      color: var(--ivory-muted);
    }}

    .test-card-point svg {{
      color: var(--gold);
      flex-shrink: 0;
      margin-top: 2px;
    }}

    .test-card-action {{
      margin-top: 32px;
    }}

    /* SECTION 4: FRAMEWORK */
    .section-framework {{
      background-color: var(--navy-light);
      border-bottom: 1px solid var(--border-light);
    }}

    .stages-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 1px;
      background-color: var(--border-light);
      border: 1px solid var(--border-light);
      margin-top: 48px;
    }}

    @media (min-width: 768px) {{
      .stages-grid {{
        grid-template-columns: repeat(3, 1fr);
      }}
    }}

    .stage-card {{
      background-color: var(--navy-card);
      padding: 32px;
    }}

    .stage-num {{
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--ivory-dim);
      letter-spacing: 0.2em;
    }}

    .stage-title {{
      font-family: var(--font-heading);
      font-size: 22px;
      margin-top: 12px;
    }}

    .stage-subtitle {{
      font-size: 13px;
      color: var(--gold);
      margin-top: 4px;
      font-weight: 500;
    }}

    .stage-desc {{
      font-size: 14px;
      color: var(--ivory-muted);
      margin-top: 16px;
      line-height: 1.6;
    }}

    .stage-outcomes {{
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--border-light);
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }}

    .stage-outcome-item {{
      display: flex;
      gap: 10px;
      font-size: 13.5px;
      color: var(--ivory);
    }}

    .stage-outcome-item svg {{
      color: var(--gold);
      flex-shrink: 0;
      margin-top: 2px;
    }}

    /* SECTION 5: PRACTITIONER */
    .section-practitioner {{
      background-color: var(--navy);
      border-bottom: 1px solid var(--border-light);
    }}

    .practitioner-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 48px;
    }}

    @media (min-width: 992px) {{
      .practitioner-grid {{
        grid-template-columns: 5fr 7fr;
        gap: 64px;
      }}
    }}

    .practitioner-img-card {{
      background-color: var(--navy-light);
      border: 1px solid var(--border-gold);
      padding: 10px;
      position: relative;
    }}

    .practitioner-img-wrap {{
      position: relative;
      aspect-ratio: 4/5;
      overflow: hidden;
      background-color: #050814;
    }}

    .practitioner-img-wrap img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }}

    .practitioner-badge-overlay {{
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(to top, rgba(10,17,40,0.95), rgba(10,17,40,0.4) 70%, transparent);
      padding: 24px;
    }}

    .practitioner-badge-name {{
      font-family: var(--font-heading);
      font-size: 18px;
      color: var(--ivory);
      font-weight: 600;
    }}

    .practitioner-badge-role {{
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--gold);
      margin-top: 4px;
    }}

    .cred-list {{
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }}

    .cred-item {{
      display: flex;
      gap: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-light);
    }}

    .cred-code {{
      font-family: var(--font-heading);
      font-size: 16px;
      font-weight: 700;
      color: var(--gold);
      width: 60px;
      flex-shrink: 0;
    }}

    .cred-desc {{
      font-size: 13.5px;
      color: var(--ivory-muted);
    }}

    .practitioner-quote {{
      border-left: 3px solid var(--gold);
      padding-left: 20px;
      font-family: var(--font-heading);
      font-size: 22px;
      line-height: 1.4;
      font-style: italic;
      color: var(--ivory);
      margin-bottom: 24px;
    }}

    .practitioner-story {{
      font-size: 15px;
      color: var(--ivory-muted);
      line-height: 1.8;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }}

    .stats-row {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1px;
      background-color: var(--border-light);
      border: 1px solid var(--border-light);
      margin-top: 32px;
    }}

    .stat-box {{
      background-color: var(--navy-light);
      padding: 20px;
    }}

    .stat-val {{
      font-family: var(--font-heading);
      font-size: 24px;
      font-weight: 700;
      color: var(--gold);
    }}

    .stat-lbl {{
      font-size: 12px;
      color: var(--ivory-dim);
      margin-top: 4px;
    }}

    /* SECTION 6: CASE STUDIES */
    .section-cases {{
      background-color: var(--navy-light);
      border-bottom: 1px solid var(--border-light);
    }}

    .case-cards-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 32px;
      margin-top: 48px;
    }}

    @media (min-width: 768px) {{
      .case-cards-grid {{
        grid-template-columns: 1fr 1fr;
      }}
    }}

    .case-card {{
      background-color: var(--navy-card);
      border: 1px solid var(--border-light);
      padding: 36px;
    }}

    .case-who {{
      font-family: var(--font-heading);
      font-size: 24px;
    }}

    .case-ctx {{
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--ivory-dim);
      margin-top: 4px;
    }}

    .case-timeline {{
      margin-top: 28px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }}

    .case-step {{
      border-left: 2px solid var(--border-light);
      padding-left: 20px;
    }}

    .case-step.highlight {{
      border-left-color: var(--gold);
    }}

    .case-step-tag {{
      font-family: var(--font-mono);
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--ivory-dim);
    }}

    .case-step.highlight .case-step-tag {{
      color: var(--gold);
    }}

    .case-step-text {{
      font-size: 14px;
      color: var(--ivory-muted);
      margin-top: 6px;
      line-height: 1.6;
    }}

    /* SECTION 7: CONVERSION & FAQ */
    .section-conversion {{
      background-color: var(--navy);
    }}

    .conversion-grid {{
      display: grid;
      grid-template-columns: 1fr;
      gap: 56px;
    }}

    @media (min-width: 992px) {{
      .conversion-grid {{
        grid-template-columns: 1fr 1fr;
      }}
    }}

    .nd-guarantee-box {{
      margin-top: 36px;
      border: 1px solid var(--border-gold);
      padding: 24px;
      background-color: var(--navy-light);
    }}

    .nd-title {{
      font-family: var(--font-heading);
      font-size: 18px;
      color: var(--gold);
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    .nd-desc {{
      font-size: 13.5px;
      color: var(--ivory-muted);
      margin-top: 10px;
      line-height: 1.6;
    }}

    /* ACCORDION FAQ */
    .faq-list {{
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }}

    .faq-item {{
      border-bottom: 1px solid var(--border-light);
    }}

    .faq-btn {{
      width: 100%;
      background: none;
      border: none;
      color: var(--ivory);
      font-family: var(--font-heading);
      font-size: 18px;
      text-align: left;
      padding: 18px 0;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }}

    .faq-icon {{
      transition: transform 0.3s ease;
      color: var(--gold);
      flex-shrink: 0;
    }}

    .faq-item.active .faq-icon {{
      transform: rotate(180deg);
    }}

    .faq-answer {{
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.35s cubic-bezier(0, 1, 0, 1);
      font-size: 14px;
      color: var(--ivory-muted);
      line-height: 1.7;
    }}

    .faq-item.active .faq-answer {{
      max-height: 1000px;
      padding-bottom: 20px;
      transition: max-height 0.5s ease-in-out;
    }}

    footer {{
      margin-top: 80px;
      padding-top: 32px;
      border-top: 1px solid var(--border-light);
      display: flex;
      flex-direction: column;
      gap: 16px;
      font-size: 12px;
      color: var(--ivory-dim);
    }}

    @media (min-width: 768px) {{
      footer {{
        flex-direction: row;
        justify-content: space-between;
      }}
    }}

    /* DIAGNOSTIC MODAL OVERLAY */
    .modal-overlay {{
      position: fixed;
      inset: 0;
      background-color: rgba(5, 8, 20, 0.85);
      backdrop-filter: blur(8px);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
    }}

    .modal-overlay.active {{
      opacity: 1;
      pointer-events: auto;
    }}

    .modal-box {{
      background-color: var(--navy-light);
      border: 1px solid var(--border-gold);
      max-width: 580px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      padding: 32px;
      position: relative;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8);
      border-radius: 6px;
    }}

    .modal-close {{
      position: absolute;
      top: 20px;
      right: 20px;
      background: none;
      border: none;
      color: var(--ivory-dim);
      cursor: pointer;
      padding: 4px;
    }}

    .modal-close:hover {{
      color: var(--ivory);
    }}

    .modal-progress-bar {{
      height: 4px;
      background-color: rgba(249, 248, 243, 0.1);
      width: 100%;
      border-radius: 2px;
      overflow: hidden;
      margin: 16px 0 8px 0;
    }}

    .modal-progress-fill {{
      height: 100%;
      background-color: var(--gold);
      width: 0%;
      transition: width 0.3s ease;
    }}

    .modal-scale-opts {{
      display: grid;
      gap: 10px;
      margin-top: 24px;
    }}

    .scale-btn {{
      background-color: var(--navy-card);
      border: 1px solid var(--border-light);
      color: var(--ivory);
      padding: 14px 20px;
      text-align: left;
      font-family: var(--font-body);
      font-size: 14px;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }}

    .scale-btn:hover {{
      border-color: var(--gold);
      background-color: rgba(212, 175, 55, 0.1);
    }}

    .form-group {{
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 16px;
    }}

    .form-label {{
      font-size: 13px;
      color: var(--ivory-muted);
    }}

    .form-input {{
      background-color: var(--navy-card);
      border: 1px solid var(--border-light);
      color: var(--ivory);
      padding: 12px 16px;
      border-radius: 4px;
      font-family: var(--font-body);
      font-size: 14px;
    }}

    .form-input:focus {{
      outline: none;
      border-color: var(--gold);
    }}

    .verdict-box {{
      background-color: var(--navy-card);
      border: 1px solid var(--border-gold);
      padding: 20px;
      margin-top: 20px;
      border-radius: 4px;
    }}
  </style>
</head>
<body>

  <!-- ============ 1. HERO ============ -->
  <section class="hero-section section-py">
    <div class="container">
      <div class="hero-grid">
        <div>
          <!-- Badge -->
          <div class="hero-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            Ruang aman · Privasi 100% terjaga
          </div>

          <!-- Headline H1 -->
          <h1 class="hero-title">
            Melepaskan Trauma Perselingkuhan.
            <span class="text-gold">Memulihkan Diri.</span><br>
            Mengambil Kembali Kendali Hidup Anda.
          </h1>

          <!-- Subheadline -->
          <p class="hero-subtitle">
            Program pemulihan terpadu yang menggabungkan <strong>Sains Pikiran Bawah Sadar</strong> (Hipnoterapi Klinis) dengan <strong>Coaching Berbasis Aksi</strong> — untuk memutus belenggu bayangan pengkhianatan, mengembalikan ketenangan tidur Anda, dan memulihkan kejernihan dalam mengambil keputusan.
          </p>

          <!-- CTA Buttons -->
          <div class="hero-ctas">
            <button class="btn btn-gold" onclick="openTestModal('luka-batin')">
              Akses Test Diagnostik Mandiri — Gratis
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
            <a href="{wa_consult_url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              Konsultasi Privat 1-on-1
            </a>
          </div>

          <!-- Trust Bar -->
          <div class="trust-bar">
            <div>
              <p class="trust-item-val">S.Psi</p>
              <p class="trust-item-lbl">Sarjana Psikologi</p>
            </div>
            <div>
              <p class="trust-item-val">CHt · CI</p>
              <p class="trust-item-lbl">Hypnotherapist & Instructor</p>
            </div>
            <div>
              <p class="trust-item-val">C.LC</p>
              <p class="trust-item-lbl">Certified Life Coach</p>
            </div>
            <div>
              <p class="trust-item-val">1.000+ Jam</p>
              <p class="trust-item-lbl">Pendampingan klinis</p>
            </div>
          </div>

          <p class="hero-guarantee">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
            Terikat komitmen kerahasiaan (non-disclosure). Cerita Anda berhenti di ruang sesi.
          </p>
        </div>

        <div class="hero-img-box">
          <div class="hero-img-border"></div>
          <div class="hero-img-wrap">
            <img src="{img_candle_b64}" alt="Aldi Wonk Aksan — Founder Teman Move On & Clinical Hypnotherapist">
          </div>
          <p class="hero-quote">
            “Anda tidak sedang berlebihan. Anda sedang mengalami trauma — dan trauma bisa dipulihkan.”
          </p>
          <p class="hero-author">— Aldi Wonk Aksan, Founder Teman Move On</p>
        </div>
      </div>
    </div>
  </section>


  <!-- ============ 2. EMPATHY & AGITATION ============ -->
  <section class="section-empathy section-py">
    <div class="container">
      <div class="empathy-grid">
        <div>
          <p class="eyebrow">02 — Cermin Kebenaran</p>
          <h2 class="section-title">
            Dari luar Anda terlihat kuat. Di dalam, pikiran Anda tidak pernah benar-benar beristirahat.
          </h2>
        </div>

        <div>
          <!-- Cards 2x2 Grid -->
          <div class="cards-grid-2x2">
            <div class="empathy-card">
              <div class="empathy-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path><path d="M19 3v4"></path><path d="M21 5h-4"></path></svg>
              </div>
              <h3 class="empathy-card-title">Overthinking Larut Malam</h3>
              <p class="empathy-card-desc">
                Jam 1 pagi, semua orang tidur, tapi kepala Anda memutar ulang percakapan, tanggal, dan detail yang tidak pernah Anda minta untuk diingat.
              </p>
            </div>

            <div class="empathy-card">
              <div class="empathy-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path><path d="m12 13-1-1 2-3-3-2 2-3"></path></svg>
              </div>
              <h3 class="empathy-card-title">Dada Sesak Tanpa Aba-aba</h3>
              <p class="empathy-card-desc">
                Satu nada dering, satu notifikasi, satu nama yang lewat di layar — dan tubuh Anda langsung bereaksi sebelum pikiran sempat menjelaskan.
              </p>
            </div>

            <div class="empathy-card">
              <div class="empathy-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect><path d="M12 18h.01"></path></svg>
              </div>
              <h3 class="empathy-card-title">Dorongan Memeriksa Gadget</h3>
              <p class="empathy-card-desc">
                Anda sudah berjanji berhenti. Tapi tangan Anda tetap bergerak membuka riwayat chat, lokasi, dan media sosial. Setiap kali, harga diri Anda ikut terkikis.
              </p>
            </div>

            <div class="empathy-card">
              <div class="empathy-card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="10" x="2" y="7" rx="2" ry="2"></rect><line x1="22" x2="22" y1="11" y2="13"></line><line x1="6" x2="6" y1="11" y2="13"></line></svg>
              </div>
              <h3 class="empathy-card-title">Kelelahan Mental Kronis</h3>
              <p class="empathy-card-desc">
                Anda masih bekerja, masih mengurus anak, masih tersenyum. Tapi rasanya seperti menjalani hidup dengan baterai yang tidak pernah penuh.
              </p>
            </div>
          </div>

          <!-- Reframe Block -->
          <div class="reframe-block">
            <p class="eyebrow">Mengapa “coba ikhlas” tidak pernah cukup</p>
            <p class="reframe-text">
              Nasihat “yang sabar ya”, “ikhlaskan saja”, atau “nanti juga sembuh sendiri” bekerja pada level <strong>pikiran sadar</strong> — hanya sekitar 12% dari kapasitas mental Anda. Sementara trauma pengkhianatan tersimpan di <strong>pikiran bawah sadar</strong>: tempat memori emosional, refleks waspada, dan respons tubuh dibentuk.
            </p>
            <p class="reframe-text">
              Itulah sebabnya Anda bisa <em>tahu</em> harus melepaskan, tapi tetap <em>merasa</em> panik. Bukan karena Anda lemah atau kurang beriman — tetapi karena perintah logika tidak pernah sampai ke ruang tempat luka itu disimpan. Waktu tidak menyembuhkan trauma; waktu hanya memindahkannya ke tempat yang lebih dalam.
            </p>
            <p class="reframe-text" style="font-family: var(--font-heading); font-size: 18px; margin-top: 20px;">
              Yang Anda butuhkan bukan lebih banyak kesabaran. Yang Anda butuhkan adalah <span class="reframe-highlight">proses pelepasan yang tepat sasaran.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>


  <!-- ============ 3. LEAD MAGNET / DIAGNOSTIC ============ -->
  <section id="diagnostik" class="section-diagnostic section-py">
    <div class="container">
      <div style="max-width: 640px;">
        <p class="eyebrow">03 — Diagnostik Mandiri</p>
        <h2 class="section-title">
          Sebelum memutuskan apa pun, ketahui dulu posisi Anda hari ini.
        </h2>
        <p style="margin-top: 16px; color: var(--ivory-muted); font-size: 15px;">
          Dua alat asesmen singkat (± 3 menit) yang disusun dari kerangka klinis pemulihan trauma pengkhianatan. Gratis, tanpa penghakiman, dan hasilnya milik Anda sepenuhnya.
        </p>
      </div>

      <div class="test-cards-grid">
        <!-- TEST CARD 1 -->
        <div class="test-card">
          <p class="test-card-code">TOOL 01</p>
          <h3 class="test-card-title">Test Luka Batin Akibat Perselingkuhan</h3>
          <p class="test-card-sub">Mengukur level trauma bawah sadar, hypervigilance, dan intensitas luka batin yang masih aktif.</p>
          <ul class="test-card-points">
            <li class="test-card-point">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              8 pertanyaan reflektif cepat
            </li>
            <li class="test-card-point">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Penilaian level hypervigilance & trauma
            </li>
            <li class="test-card-point">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Rekomendasi langkah intervensi awal
            </li>
          </ul>
          <div class="test-card-action">
            <button class="btn btn-gold" style="width: 100%;" onclick="openTestModal('luka-batin')">
              Mulai Test Sekarang
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          </div>
        </div>

        <!-- TEST CARD 2 -->
        <div class="test-card">
          <p class="test-card-code">TOOL 02</p>
          <h3 class="test-card-title">Test Pernikahan Pasca Pengkhianatan</h3>
          <p class="test-card-sub">Audit kejernihan relasi: sisa kepercayaan, itikad perbaikan, dan penilaian objektif kelayakan hubungan.</p>
          <ul class="test-card-points">
            <li class="test-card-point">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              8 indikator keterbukaan & komitmen
            </li>
            <li class="test-card-point">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Peta posisi kejernihan keputusan
            </li>
            <li class="test-card-point">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Analisis kelayakan rekonsiliasi
            </li>
          </ul>
          <div class="test-card-action">
            <button class="btn btn-gold" style="width: 100%;" onclick="openTestModal('pernikahan')">
              Mulai Test Sekarang
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          </div>
        </div>
      </div>

      <p style="margin-top: 32px; font-size: 12px; color: var(--ivory-dim); display: flex; gap: 8px; align-items: flex-start;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2" style="flex-shrink: 0; margin-top: 2px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
        Privasi Anda prioritas: Anda cukup mengisi <strong>inisial nama</strong> dan <strong>nomor WhatsApp aktif</strong> untuk menerima pembahasan hasil analisis. Tidak ada data yang dipublikasikan, dijual, atau dibagikan kepada pihak lain — termasuk kepada pasangan Anda.
      </p>
    </div>
  </section>


  <!-- ============ 4. FRAMEWORK ============ -->
  <section class="section-framework section-py">
    <div class="container">
      <div style="max-width: 640px;">
        <p class="eyebrow">04 — Metodologi</p>
        <h2 class="section-title">3-Stage Recovery Methodology</h2>
        <p style="margin-top: 16px; color: var(--ivory-muted); font-size: 15px;">
          Pemulihan bukan soal melupakan, melainkan soal urutan yang benar: lepaskan dulu muatan emosinya, bangun ulang cara berpikirnya, baru ambil keputusannya.
        </p>
      </div>

      <div class="stages-grid">
        <!-- STAGE 1 -->
        <div class="stage-card">
          <p class="stage-num">Stage 01</p>
          <h3 class="stage-title">Emotional Release</h3>
          <p class="stage-subtitle">Level Bawah Sadar</p>
          <p class="stage-desc">
            Pelepasan residu amarah, panik, dan bayangan traumatis melalui Hipnoterapi Klinis Terintegrasi. Kita menurunkan intensitas memori emosional sehingga tubuh Anda berhenti bereaksi berlebihan terhadap pemicu harian.
          </p>
          <ul class="stage-outcomes">
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Tidur kembali nyenyak
            </li>
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Reaksi panik menurun drastis
            </li>
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Bayangan intrusif melemah
            </li>
          </ul>
        </div>

        <!-- STAGE 2 -->
        <div class="stage-card">
          <p class="stage-num">Stage 02</p>
          <h3 class="stage-title">Mindset Reframing</h3>
          <p class="stage-subtitle">Level Kognitif</p>
          <p class="stage-desc">
            Membongkar false guilt (“jangan-jangan ini salah saya”), merekonstruksi harga diri, dan menyusun healthy boundaries melalui Trauma-Informed Coaching yang terstruktur.
          </p>
          <ul class="stage-outcomes">
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Rasa bersalah palsu terurai
            </li>
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Harga diri kembali berdiri
            </li>
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Batas diri yang tegas & sehat
            </li>
          </ul>
        </div>

        <!-- STAGE 3 -->
        <div class="stage-card">
          <p class="stage-num">Stage 03</p>
          <h3 class="stage-title">Life Reconstruction</h3>
          <p class="stage-subtitle">Level Aksi & Otonomi</p>
          <p class="stage-desc">
            Menyusun keputusan jernih tanpa beban rasa takut — apakah rekonsiliasi yang terukur dengan syarat jelas, atau berpisah dengan bermartabat dan rencana hidup yang utuh.
          </p>
          <ul class="stage-outcomes">
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Keputusan diambil dari kekuatan
            </li>
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Rencana hidup konkret
            </li>
            <li class="stage-outcome-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Kedaulatan emosi kembali
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>


  <!-- ============ 5. PRACTITIONER ============ -->
  <section class="section-practitioner section-py">
    <div class="container">
      <div class="practitioner-grid">
        <!-- Photo & Credentials -->
        <div>
          <p class="eyebrow">05 — Praktisi</p>
          <h2 class="section-title">Aldi Wonk Aksan</h2>
          <p style="font-family: var(--font-mono); font-size: 13px; color: var(--ivory-muted); margin-top: 4px; margin-bottom: 24px;">
            S.Psi · CHt · CI · C.LC — Founder Teman Move On
          </p>

          <div class="practitioner-img-card">
            <div class="practitioner-img-wrap">
              <img src="{img_new_b64}" alt="Aldi Wonk Aksan — Praktisi Pemulihan Trauma & Hipnoterapis Klinis">
              <div class="practitioner-badge-overlay">
                <p class="practitioner-badge-name">Aldi Wonk Aksan</p>
                <p class="practitioner-badge-role">Praktisi Pemulihan Trauma & Hipnoterapis Klinis</p>
              </div>
            </div>
          </div>

          <div class="cred-list">
            <div class="cred-item">
              <span class="cred-code">S.Psi</span>
              <span class="cred-desc">Sarjana Psikologi — kerangka ilmiah dalam membaca dinamika trauma.</span>
            </div>
            <div class="cred-item">
              <span class="cred-code">CHt</span>
              <span class="cred-desc">Certified Hypnotherapist — intervensi pikiran bawah sadar secara terstruktur.</span>
            </div>
            <div class="cred-item">
              <span class="cred-code">CI</span>
              <span class="cred-desc">Certified Instructor — pendidik praktisi hipnoterapi bersertifikasi.</span>
            </div>
            <div class="cred-item">
              <span class="cred-code">C.LC</span>
              <span class="cred-desc">Certified Life Coach — pendampingan aksi dan pengambilan keputusan.</span>
            </div>
          </div>
        </div>

        <!-- Narrative & Stats -->
        <div>
          <blockquote class="practitioner-quote">
            “Saya tidak pernah bertanya ‘kenapa kamu bertahan?’. Pertanyaan itu hanya menambah luka. Saya bertanya: apa yang perlu kita lepaskan lebih dulu agar Anda bisa berpikir jernih?”
          </blockquote>

          <div class="practitioner-story">
            <p>
              Selama bertahun-tahun mendampingi wanita korban perselingkuhan, saya menemukan satu pola yang berulang: mereka datang bukan karena kurang kuat, tetapi karena sudah terlalu lama kuat sendirian. Mereka sudah mencoba berdoa, bercerita ke sahabat, membaca ratusan konten pemulihan — namun tubuh mereka tetap panik setiap kali ponsel pasangan berbunyi.
            </p>
            <p>
              Pendekatan saya berbasis sains dan praktik klinis, bukan dogma atau ceramah moral. Tidak ada penghakiman terhadap keputusan Anda — baik Anda memilih memperbaiki hubungan maupun mengakhirinya. Tugas saya adalah memastikan keputusan itu lahir dari kejernihan, bukan dari trauma.
            </p>
            <p>
              Melalui ekosistem <strong>Teman Move On</strong>, saya memandu proses pemulihan privat 1-on-1 dan membangun ruang aman bagi wanita yang ingin kembali memiliki dirinya sendiri — tenang, berdaulat, dan utuh.
            </p>
          </div>

          <div class="stats-row">
            <div class="stat-box">
              <p class="stat-val">1.000+</p>
              <p class="stat-lbl">Jam sesi pendampingan</p>
            </div>
            <div class="stat-box">
              <p class="stat-val">Zero</p>
              <p class="stat-lbl">Judgment policy</p>
            </div>
            <div class="stat-box">
              <p class="stat-val">100%</p>
              <p class="stat-lbl">Kerahasiaan klien</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>


  <!-- ============ 6. CASE STUDIES ============ -->
  <section class="section-cases section-py">
    <div class="container">
      <div style="max-width: 640px;">
        <p class="eyebrow">06 — Studi Kasus Anonim</p>
        <h2 class="section-title">Transformasi nyata, identitas tetap terlindungi.</h2>
        <p style="margin-top: 14px; font-size: 14px; color: var(--ivory-muted);">
          Seluruh nama disamarkan menjadi inisial dan dipublikasikan hanya atas persetujuan tertulis klien.
        </p>
      </div>

      <div class="case-cards-grid">
        <!-- CASE 1 -->
        <div class="case-card">
          <h3 class="case-who">Ibu R.S., 34 tahun</h3>
          <p class="case-ctx">Ibu dua anak · 9 tahun pernikahan</p>
          
          <div class="case-timeline">
            <div class="case-step">
              <p class="case-step-tag">Sebelum</p>
              <p class="case-step-text">Setiap hari memeriksa ponsel suami diam-diam sejak pukul 2 pagi. Serangan panik saat mendengar notifikasi. Berat badan turun 7 kg dalam dua bulan dan hampir mengundurkan diri dari pekerjaan.</p>
            </div>
            <div class="case-step highlight">
              <p class="case-step-tag">Titik Balik — Metode 3 Tahap</p>
              <p class="case-step-text">Stage 01 melepaskan memori emosional atas kejadian pengkhianatan sehingga reaksi panik meredam. Stage 02 membongkar keyakinan “saya kurang menarik makanya dia mencari yang lain”. Stage 03 menyusun kesepakatan rekonsiliasi terukur dengan syarat transparansi yang jelas.</p>
            </div>
            <div class="case-step">
              <p class="case-step-tag" style="color: var(--gold);">Hasil Saat Ini</p>
              <p class="case-step-text">Tidur pulas kembali sejak pekan ketiga. Berhenti memeriksa ponsel tanpa merasa gelisah. Kini menjalani rekonsiliasi dengan batas yang tegas — dan tahu persis apa yang akan ia lakukan bila syarat itu dilanggar.</p>
            </div>
          </div>
        </div>

        <!-- CASE 2 -->
        <div class="case-card">
          <h3 class="case-who">Ibu D.A., 29 tahun</h3>
          <p class="case-ctx">Karyawan swasta · 4 tahun pernikahan</p>
          
          <div class="case-timeline">
            <div class="case-step">
              <p class="case-step-tag">Sebelum</p>
              <p class="case-step-text">Menangis di kamar mandi kantor hampir setiap hari. Merasa bersalah atas perselingkuhan suami dan berulang kali meminta maaf atas hal yang tidak ia lakukan. Tidak mampu mengambil keputusan apa pun.</p>
            </div>
            <div class="case-step highlight">
              <p class="case-step-tag">Titik Balik — Metode 3 Tahap</p>
              <p class="case-step-text">Stage 01 meredakan gelombang amarah dan rasa malu yang tertahan. Stage 02 mengurai false guilt dan membangun ulang harga diri serta batas komunikasi. Stage 03 memetakan skenario hidup dan kesiapan finansialnya secara realistis.</p>
            </div>
            <div class="case-step">
              <p class="case-step-tag" style="color: var(--gold);">Hasil Saat Ini</p>
              <p class="case-step-text">Mengambil keputusan berpisah dengan tenang dan bermartabat, tanpa drama dan tanpa dendam. Kembali produktif, mendapat promosi, dan menyebut dirinya “pertama kalinya merasa memiliki hidup saya sendiri”.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>


  <!-- ============ 7. FINAL CONVERSION & FAQ ============ -->
  <section class="section-conversion section-py">
    <div class="container">
      <div class="conversion-grid">
        <div>
          <p class="eyebrow">07 — Langkah Anda Berikutnya</p>
          <h2 class="section-title" style="font-size: 42px;">
            Anda sudah cukup lama bertahan sendirian.
            <span class="text-gold" style="display: block;">Sekarang giliran Anda dipulihkan.</span>
          </h2>
          <p style="margin-top: 20px; font-size: 16px; color: var(--ivory-muted); max-width: 480px;">
            Satu percakapan awal bisa mengubah arah tahun Anda. Tidak ada penghakiman, tidak ada paksaan untuk melanjutkan program — hanya ruang aman untuk memahami apa yang sebenarnya sedang terjadi pada diri Anda.
          </p>

          <div style="display: flex; flex-direction: column; gap: 14px; margin-top: 32px;" class="hero-ctas">
            <a href="{wa_consult_url}" target="_blank" rel="noopener noreferrer" class="btn btn-gold">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              Chat Privat via WhatsApp
            </a>
            <button class="btn btn-outline" onclick="openTestModal('luka-batin')">
              Mulai dari Test Gratis
            </button>
          </div>

          <div class="nd-guarantee-box">
            <p class="nd-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
              Non-Disclosure Guarantee
            </p>
            <p class="nd-desc">
              Seluruh isi percakapan, identitas, dan rekam sesi Anda bersifat rahasia dan terikat kode etik praktisi. Tidak akan pernah dipublikasikan atau dibagikan kepada siapa pun — termasuk kepada pihak keluarga maupun pasangan Anda.
            </p>
          </div>
        </div>

        <!-- FAQ ACCORDION -->
        <div>
          <p class="eyebrow eyebrow-muted">Pertanyaan yang sering diajukan</p>
          <div class="faq-list">
            <div class="faq-item">
              <button class="faq-btn" onclick="toggleFaq(this)">
                <span>Apakah sesi online seefektif sesi offline?</span>
                <svg class="faq-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="faq-answer">
                Ya. Hipnoterapi bekerja melalui komunikasi dan kondisi relaksasi, bukan melalui sentuhan fisik. Banyak klien justru merasa lebih aman dan lebih cepat terbuka ketika berada di ruang pribadinya sendiri. Yang dibutuhkan hanya koneksi stabil, earphone, dan ruangan yang tenang selama sesi berlangsung.
              </div>
            </div>

            <div class="faq-item">
              <button class="faq-btn" onclick="toggleFaq(this)">
                <span>Bagaimana jika pasangan saya menolak berubah?</span>
                <svg class="faq-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="faq-answer">
                Proses ini dimulai dari Anda, bukan dari dia. Pemulihan Anda tidak boleh disandera oleh kesediaan orang lain untuk berubah. Ketika luka batin Anda dilepaskan dan batas diri Anda tegak, Anda akan mampu menilai secara jernih apakah hubungan ini layak diperjuangkan atau layak dilepaskan — dan Anda tetap utuh apa pun pilihannya.
              </div>
            </div>

            <div class="faq-item">
              <button class="faq-btn" onclick="toggleFaq(this)">
                <span>Apakah identitas saya benar-benar aman?</span>
                <svg class="faq-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="faq-answer">
                Sepenuhnya aman. Anda boleh menggunakan inisial saja sejak awal. Data Anda tidak masuk ke daftar publik, tidak dipakai untuk iklan, dan studi kasus hanya ditayangkan setelah izin tertulis dengan identitas yang disamarkan.
              </div>
            </div>

            <div class="faq-item">
              <button class="faq-btn" onclick="toggleFaq(this)">
                <span>Apakah saya harus menceritakan semua detail yang menyakitkan?</span>
                <svg class="faq-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="faq-answer">
                Tidak. Anda memegang kendali penuh atas apa yang ingin diceritakan. Metode ini bekerja pada respons emosional, bukan pada rekonstruksi detail kejadian. Anda tidak perlu mengulang luka untuk bisa sembuh.
              </div>
            </div>

            <div class="faq-item">
              <button class="faq-btn" onclick="toggleFaq(this)">
                <span>Berapa lama proses pemulihannya?</span>
                <svg class="faq-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              <div class="faq-answer">
                Bervariasi sesuai kedalaman luka dan tujuan Anda. Sebagian besar klien merasakan penurunan intensitas kecemasan sejak sesi pertama, dengan program terstruktur umumnya berjalan beberapa sesi mengikuti tiga tahap metodologi.
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer>
        <p>© 2026 Aldi Wonk Aksan (S.Psi, CHt, CI, C.LC) · Teman Move On</p>
        <p>Layanan ini bersifat pendampingan non-medis dan bukan pengganti penanganan psikiatri darurat.</p>
      </footer>
    </div>
  </section>


  <!-- ============ INTERACTIVE DIAGNOSTIC MODAL ============ -->
  <div id="testModal" class="modal-overlay">
    <div class="modal-box">
      <button class="modal-close" onclick="closeTestModal()">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>

      <div id="modalHeader">
        <p id="modalCode" class="eyebrow">TOOL 01</p>
        <h3 id="modalTitle" style="font-family: var(--font-heading); font-size: 22px; margin-top: 6px;">Title</h3>
      </div>

      <div id="quizBody" style="margin-top: 20px;">
        <div class="modal-progress-bar">
          <div id="progressFill" class="modal-progress-fill"></div>
        </div>
        <p id="questionStepText" style="font-size: 12px; color: var(--ivory-dim);">Pertanyaan 1 dari 8</p>
        <p id="questionText" style="font-family: var(--font-heading); font-size: 18px; margin-top: 14px; line-height: 1.4;">
          Question text goes here...
        </p>

        <div class="modal-scale-opts">
          <button class="scale-btn" onclick="submitAnswer(0)">1. Tidak pernah</button>
          <button class="scale-btn" onclick="submitAnswer(1)">2. Jarang</button>
          <button class="scale-btn" onclick="submitAnswer(2)">3. Sering</button>
          <button class="scale-btn" onclick="submitAnswer(3)">4. Hampir setiap hari</button>
        </div>
      </div>

      <div id="resultBody" style="display: none; margin-top: 20px;">
        <p style="font-size: 14px; color: var(--gold); font-weight: 600;">Test Selesai!</p>
        <p id="resultScore" style="font-family: var(--font-heading); font-size: 24px; margin-top: 4px;">Skor Anda: 0 / 24</p>
        
        <div class="verdict-box">
          <p id="resultLevel" style="font-family: var(--font-heading); font-size: 18px; color: var(--gold);"></p>
          <p id="resultVerdict" style="font-size: 14px; color: var(--ivory-muted); margin-top: 8px; line-height: 1.6;"></p>
        </div>

        <p style="font-size: 13px; color: var(--ivory-dim); margin-top: 20px;">
          Isi inisial nama & WhatsApp Anda untuk mengirim pembahasan hasil ke Kak Aldi secara privat:
        </p>

        <div class="form-group">
          <label class="form-label">Inisial Nama Anda</label>
          <input type="text" id="clientInitial" class="form-input" placeholder="Contoh: R.S.">
        </div>

        <div class="form-group">
          <label class="form-label">Nomor WhatsApp (Aktif)</label>
          <input type="tel" id="clientPhone" class="form-input" placeholder="Contoh: 081234567890">
        </div>

        <button class="btn btn-gold" style="width: 100%; margin-top: 24px;" onclick="sendResultToWA()">
          Dapatkan Pembahasan Hasil via WhatsApp
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </button>
      </div>
    </div>
  </div>


  <!-- ============ JAVASCRIPT LOGIC ============ -->
  <script>
    // FAQ Accordion Toggle
    function toggleFaq(btn) {{
      const item = btn.parentElement;
      const isActive = item.classList.contains('active');
      
      document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));
      
      if (!isActive) {{
        item.classList.add('active');
      }}
    }}

    // Diagnostic Test Data
    const testsData = {json.dumps(tests_data)};
    const waNumber = "{wa_number}";

    let currentTestId = null;
    let currentStep = 0;
    let userAnswers = [];

    function openTestModal(testId) {{
      currentTestId = testId;
      currentStep = 0;
      userAnswers = [];
      
      const tData = testsData[testId];
      document.getElementById('modalCode').innerText = tData.code;
      document.getElementById('modalTitle').innerText = tData.title;
      
      document.getElementById('quizBody').style.display = 'block';
      document.getElementById('resultBody').style.display = 'none';
      
      renderQuestion();
      document.getElementById('testModal').classList.add('active');
    }}

    function closeTestModal() {{
      document.getElementById('testModal').classList.remove('active');
    }}

    function renderQuestion() {{
      const tData = testsData[currentTestId];
      const total = tData.questions.length;
      
      document.getElementById('progressFill').style.width = ((currentStep / total) * 100) + '%';
      document.getElementById('questionStepText').innerText = `Pertanyaan ${{currentStep + 1}} dari ${{total}} · Jawab sejujurnya`;
      document.getElementById('questionText').innerText = tData.questions[currentStep];
    }}

    function submitAnswer(val) {{
      userAnswers.push(val);
      currentStep++;
      
      const tData = testsData[currentTestId];
      if (currentStep < tData.questions.length) {{
        renderQuestion();
      }} else {{
        showResults();
      }}
    }}

    function showResults() {{
      document.getElementById('quizBody').style.display = 'none';
      document.getElementById('resultBody').style.display = 'block';
      
      const tData = testsData[currentTestId];
      const totalScore = userAnswers.reduce((a, b) => a + b, 0);
      const maxScore = tData.questions.length * 3;
      
      let band = tData.bands[tData.bands.length - 1];
      for (let b of tData.bands) {{
        if (totalScore <= b.max) {{
          band = b;
          break;
        }}
      }}
      
      document.getElementById('resultScore').innerText = `Skor Anda: ${{totalScore}} / ${{maxScore}}`;
      document.getElementById('resultLevel').innerText = band.level;
      document.getElementById('resultVerdict').innerText = band.verdict;
      
      // Store in window for WA send
      window.lastTestResult = {{
        title: tData.title,
        score: totalScore,
        maxScore: maxScore,
        level: band.level
      }};
    }}

    function sendResultToWA() {{
      const name = document.getElementById('clientInitial').value.trim() || "-";
      const phone = document.getElementById('clientPhone').value.trim() || "-";
      const res = window.lastTestResult;
      
      const text = `Halo Kak Aldi, saya baru menyelesaikan ${{res.title}}.\n\nInisial: ${{name}}\nWhatsApp: ${{phone}}\nSkor: ${{res.score}}/${{res.maxScore}}\nHasil: ${{res.level}}\n\nSaya ingin mendapatkan pembahasan hasil dan langkah pemulihan saya. Terima kasih.`;
      
      const waUrl = `https://wa.me/${{waNumber}}?text=${{encodeURIComponent(text)}}`;
      window.open(waUrl, '_blank');
      closeTestModal();
    }}
  </script>
</body>
</html>
"""

output_path = "/Users/aldiwonk/Documents/project vibe coding/autoritypage aldiwonk/aldiwonk/scalev-landing-page.html"
with open(output_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"Generated scalev-landing-page.html successfully at {output_path}")
