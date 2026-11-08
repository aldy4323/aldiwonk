import type { LandingPage } from "./landing-page-service";

export const DEFAULT_MEMBERSHIP_LANDING_PAGE: LandingPage = {
  id: "e9a667b2-65f5-46aa-b2b7-a8fa2e0d37e2",
  title: "Ruang Terapi Mandiri & Program Pendampingan 24 Jam — Coach Aldi Wonk Aksan",
  slug: "membership-offer",
  prompt: "Halaman penawaran program pemulihan luka batin 7 hari dan asisten AI 24 jam WhatsApp (Interactive Animated Chat Therapy Simulator)",
  meta_description: "Teman siaga 24 jam di WhatsApp untuk meredakan overthinking, memulihkan trauma pengkhianatan, dan menata batin bersama Coach Aldi Wonk Aksan.",
  is_published: true,
  created_at: "2026-10-29T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ruang Terapi Mandiri & Teman Siaga 24 Jam — Coach Aldi Wonk Aksan</title>
  <meta name="description" content="Teman siaga 24 jam di WhatsApp untuk meredakan overthinking, memulihkan trauma pengkhianatan, dan menata batin bersama Coach Aldi Wonk Aksan.">
  
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <!-- Meta Pixel -->
  <script>
  if (typeof window !== 'undefined' && location.hostname.includes('aldiwonkaksan.com')) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init','933226294972662');
    fbq('track','PageView');
    fbq('track','ViewContent',{content_name:'paket_7_hari',value:97000,currency:'IDR'});
  }

  function trackCheckout(planName, val) {
    if (typeof window !== 'undefined' && window.fbq && location.hostname.includes('aldiwonkaksan.com')) {
      window.fbq('track', 'InitiateCheckout', { content_name: planName, value: val, currency: 'IDR' });
    }
  }

  function forwardParams(baseUrl) {
    if (typeof window === 'undefined') return baseUrl;
    var search = window.location.search;
    if (!search) return baseUrl;
    var glue = baseUrl.indexOf('?') === -1 ? '?' : '&';
    return baseUrl + glue + search.substring(1);
  }
  </script>

  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    :root {
      --navy-950: #060a19;
      --navy-900: #0a1128;
      --navy-card: #0f1938;
      --navy-card-hover: #15224d;
      --navy-border: rgba(212, 175, 55, 0.24);
      
      --gold-500: #d4af37;
      --gold-400: #e6c86e;
      --gold-light: #f7e8b8;
      --gold-glow: rgba(212, 175, 55, 0.28);
      
      --ivory: #faf8f2;
      --ivory-muted: #cbd2e1;
      --ivory-dim: #949cb5;
      
      --rose: #f43f5e;
      --rose-bg: rgba(244, 63, 94, 0.1);
      --emerald: #10b981;
      --emerald-glow: rgba(16, 185, 129, 0.2);
      --wa-green: #25d366;
    }

    body {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--navy-950);
      color: var(--ivory);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      padding-bottom: 95px;
      background-image: 
        radial-gradient(circle at 10% 8%, rgba(212, 175, 55, 0.08) 0%, transparent 45%),
        radial-gradient(circle at 90% 45%, rgba(16, 185, 129, 0.05) 0%, transparent 45%),
        radial-gradient(circle at 50% 85%, rgba(244, 63, 94, 0.05) 0%, transparent 50%);
    }

    .container {
      width: 100%;
      max-width: 660px;
      margin: 0 auto;
      padding: 0 18px;
    }

    /* TOP BAR URGENSI */
    .top-bar {
      text-align: center;
      padding: 10px 16px;
      font-size: 12px;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(90deg, rgba(244, 63, 94, 0.22) 0%, rgba(212, 175, 55, 0.25) 50%, rgba(244, 63, 94, 0.22) 100%);
      border-bottom: 1px solid rgba(244, 63, 94, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      letter-spacing: 0.02em;
    }

    .top-timer-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid var(--gold-400);
      color: var(--gold-light);
      padding: 2px 8px;
      border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.05em;
    }

    /* PULSING RED DOT */
    .pulsing-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #f43f5e;
      display: inline-block;
      box-shadow: 0 0 10px #f43f5e;
      animation: pulse-dot 1.4s infinite;
    }

    @keyframes pulse-dot {
      0% { transform: scale(0.95); opacity: 0.8; }
      50% { transform: scale(1.35); opacity: 1; }
      100% { transform: scale(0.95); opacity: 0.8; }
    }

    /* HEADER / HERO */
    header {
      padding: 26px 0 20px;
      text-align: center;
    }

    .badge-coach {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 11.5px;
      font-weight: 800;
      color: #ffd27d;
      background: rgba(212, 175, 55, 0.12);
      border: 1px solid rgba(212, 175, 55, 0.35);
      padding: 6px 14px;
      border-radius: 30px;
      margin-bottom: 16px;
      letter-spacing: 0.04em;
      line-height: 1.4;
      text-transform: uppercase;
    }

    h1 {
      font-family: "Cinzel", Georgia, serif;
      font-size: clamp(23px, 5.2vw, 32px);
      line-height: 1.3;
      margin-bottom: 14px;
      color: #ffffff;
      font-weight: 700;
    }

    h1 span {
      background: linear-gradient(135deg, #fff7de 0%, #e6c86e 50%, #d4af37 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: block;
      margin-top: 6px;
      font-size: 0.92em;
    }

    .lead-text {
      font-size: 15px;
      color: var(--ivory-muted);
      line-height: 1.65;
      margin-bottom: 20px;
      max-width: 580px;
      margin-left: auto;
      margin-right: auto;
    }

    /* HERO PILLS */
    .hero-pills {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      margin-bottom: 22px;
    }

    .hero-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(212, 175, 55, 0.22);
      border-radius: 20px;
      padding: 5px 12px;
      font-size: 11.5px;
      color: var(--gold-light);
      font-weight: 600;
    }

    .hero-action-group {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }

    .btn-hero-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: linear-gradient(135deg, #f7e8b8 0%, #d4af37 100%);
      color: #060a19;
      font-weight: 800;
      font-size: 16px;
      padding: 15px 30px;
      border-radius: 40px;
      text-decoration: none;
      box-shadow: 0 8px 30px rgba(212, 175, 55, 0.45);
      transition: all 0.25s ease;
      width: 100%;
      max-width: 420px;
    }

    .btn-hero-cta:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(212, 175, 55, 0.6);
    }

    .btn-hero-peek {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      background: rgba(37, 211, 102, 0.08);
      border: 1.5px solid rgba(37, 211, 102, 0.4);
      color: #5cf095;
      font-size: 13px;
      font-weight: 700;
      padding: 9px 18px;
      border-radius: 24px;
      text-decoration: none;
      transition: all 0.2s;
      animation: float-peek 2s infinite ease-in-out;
    }

    .btn-hero-peek:hover {
      background: rgba(37, 211, 102, 0.16);
      border-color: #25d366;
      color: #ffffff;
    }

    @keyframes float-peek {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); }
    }

    .hero-sub-cta {
      font-size: 11.5px;
      color: var(--ivory-dim);
      margin-top: 4px;
    }

    .hero-curiosity-card {
      background: linear-gradient(180deg, rgba(212, 175, 55, 0.08) 0%, rgba(15, 25, 56, 0.8) 100%);
      border: 1px dashed rgba(212, 175, 55, 0.35);
      border-radius: 14px;
      padding: 12px 16px;
      margin-top: 16px;
      font-size: 12.5px;
      color: var(--ivory-muted);
      line-height: 1.55;
      text-align: left;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .hero-curiosity-card strong {
      color: #ffffff;
    }

    /* SECTION CARD UMUM */
    .section-card {
      background: var(--navy-card);
      border: 1px solid var(--navy-border);
      border-radius: 22px;
      padding: 26px 22px;
      margin-bottom: 26px;
    }

    /* VALIDASI (EMPATI BUNDA) */
    .validation-box {
      background: linear-gradient(180deg, rgba(244, 63, 94, 0.09) 0%, rgba(15, 25, 56, 0.95) 100%);
      border: 1px solid rgba(244, 63, 94, 0.3);
      border-radius: 22px;
      padding: 26px 22px;
      margin-bottom: 28px;
    }

    .validation-badge {
      font-size: 11.5px;
      font-weight: 800;
      color: #ff94a7;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .validation-title {
      font-weight: 800;
      font-size: 18px;
      color: #fff;
      line-height: 1.4;
      margin-bottom: 16px;
    }

    .pain-cards {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 20px;
    }

    .pain-card {
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid rgba(244, 63, 94, 0.2);
      border-radius: 14px;
      padding: 14px 16px;
    }

    .pain-card-title {
      font-size: 14px;
      font-weight: 700;
      color: #ffccd5;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .pain-card-text {
      font-size: 13px;
      color: var(--ivory-muted);
      line-height: 1.55;
    }

    .validation-footer {
      border-top: 1px solid rgba(255, 255, 255, 0.09);
      margin-top: 16px;
      padding-top: 15px;
      font-size: 13.5px;
      color: #ffffff;
      font-weight: 500;
      line-height: 1.6;
      font-style: italic;
    }

    /* THE BREAKTHROUGH (KONTRAST & NOVELTY) */
    .breakthrough-box {
      background: linear-gradient(180deg, #101c3d 0%, #081026 100%);
      border: 1.5px solid var(--gold-500);
      border-radius: 22px;
      padding: 26px 22px;
      margin-bottom: 28px;
      position: relative;
    }

    .breakthrough-kicker {
      font-size: 11px;
      font-weight: 800;
      color: var(--gold-light);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 8px;
      text-align: center;
    }

    .breakthrough-title {
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1.35;
      margin-bottom: 16px;
      text-align: center;
    }

    .contrast-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 22px;
    }

    .contrast-item {
      border-radius: 14px;
      padding: 14px 16px;
      font-size: 13px;
      line-height: 1.55;
    }

    .contrast-item.old-way {
      background: rgba(244, 63, 94, 0.07);
      border: 1px solid rgba(244, 63, 94, 0.25);
      color: #ffccd5;
    }

    .contrast-item.new-way {
      background: rgba(16, 185, 129, 0.09);
      border: 1.5px solid rgba(16, 185, 129, 0.4);
      color: #d1fae5;
    }

    .contrast-label {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .usp-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 18px;
    }

    .usp-item {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(212, 175, 55, 0.2);
      border-radius: 12px;
      padding: 12px 14px;
    }

    .usp-icon {
      font-size: 18px;
      flex-shrink: 0;
      line-height: 1.2;
    }

    .usp-text strong {
      color: #fff;
      font-size: 13.5px;
      display: block;
      margin-bottom: 2px;
    }

    .usp-text p {
      font-size: 12.5px;
      color: var(--ivory-muted);
      line-height: 1.5;
    }

    /* =====================================================
       INTERACTIVE ANIMATED WHATSAPP SIMULATOR & TERAPI JAM 02.00
       ===================================================== */
    .wa-interactive-wrapper {
      margin-bottom: 30px;
    }

    .sim-header-box {
      text-align: center;
      margin-bottom: 16px;
    }

    .sim-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(37, 211, 102, 0.15);
      border: 1px solid rgba(37, 211, 102, 0.35);
      color: #5cf095;
      font-size: 11px;
      font-weight: 800;
      padding: 4px 12px;
      border-radius: 20px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 8px;
    }

    .sim-headline {
      font-size: 19px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1.35;
      margin-bottom: 6px;
    }

    .sim-subheadline {
      font-size: 13px;
      color: var(--ivory-dim);
      line-height: 1.5;
    }

    /* SCENARIO SELECTOR BUTTONS */
    .sim-selector {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 10px;
      margin-bottom: 14px;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }

    .sim-selector::-webkit-scrollbar {
      display: none;
    }

    .sim-chip {
      background: rgba(15, 25, 56, 0.8);
      border: 1px solid rgba(212, 175, 55, 0.25);
      border-radius: 20px;
      padding: 8px 14px;
      color: var(--ivory-muted);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .sim-chip:hover {
      border-color: var(--gold-400);
      color: #ffffff;
    }

    .sim-chip.active {
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.22) 0%, rgba(37, 211, 102, 0.18) 100%);
      border-color: #25d366;
      color: #ffffff;
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.2);
    }

    /* WHATSAPP SMARTPHONE MOCKUP */
    .wa-container {
      background: #0b141a;
      border: 1.5px solid rgba(37, 211, 102, 0.4);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 16px 45px rgba(0, 0, 0, 0.6), 0 0 25px rgba(37, 211, 102, 0.15);
      position: relative;
    }

    .wa-top-bar-phone {
      background: #1f2c34;
      padding: 6px 16px 4px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-weight: 600;
      color: #aebac1;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }

    .wa-header {
      background: #202c33;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .wa-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .wa-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #d4af37 0%, #005c4b 100%);
      color: #ffffff;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      position: relative;
    }

    .wa-avatar-badge {
      position: absolute;
      bottom: -1px;
      right: -1px;
      width: 13px;
      height: 13px;
      background: #25d366;
      border: 2px solid #202c33;
      border-radius: 50%;
    }

    .wa-status-name {
      font-size: 14.5px;
      font-weight: 700;
      color: #e9edef;
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .wa-verified-icon {
      color: #25d366;
      font-size: 13px;
    }

    .wa-status-sub {
      font-size: 11.5px;
      color: #25d366;
      display: flex;
      align-items: center;
      gap: 5px;
      font-weight: 500;
      transition: color 0.2s;
    }

    .wa-header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .btn-replay-sim {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #e9edef;
      font-size: 11px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 14px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: all 0.2s;
    }

    .btn-replay-sim:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #5cf095;
    }

    /* WA CHAT BODY & BUBBLES */
    .wa-body {
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background-color: #0b141a;
      background-image: 
        radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px);
      background-size: 16px 16px;
      min-height: 480px;
      position: relative;
    }

    .wa-time-badge {
      align-self: center;
      background: #182229;
      color: #8696a0;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 8px;
      font-weight: 500;
      box-shadow: 0 1px 4px rgba(0,0,0,0.3);
      margin-bottom: 4px;
    }

    .wa-bubble {
      max-width: 90%;
      padding: 10px 14px;
      border-radius: 12px;
      line-height: 1.5;
      font-size: 13.5px;
      position: relative;
      opacity: 0;
      transform: translateY(12px);
      transition: opacity 0.35s ease, transform 0.35s ease;
    }

    .wa-bubble.show {
      opacity: 1;
      transform: translateY(0);
    }

    .wa-bubble.bunda {
      align-self: flex-end;
      background: #005c4b;
      color: #e9edef;
      border-bottom-right-radius: 3px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }

    .wa-bubble.ai {
      align-self: flex-start;
      background: #202c33;
      color: #d1d7db;
      border-bottom-left-radius: 3px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
    }

    .wa-sender {
      font-size: 11px;
      font-weight: 700;
      display: block;
      margin-bottom: 4px;
    }

    .wa-bubble.bunda .wa-sender {
      color: #ffd27d;
      text-align: right;
    }

    .wa-bubble.ai .wa-sender {
      color: #5cf095;
    }

    .wa-meta-time {
      font-size: 10px;
      opacity: 0.65;
      margin-top: 5px;
      display: block;
      text-align: right;
    }

    /* TYPING INDICATOR */
    .typing-bubble {
      align-self: flex-start;
      background: #202c33;
      padding: 10px 16px;
      border-radius: 12px;
      border-bottom-left-radius: 3px;
      display: none;
      align-items: center;
      gap: 5px;
    }

    .typing-bubble.active {
      display: inline-flex;
    }

    .typing-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #8696a0;
      animation: typing-jump 1.3s infinite ease-in-out;
    }

    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }

    @keyframes typing-jump {
      0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
      40% { transform: translateY(-6px); opacity: 1; background: #25d366; }
    }

    /* =====================================================
       MINI-TERAPI ELEMEN DI DALAM CHAT (BREATHING & AUDIO)
       ===================================================== */
    .therapy-embed-card {
      background: #111b21;
      border: 1px solid rgba(37, 211, 102, 0.35);
      border-radius: 14px;
      padding: 14px 12px;
      margin: 10px 0 6px;
    }

    .therapy-embed-title {
      font-size: 12px;
      font-weight: 800;
      color: #5cf095;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    /* BREATHING CIRCLE WIDGET */
    .breathing-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 0;
    }

    .breathing-visual-container {
      position: relative;
      width: 110px;
      height: 110px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 10px;
    }

    .breathing-glow-circle {
      position: absolute;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(37, 211, 102, 0.3) 0%, rgba(212, 175, 55, 0.15) 70%, transparent 100%);
      border: 2px solid #25d366;
      box-shadow: 0 0 20px rgba(37, 211, 102, 0.3);
      animation: breath-cycle 10s infinite ease-in-out;
      transform-origin: center;
    }

    @keyframes breath-cycle {
      0% { transform: scale(0.85); border-color: #25d366; box-shadow: 0 0 12px rgba(37, 211, 102, 0.3); }
      35% { transform: scale(1.3); border-color: #f7e8b8; box-shadow: 0 0 28px rgba(212, 175, 55, 0.5); }
      55% { transform: scale(1.3); border-color: #f7e8b8; }
      100% { transform: scale(0.85); border-color: #25d366; box-shadow: 0 0 12px rgba(37, 211, 102, 0.3); }
    }

    .breathing-text-center {
      position: relative;
      z-index: 2;
      text-align: center;
    }

    .breath-phase-label {
      font-size: 11px;
      font-weight: 800;
      color: #ffffff;
      display: block;
      text-shadow: 0 2px 4px rgba(0,0,0,0.8);
    }

    .breath-sec-counter {
      font-size: 10px;
      color: var(--gold-light);
      font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, monospace;
    }

    .breathing-instruction {
      font-size: 11.5px;
      color: #d1d7db;
      text-align: center;
      line-height: 1.45;
      font-style: italic;
    }

    /* WHATSAPP VOICE NOTE AUDIO PLAYER */
    .wa-voice-player {
      background: #182229;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 8px 0 4px;
    }

    .wa-play-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #25d366;
      color: #060a19;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.2s;
      font-size: 14px;
    }

    .wa-play-btn:hover {
      transform: scale(1.08);
      background: #5cf095;
    }

    .wa-waveform-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .wa-waveform-bars {
      display: flex;
      align-items: center;
      gap: 2px;
      height: 18px;
    }

    .waveform-bar {
      width: 3px;
      border-radius: 2px;
      background: #8696a0;
      transition: height 0.2s, background 0.2s;
    }

    .waveform-bar.active {
      background: #25d366;
      animation: wave-bounce 1s infinite ease-in-out;
    }

    @keyframes wave-bounce {
      0%, 100% { height: 6px; }
      50% { height: 18px; }
    }

    .wa-audio-progress-bar {
      width: 100%;
      height: 3px;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 2px;
      overflow: hidden;
      margin: 2px 0 3px;
      cursor: pointer;
    }

    .wa-audio-progress-fill {
      height: 100%;
      width: 0%;
      background: #25d366;
      border-radius: 2px;
      transition: width 0.2s linear;
    }

    .wa-audio-meta {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: #8696a0;
      font-family: ui-monospace, SFMono-Regular, monospace;
    }

    .audio-caption-note {
      font-size: 11px;
      color: var(--gold-light);
      margin-top: 8px;
      padding: 7px 10px;
      background: rgba(212, 175, 55, 0.09);
      border-radius: 8px;
      line-height: 1.45;
      border-left: 2.5px solid var(--gold-400);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* BOTTOM WA BAR (MOCKUP INPUT) */
    .wa-bottom-bar {
      background: #202c33;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .wa-input-fake {
      flex: 1;
      background: #2a3942;
      border-radius: 20px;
      padding: 8px 14px;
      font-size: 13px;
      color: #8696a0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .wa-mic-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #00a884;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
    }

    /* SIMULATOR FOOTER CTA */
    .sim-cta-callout {
      margin-top: 14px;
      background: rgba(37, 211, 102, 0.08);
      border: 1px dashed rgba(37, 211, 102, 0.35);
      border-radius: 14px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }

    .sim-cta-text {
      font-size: 13px;
      color: #e9edef;
      line-height: 1.45;
    }

    .sim-cta-btn {
      background: linear-gradient(135deg, #25d366 0%, #10b981 100%);
      color: #060a19;
      font-size: 12.5px;
      font-weight: 800;
      padding: 8px 16px;
      border-radius: 20px;
      text-decoration: none;
      white-space: nowrap;
      transition: all 0.2s;
    }

    .sim-cta-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.4);
    }

    /* ROADMAP 30 MENIT */
    .timeline-box {
      background: rgba(20, 31, 69, 0.65);
      border: 1px solid rgba(212, 175, 55, 0.25);
      border-radius: 20px;
      padding: 24px 20px;
      margin-bottom: 26px;
    }

    .timeline-header {
      font-size: 17px;
      font-weight: 800;
      color: var(--gold-light);
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .timeline-steps {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }

    .timeline-step {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      font-size: 13.5px;
    }

    .timeline-time {
      background: rgba(212, 175, 55, 0.18);
      color: var(--gold-400);
      font-weight: 700;
      font-size: 11.5px;
      padding: 4px 10px;
      border-radius: 8px;
      white-space: nowrap;
      margin-top: 2px;
    }

    .timeline-text {
      color: var(--ivory-muted);
      line-height: 1.5;
    }

    .timeline-text strong {
      color: #fff;
    }

    /* BUKTI SOSIAL (TESTIMONI WHATSAPP) */
    .testimonial-section {
      margin-bottom: 28px;
    }

    .section-headline {
      font-size: 20px;
      font-weight: 800;
      color: #fff;
      text-align: center;
      margin-bottom: 6px;
    }

    .section-subheadline {
      font-size: 13px;
      color: var(--ivory-dim);
      text-align: center;
      margin-bottom: 18px;
    }

    .testimonial-cards {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .testimonial-card {
      background: var(--navy-card);
      border: 1px solid rgba(212, 175, 55, 0.2);
      border-radius: 16px;
      padding: 18px;
    }

    .testimonial-user {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      padding-bottom: 8px;
    }

    .user-info {
      font-size: 13px;
      font-weight: 700;
      color: var(--gold-light);
    }

    .user-badge {
      font-size: 11px;
      color: #5cf095;
      background: rgba(37, 211, 102, 0.12);
      padding: 3px 8px;
      border-radius: 12px;
      font-weight: 600;
    }

    .testimonial-quote {
      font-size: 13px;
      color: var(--ivory-muted);
      line-height: 1.6;
      font-style: italic;
    }

    /* VALUE STACK & CHECKOUT CARD */
    .checkout-card {
      background: linear-gradient(180deg, #131d47 0%, #0a1129 100%);
      border: 2px solid var(--gold-500);
      border-radius: 24px;
      padding: 30px 20px;
      box-shadow: 0 16px 50px rgba(0, 0, 0, 0.65), 0 0 35px var(--gold-glow);
      margin-bottom: 30px;
      position: relative;
    }

    .card-kicker {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--gold-light);
      font-weight: 800;
      margin-bottom: 6px;
      text-align: center;
    }

    .card-title {
      font-size: 23px;
      color: #fff;
      text-align: center;
      margin-bottom: 6px;
      font-weight: 800;
    }

    .card-subtitle {
      font-size: 13px;
      color: var(--ivory-muted);
      text-align: center;
      margin-bottom: 18px;
      line-height: 1.5;
    }

    /* URGENSI TIMER BOX DI DALAM CHECKOUT CARD */
    .urgency-timer-card {
      background: linear-gradient(180deg, rgba(244, 63, 94, 0.14) 0%, rgba(15, 25, 56, 0.95) 100%);
      border: 1.5px solid rgba(244, 63, 94, 0.5);
      border-radius: 18px;
      padding: 16px 14px;
      margin-bottom: 20px;
      text-align: center;
      box-shadow: 0 6px 20px rgba(244, 63, 94, 0.15);
    }

    .urgency-timer-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 800;
      color: #ffb4c2;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 10px;
    }

    .countdown-clock {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-bottom: 12px;
    }

    .clock-unit {
      background: #060a19;
      border: 1px solid var(--gold-500);
      border-radius: 10px;
      padding: 8px 12px;
      min-width: 62px;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-shadow: inset 0 2px 8px rgba(0,0,0,0.8);
    }

    .clock-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 26px;
      font-weight: 900;
      color: #ffffff;
      line-height: 1;
      letter-spacing: 0.02em;
    }

    .clock-tag {
      font-size: 9.5px;
      font-weight: 700;
      color: var(--gold-light);
      margin-top: 4px;
      letter-spacing: 0.06em;
    }

    .clock-sep {
      font-size: 24px;
      font-weight: 900;
      color: var(--gold-400);
      margin-bottom: 14px;
      animation: pulse-dot 1s infinite;
    }

    .urgency-seats-left {
      background: rgba(0, 0, 0, 0.35);
      border-radius: 12px;
      padding: 10px 12px;
      border: 1px solid rgba(255, 255, 255, 0.06);
    }

    .seats-progress-bar {
      width: 100%;
      height: 8px;
      background: rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 7px;
    }

    .seats-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #d4af37 0%, #f43f5e 100%);
      border-radius: 10px;
      transition: width 0.4s ease;
    }

    .seats-text {
      font-size: 12px;
      color: #ffccd5;
      line-height: 1.45;
    }

    .seats-text strong {
      color: #ffffff;
      font-weight: 800;
      text-decoration: underline;
    }

    /* STACK CONTAINER */
    .stack-container {
      background: rgba(6, 10, 25, 0.75);
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 18px;
      padding: 18px 16px;
      margin-bottom: 22px;
    }

    .stack-header-text {
      font-size: 12px;
      color: var(--gold-light);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .stack-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 18px;
    }

    .stack-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      font-size: 13px;
      line-height: 1.45;
    }

    .stack-item-title {
      color: #ffffff;
      font-weight: 600;
      display: flex;
      gap: 8px;
    }

    .stack-item-val {
      font-size: 12px;
      color: var(--ivory-dim);
      text-decoration: line-through;
      white-space: nowrap;
      font-weight: 500;
    }

    .stack-divider {
      border-top: 1px dashed rgba(212, 175, 55, 0.3);
      margin: 16px 0;
    }

    .total-value-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      color: var(--ivory-dim);
      margin-bottom: 10px;
    }

    .deal-price-spotlight {
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.16) 0%, rgba(10, 17, 40, 0.95) 100%);
      border: 1.5px solid var(--gold-500);
      border-radius: 16px;
      padding: 16px;
      text-align: center;
    }

    .price-kicker {
      font-size: 12px;
      font-weight: 700;
      color: var(--gold-light);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 4px;
    }

    .price-cluster {
      display: inline-flex;
      align-items: baseline;
      gap: 4px;
      margin-bottom: 6px;
    }

    .price-rp {
      font-size: 20px;
      font-weight: 800;
      color: var(--gold-400);
    }

    .price-nominal {
      font-size: 42px;
      font-weight: 900;
      color: #ffffff;
      line-height: 1;
      letter-spacing: -0.02em;
    }

    .price-rate-text {
      font-size: 12.5px;
      color: var(--gold-light);
      font-weight: 600;
    }

    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #f7e8b8 0%, #d4af37 100%);
      color: #060a19;
      font-size: 17px;
      font-weight: 800;
      padding: 18px;
      border-radius: 40px;
      border: none;
      cursor: pointer;
      box-shadow: 0 8px 30px rgba(212, 175, 55, 0.45);
      transition: all 0.25s ease;
      display: block;
      text-align: center;
      text-decoration: none;
      letter-spacing: 0.01em;
    }

    .btn-submit:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(212, 175, 55, 0.6);
    }

    .payment-trust-bar {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      margin-top: 16px;
      font-size: 12px;
      color: var(--ivory-dim);
      text-align: center;
    }

    .fallback-plan-link {
      display: block;
      text-align: center;
      margin-top: 20px;
      font-size: 12px;
      color: var(--ivory-dim);
      text-decoration: underline;
      transition: color 0.2s;
    }

    .fallback-plan-link:hover {
      color: var(--gold-light);
    }

    /* GARANSI */
    .guarantee-box {
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.14) 0%, rgba(10, 17, 40, 0.95) 100%);
      border: 1.5px solid var(--gold-500);
      border-radius: 18px;
      padding: 22px 20px;
      margin-bottom: 26px;
      display: flex;
      gap: 16px;
      align-items: flex-start;
    }

    .guarantee-shield {
      font-size: 32px;
      line-height: 1;
      flex-shrink: 0;
    }

    .guarantee-content h4 {
      font-size: 15px;
      font-weight: 800;
      color: var(--gold-light);
      letter-spacing: 0.04em;
      margin-bottom: 6px;
      text-transform: uppercase;
    }

    .guarantee-content p {
      font-size: 13px;
      color: var(--ivory-muted);
      line-height: 1.6;
    }

    .guarantee-content a {
      color: #ffd27d;
      font-weight: 700;
      text-decoration: underline;
    }

    /* FAQ */
    .faq-section {
      margin-bottom: 28px;
    }

    .faq-item {
      background: var(--navy-card);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 16px 18px;
      margin-bottom: 12px;
    }

    .faq-q {
      font-size: 14.5px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 6px;
    }

    .faq-a {
      font-size: 13px;
      color: var(--ivory-muted);
      line-height: 1.6;
    }

    /* DISCLAIMER */
    .disclaimer-card {
      background: rgba(10, 17, 40, 0.95);
      border: 1.5px solid rgba(244, 63, 94, 0.35);
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 24px;
      text-align: center;
    }

    .disclaimer-badge {
      font-size: 11px;
      font-weight: 800;
      color: #ff859b;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 8px;
    }

    .disclaimer-text {
      font-size: 12.5px;
      color: var(--ivory-muted);
      line-height: 1.6;
      margin-bottom: 10px;
    }

    .disclaimer-emergency {
      font-size: 13px;
      color: #ffccd5;
      font-weight: 700;
      line-height: 1.55;
    }

    .disclaimer-emergency a {
      color: #fff;
      text-decoration: underline;
    }

    /* FOOTER */
    footer {
      text-align: center;
      padding: 20px 0 30px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 13px;
      color: var(--ivory-dim);
    }

    /* FLOATING MOBILE BAR DENGAN MINI TIMER */
    .floating-bar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(6, 10, 25, 0.97);
      backdrop-filter: blur(14px);
      border-top: 1px solid var(--navy-border);
      padding: 10px 16px;
      z-index: 99;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-shadow: 0 -8px 25px rgba(0, 0, 0, 0.6);
    }

    .floating-left {
      display: flex;
      flex-direction: column;
    }

    .floating-timer-tag {
      font-size: 10.5px;
      font-weight: 700;
      color: #ff859b;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .floating-info-price {
      font-size: 18px;
      font-weight: 800;
      color: var(--gold-400);
      line-height: 1.2;
    }

    .floating-btn {
      background: linear-gradient(135deg, var(--gold-400), var(--gold-500));
      color: #060a19;
      font-size: 14px;
      font-weight: 800;
      padding: 11px 20px;
      border-radius: 30px;
      text-decoration: none;
      white-space: nowrap;
      box-shadow: 0 4px 16px rgba(212, 175, 55, 0.35);
    }

    @media (min-width: 769px) {
      .floating-bar {
        display: none;
      }
      body {
        padding-bottom: 40px;
      }
    }

    /* =========================================================
       SOCIAL PROOF / LIVE SALES NOTIFICATION TOAST
       ========================================================= */
    .social-proof-toast {
      position: fixed;
      bottom: 85px;
      left: 14px;
      right: 14px;
      max-width: 380px;
      margin: 0 auto;
      background: rgba(15, 25, 56, 0.98);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1.5px solid rgba(212, 175, 55, 0.5);
      border-radius: 14px;
      padding: 12px 14px;
      box-shadow: 0 12px 35px rgba(0, 0, 0, 0.65), 0 0 20px rgba(212, 175, 55, 0.18);
      z-index: 99999 !important;
      opacity: 0;
      visibility: hidden;
      transform: translateY(20px) scale(0.95);
      transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1), transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.35s;
      cursor: pointer;
      user-select: none;
    }

    .social-proof-toast.sp-visible {
      opacity: 1 !important;
      visibility: visible !important;
      transform: translateY(0) scale(1) !important;
    }

    .social-proof-toast:hover {
      border-color: rgba(212, 175, 55, 0.8);
      box-shadow: 0 14px 40px rgba(0, 0, 0, 0.75), 0 0 26px rgba(212, 175, 55, 0.3);
    }

    .sp-close-btn {
      position: absolute;
      top: 6px;
      right: 8px;
      background: transparent;
      border: none;
      color: var(--ivory-dim);
      font-size: 13px;
      line-height: 1;
      padding: 4px;
      cursor: pointer;
      opacity: 0.65;
      transition: opacity 0.2s, color 0.2s;
    }

    .sp-close-btn:hover {
      opacity: 1;
      color: var(--ivory);
    }

    .sp-content-wrapper {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding-right: 12px;
    }

    .sp-avatar-box {
      position: relative;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, rgba(212, 175, 55, 0.25), rgba(15, 25, 56, 0.85));
      border: 1px solid rgba(212, 175, 55, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 20px;
    }

    .sp-pulse-ring {
      position: absolute;
      inset: -3px;
      border-radius: 50%;
      border: 1.5px solid rgba(16, 185, 129, 0.65);
      animation: spPulse 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    @keyframes spPulse {
      0% { transform: scale(0.95); opacity: 0.9; }
      50% { transform: scale(1.18); opacity: 0; }
      100% { transform: scale(0.95); opacity: 0; }
    }

    .sp-text-group {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .sp-header {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12.5px;
      line-height: 1.3;
    }

    .sp-buyer-name {
      font-weight: 700;
      color: var(--ivory);
    }

    .sp-bullet {
      color: var(--ivory-dim);
      font-size: 10px;
    }

    .sp-buyer-city {
      color: var(--gold-400);
      font-weight: 600;
      font-size: 11.5px;
    }

    .sp-message {
      font-size: 11.5px;
      color: var(--ivory-muted);
      margin-top: 2px;
      line-height: 1.35;
    }

    .sp-product-highlight {
      color: var(--gold-light);
      font-weight: 700;
    }

    .sp-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 4px;
      font-size: 10px;
    }

    .sp-time {
      color: var(--ivory-dim);
    }

    .sp-verified {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      color: #10b981;
      font-weight: 600;
    }

    .sp-check-icon {
      width: 11px;
      height: 11px;
      flex-shrink: 0;
    }

    @media (min-width: 769px) {
      .social-proof-toast {
        bottom: 24px;
        left: 24px;
        right: auto;
        margin: 0;
        max-width: 390px;
        z-index: 99999 !important;
      }
    }
  </style>
</head>
<body>

  <!-- C1. TOP BAR URGENSI -->
  <div class="top-bar">
    <span class="pulsing-dot"></span>
    <span>Promo Batch Terbatas · Rp 97.000 Berakhir Dalam:</span>
    <span class="top-timer-badge">⏳ <span id="timer-top">14:59</span></span>
  </div>

  <div class="container">

    <!-- C2. HERO SECTION -->
    <header>
      <div class="badge-coach">
        🛡️ Inovasi Pemulihan Batin 24 Jam · Coach Aldi Wonk Aksan (Clinical Hypnotherapist)
      </div>
      
      <h1>
        Terbangun Jam 2 Pagi Karena Sakit Hati & Dada Sesak?
        <span>Jangan Ditahan Sendirian. Kini Ada Teman Siaga 24 Jam di WhatsApp yang Siap Mendengarkan Tanpa Menghakimi.</span>
      </h1>
      
      <p class="lead-text">
        Bukan kata klise <em>"harus sabar"</em>. Ini protokol hipnoterapi klinis Coach Aldi + asisten AI privat yang siap meredakan overthinking, menenangkan detak jantung, dan memulihkan batin Bunda detik ini juga.
      </p>

      <div class="hero-pills">
        <div class="hero-pill">⚡ Respons < 3 Detik Dini Hari</div>
        <div class="hero-pill">🔒 Mutasi Rekening Netral & Rahasia</div>
        <div class="hero-pill">💬 Langsung di WhatsApp Bunda</div>
      </div>

      <div class="hero-action-group">
        <a href="#paket" class="btn-hero-cta">
          Ambil Pendampingan 7 Hari — Rp 97.000 →
        </a>

        <a href="#wa-simulator" class="btn-hero-peek">
          <span>💬</span> Coba Simulasi Terapi Chat Bergerak di Bawah ↓
        </a>
      </div>

      <div class="hero-sub-cta">
        ⚡ Sekali bayar · Akses otomatis masuk ke WhatsApp Bunda dalam 60 detik
      </div>

      <div class="hero-curiosity-card">
        <span style="font-size: 22px; flex-shrink: 0;">💡</span>
        <div>
          <strong>Kenapa 9 dari 10 Bunda merasa dadanya longgar hanya dalam 3 menit?</strong>
          Di bawah ini ada simulasi nyata bagaimana Asisten AI menuntun napas dan menenangkan rasa cemas jam 02.00 dini hari.
        </div>
      </div>
    </header>

    <!-- C3. VALIDASI (EMPATI BUNDA) -->
    <div class="validation-box">
      <div class="validation-badge">
        <span>💔</span> Bunda Tidak Sendirian
      </div>
      <h2 class="validation-title">
        Beban Paling Berat Setelah Pengkhianatan Bukan Hanya Rasanya, Tapi Rasa Sendirian Menanggungnya.
      </h2>
      
      <div class="pain-cards">
        <div class="pain-card">
          <div class="pain-card-title">🌙 Overthinking Tengah Malam</div>
          <p class="pain-card-text">
            Saat seluruh rumah sudah tertidur pulas, pikiran Bunda justru memutar ulang kata demi kata dan bayangan buruk, membuat dada sesak dan air mata menetes tanpa henti di bantal.
          </p>
        </div>
        <div class="pain-card">
          <div class="pain-card-title">📳 Trauma Dering Notifikasi</div>
          <p class="pain-card-text">
            Setiap kali HP berbunyi atau bergetar, jantung Bunda berdegup kencang karena rasa cemas dan kecurigaan yang tak tertahankan.
          </p>
        </div>
        <div class="pain-card">
          <div class="pain-card-title">🤐 Takut Curhat ke Siapa Pun</div>
          <p class="pain-card-text">
            Mau cerita ke orang tua takut membuat mereka terbebani. Mau curhat ke teman takut aib rumah tangga bocor dan dihakimi. Akhirnya ditahan sendiri sampai asam lambung kambuh.
          </p>
        </div>
        <div class="pain-card">
          <div class="pain-card-title">🥀 Merasa Kehilangan Diri Sendiri</div>
          <p class="pain-card-text">
            Terus bertanya <em>“Kurang apa aku? Kenapa dia tega?”</em> hingga lupa kapan terakhir kali bisa bernapas lega dan tidur dengan nyenyak.
          </p>
        </div>
      </div>

      <div class="validation-footer">
        "Tarik napas panjang, Bunda... Reaksi ini sangat manusiawi saat rasa percaya dihancurkan. Bunda tidak gila, Bunda tidak berlebihan. Bunda hanya sedang mengalami syok emosional yang butuh wadah aman untuk dikeluarkan."
      </div>
    </div>

    <!-- C4. THE BREAKTHROUGH: NOVELTY & SOLUSI BARU -->
    <div class="breakthrough-box">
      <div class="breakthrough-kicker">Mengapa Ini Terobosan Baru</div>
      <h2 class="breakthrough-title">Mengapa Video Saja Tidak Cukup, dan Sesi Terapi Biasa Sering Terlambat?</h2>
      
      <div class="contrast-grid">
        <div class="contrast-item old-way">
          <div class="contrast-label">❌ Cara Lama yang Sering Bikin Lelah:</div>
          Sesi konseling tatap muka biayanya <strong>Rp 500.000 – Rp 1.500.000 per sesi</strong>, harus booking hari sebelumnya, dan <strong>mereka tidur di jam 2 dini hari</strong> saat luka batin Bunda kambuh. Menonton video di internet sering membuat makin bingung tanpa ada yang menemani.
        </div>
        <div class="contrast-item new-way">
          <div class="contrast-label">✨ Solusi Baru: Ruang Terapi Mandiri di Saku Bunda</div>
          Protokol hipnoterapi terstruktur dari Coach Aldi Wonk Aksan yang dipandu secara interaktif oleh <strong>Asisten AI Siaga 24 Jam langsung di WhatsApp pribadi Bunda</strong>.
        </div>
      </div>

      <div class="usp-list">
        <div class="usp-item">
          <div class="usp-icon">🌙</div>
          <div class="usp-text">
            <strong>Siaga 24/7 Tanpa Batas Jam Kerja</strong>
            <p>Jam 01.30 malam saat dada sesak, ketik keluhan dan langsung dapat panduan menenangkan diri detik itu juga.</p>
          </div>
        </div>
        <div class="usp-item">
          <div class="usp-icon">🕊️</div>
          <div class="usp-text">
            <strong>100% Zero Judgment (Bebas Penghakiman)</strong>
            <p>Bebas meluapkan tangis, marah, atau mengulang cerita yang sama tanpa takut dinasihati klise <em>"sabar ya"</em> atau dipojokkan.</p>
          </div>
        </div>
        <div class="usp-item">
          <div class="usp-icon">🔍</div>
          <div class="usp-text">
            <strong>Penggalian Akar Luka Terpandu</strong>
            <p>Diprogram khusus dengan metodologi Clinical Hypnotherapy & NLP untuk menuntun Bunda melepaskan muatan emosi secara lembut lapis demi lapis.</p>
          </div>
        </div>
        <div class="usp-item">
          <div class="usp-icon">🔒</div>
          <div class="usp-text">
            <strong>Kerahasiaan Mutlak di WhatsApp</strong>
            <p>Tidak perlu instal aplikasi baru yang mencurigakan di HP. Berjalan di WhatsApp yang sudah biasa Bunda pakai.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- C5. INTERACTIVE LIVE WHATSAPP SIMULATOR & TERAPI JAM 02.00 -->
    <div class="wa-interactive-wrapper">
      <div class="sim-header-box">
        <div class="sim-badge">✨ Simulasi Bergerak Langsung</div>
        <h2 class="sim-headline">Rasakan Sendiri: Respon Empatik & Terapi Bawah Sadar di Jam 02:00 WIB</h2>
        <p class="sim-subheadline">
          Pilih salah satu kondisi di bawah untuk melihat bagaimana Asisten AI mendampingi Bunda secara interaktif:
        </p>
      </div>

      <!-- SITUATION SELECTOR CHIPS -->
      <div class="sim-selector">
        <button type="button" class="sim-chip active" id="chip-1" onclick="switchScenario(1)">
          <span>🌙</span> 02.14 WIB: Dada Sesak & Gemetar
        </button>
        <button type="button" class="sim-chip" id="chip-2" onclick="switchScenario(2)">
          <span>💔</span> 01.40 WIB: Curhat Sakit Hati
        </button>
        <button type="button" class="sim-chip" id="chip-3" onclick="switchScenario(3)">
          <span>😴</span> 03.10 WIB: Mengatasi Insomnia
        </button>
      </div>

      <!-- SMARTPHONE SIMULATOR CONTAINER -->
      <div class="wa-container" id="wa-simulator">
        <!-- PHONE TOP BAR -->
        <div class="wa-top-bar-phone">
          <span id="sim-clock-top">02:14</span>
          <span>4G · 82% 🔋</span>
        </div>

        <!-- WA HEADER -->
        <div class="wa-header">
          <div class="wa-header-left">
            <div class="wa-avatar">
              CA
              <span class="wa-avatar-badge"></span>
            </div>
            <div>
              <div class="wa-status-name">
                <span>Teman Siaga Coach Aldi</span>
                <span class="wa-verified-icon">✓</span>
              </div>
              <div class="wa-status-sub" id="wa-status-sub">
                <span class="wa-dot"></span> Online 24 Jam · WhatsApp Resmi
              </div>
            </div>
          </div>

          <div class="wa-header-actions">
            <button type="button" class="btn-replay-sim" onclick="replayCurrentScenario()">
              🔄 Putar Ulang
            </button>
          </div>
        </div>

        <!-- WA BODY CHAT STREAM -->
        <div class="wa-body" id="wa-chat-body">
          <div class="wa-time-badge" id="wa-sim-time-badge">Dini Hari · 02.14 WIB</div>

          <!-- BUBBLE 1: BUNDA -->
          <div class="wa-bubble bunda" id="bubble-bunda">
            <span class="wa-sender">Bunda</span>
            <span id="text-bunda">
              Aku gak kuat lagi... Tadi sore gak sengaja lihat chat dia yang mencurigakan. Sekarang badanku gemetar, dadaku sesak banget, kepalaku mau pecah...
            </span>
            <span class="wa-meta-time" id="time-bunda">02.14</span>
          </div>

          <!-- TYPING INDICATOR -->
          <div class="typing-bubble" id="typing-bubble">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>

          <!-- BUBBLE 2: ASISTEN AI (DENGAN TERAPI NAPAS / AUDIO EMBED) -->
          <div class="wa-bubble ai" id="bubble-ai">
            <span class="wa-sender">Teman Siaga</span>
            <div id="text-ai-intro">
              Bunda, letakkan dulu HP-nya sebentar di kasur. Tarik napas pelan bersama saya... Bunda aman sekarang. Gemetar itu adalah respon alami tubuh membuang kelebihan hormon stres.
              <br><br>
              Malam ini kita tidak perlu mencari bukti baru lagi, dan tidak perlu mengambil keputusan apa pun jam 2 dini hari ini. Tugas Bunda malam ini hanya satu: menjaga tubuh Bunda agar bisa istirahat.
            </div>

            <!-- EMBEDDED MINI THERAPY WIDGET -->
            <div id="therapy-embed-container">
              <!-- Default: Breathing Guide -->
              <div class="therapy-embed-card" id="card-breathing">
                <div class="therapy-embed-title">
                  <span>🌬️</span> Latihan Napas 4-2-6 (Pelepas Adrenalin)
                </div>
                <div class="breathing-box">
                  <div class="breathing-visual-container">
                    <div class="breathing-glow-circle" id="breath-glow-circle"></div>
                    <div class="breathing-text-center">
                      <span class="breath-phase-label" id="breath-label">TARIK NAPAS</span>
                      <span class="breath-sec-counter" id="breath-sec">4 detik</span>
                    </div>
                  </div>
                  <div class="breathing-instruction">
                    Ikuti irama lingkaran: Rasakan dada Bunda mengembang dengan tenang, lalu hembuskan perlahan lewat bibir...
                  </div>
                </div>
              </div>

              <!-- Audio Player Simulation dengan Audio Asli Hipnoterapi Klinis -->
              <audio id="real-audio-player" preload="metadata" src="/uploads/audio/audio-1792295128633-athin_hypnotherapy_-_sering_overthinking.mp3"></audio>
              <div class="wa-voice-player" id="wa-voice-player">
                <button type="button" class="wa-play-btn" id="wa-play-btn" onclick="toggleAudioPreview()" aria-label="Putar Audio Relaksasi">
                  ▶
                </button>
                <div class="wa-waveform-container" onclick="handleScrubAudio(event)">
                  <div class="wa-waveform-bars" id="waveform-bars">
                    <div class="waveform-bar" style="height: 8px;"></div>
                    <div class="waveform-bar" style="height: 14px;"></div>
                    <div class="waveform-bar" style="height: 10px;"></div>
                    <div class="waveform-bar" style="height: 18px;"></div>
                    <div class="waveform-bar" style="height: 12px;"></div>
                    <div class="waveform-bar" style="height: 16px;"></div>
                    <div class="waveform-bar" style="height: 14px;"></div>
                    <div class="waveform-bar" style="height: 9px;"></div>
                    <div class="waveform-bar" style="height: 15px;"></div>
                    <div class="waveform-bar" style="height: 11px;"></div>
                    <div class="waveform-bar" style="height: 17px;"></div>
                    <div class="waveform-bar" style="height: 13px;"></div>
                    <div class="waveform-bar" style="height: 7px;"></div>
                    <div class="waveform-bar" style="height: 14px;"></div>
                    <div class="waveform-bar" style="height: 10px;"></div>
                    <div class="waveform-bar" style="height: 16px;"></div>
                    <div class="waveform-bar" style="height: 8px;"></div>
                    <div class="waveform-bar" style="height: 12px;"></div>
                  </div>
                  <div class="wa-audio-progress-bar">
                    <div class="wa-audio-progress-fill" id="audio-progress-fill"></div>
                  </div>
                  <div class="wa-audio-meta">
                    <span id="audio-title">🎧 Audio: Melepaskan Overthinking & Cemas</span>
                    <span id="audio-time">00:00 / 09:45</span>
                  </div>
                </div>
              </div>

              <div class="audio-caption-note">
                <span>🧘‍♀️</span>
                <span><strong>Audio Relaksasi Nyata:</strong> Ketuk tombol play di atas untuk mendengarkan suara tenang Coach Aldi yang merilekskan saraf & menurunkan detak jantung.</span>
              </div>
            </div>

            <div id="text-ai-outro" style="margin-top: 8px;">
              Apakah detak jantung Bunda sudah terasa lebih tenang sekarang?
            </div>
            <span class="wa-meta-time" id="time-ai">02.15</span>
          </div>

          <!-- BUBBLE 3: BUNDA RELIEF -->
          <div class="wa-bubble bunda" id="bubble-bunda-relief">
            <span class="wa-sender">Bunda</span>
            <span id="text-bunda-relief">
              Alhamdulillah... setelah ikuti ritme napas tadi dadaku mulai longgar dan gemetarnya reda. Makasih ya, aku gak tahu harus cerita ke siapa lagi jam 2 pagi ini... 😭❤️
            </span>
            <span class="wa-meta-time" id="time-bunda-relief">02.16</span>
          </div>
        </div>

        <!-- MOCKUP BOTTOM BAR -->
        <div class="wa-bottom-bar">
          <div class="wa-input-fake">
            <span>Ketik pesan untuk Teman Siaga...</span>
            <span>📎 📷</span>
          </div>
          <div class="wa-mic-btn">🎙️</div>
        </div>
      </div>

      <!-- SIMULATOR CALLOUT BANNER -->
      <div class="sim-cta-callout">
        <div class="sim-cta-text">
          💬 <strong>Inilah bedanya Ruang Terapi Mandiri.</strong> Di saat orang lain tertidur pulas dan sesi terapi tutup, Asisten AI selalu siaga di WhatsApp Bunda.
        </div>
        <a href="#paket" class="sim-cta-btn">Ambil Akses 24 Jam (Rp 97rb) →</a>
      </div>
    </div>

    <!-- C6. PANDUAN 30 MENIT & CARA KERJA -->
    <div class="timeline-box">
      <div class="timeline-header">
        <span>🎧</span> Panduan Audio & Video 30 Menit Bersama Coach Aldi
      </div>
      <div class="timeline-steps">
        <div class="timeline-step">
          <span class="timeline-time">Menit 01–10</span>
          <div class="timeline-text">
            <strong>Menenangkan Tubuh & Napas:</strong> Mengendurkan ketegangan saraf otot dan menurunkan lonjakan detak jantung saat cemas melanda.
          </div>
        </div>
        <div class="timeline-step">
          <span class="timeline-time">Menit 11–20</span>
          <div class="timeline-text">
            <strong>Mengenali & Melepaskan Muatan Luka:</strong> Memutus siklus ingatan berulang tanpa harus menyiksa diri kembali ke momen trauma.
          </div>
        </div>
        <div class="timeline-step">
          <span class="timeline-time">Menit 21–30</span>
          <div class="timeline-text">
            <strong>Memulihkan Harga Diri & Rasa Berharga:</strong> Mengembalikan rasa percaya diri yang sempat hancur dan bersiap tidur dengan pikiran yang jauh lebih hening.
          </div>
        </div>
      </div>
    </div>

    <!-- C7. BUKTI SOSIAL (TESTIMONI BUNDA) -->
    <div class="testimonial-section">
      <h3 class="section-headline">Kisah Nyata Bunda yang Telah Mengambil Langkah</h3>
      <p class="section-subheadline">Privasi dijaga sepenuhnya · Nama disamarkan untuk kenyamanan klien</p>

      <div class="testimonial-cards">
        <div class="testimonial-card">
          <div class="testimonial-user">
            <span class="user-info">Bunda N. (32 th) — Jakarta</span>
            <span class="user-badge">✓ Terverifikasi Klien</span>
          </div>
          <p class="testimonial-quote">
            "Awalnya sempat skeptis karena mikir 'ah masa cerita sama AI'. Tapi waktu jam 1 pagi asam lambung kumat gara-gara teringat chat suami, asisten ini nuntun latihan napas dan ngajak ngobrol pelan-pelan tanpa menghakimi. Rasanya kayak punya sahabat siaga yang siap 24 jam di WhatsApp. Worth it banget untuk harga 97 ribu."
          </p>
        </div>

        <div class="testimonial-card">
          <div class="testimonial-user">
            <span class="user-info">Bunda F. (38 th) — Bandung</span>
            <span class="user-badge">✓ Terverifikasi Klien</span>
          </div>
          <p class="testimonial-quote">
            "Yang paling saya syukuri adalah privasinya. Saya tidak mau keluarga besar tahu masalah ini sebelum diri saya stabil. Audio malam Coach Aldi bikin saya yang sudah 2 minggu insomnia akhirnya bisa tidur lelap tanpa mimpi buruk."
          </p>
        </div>

        <div class="testimonial-card">
          <div class="testimonial-user">
            <span class="user-info">Bunda D. (29 th) — Surabaya</span>
            <span class="user-badge">✓ Terverifikasi Klien</span>
          </div>
          <p class="testimonial-quote">
            "Buku saku cara menghadapi pasangan ngena banget. Saya jadi tidak gampang terpancing emosi meledak-ledak di depan anak-anak. Pikiran jadi jauh lebih tenang dan berdaya dalam mengambil keputusan."
          </p>
        </div>
      </div>
    </div>

    <!-- C8. CHECKOUT CARD & IRRESISTIBLE VALUE STACK DENGAN TIMER URGENSI -->
    <div class="checkout-card" id="paket">
      <div class="card-kicker">Mulai Ketenangan Batin Bunda</div>
      <h2 class="card-title">Paket Lengkap Ruang Terapi Mandiri 7 Hari</h2>
      <p class="card-subtitle">
        Semua yang Bunda butuhkan untuk melewati masa krisis pengkhianatan dengan aman, tenang, dan terjaga.
      </p>

      <!-- KOTAK TIMER & SEATS COUNTDOWN URGENSI -->
      <div class="urgency-timer-card">
        <div class="urgency-timer-header">
          <span class="pulsing-dot"></span>
          <span>Sisa Waktu Amankan Harga Promo Rp 97.000:</span>
        </div>

        <div class="countdown-clock">
          <div class="clock-unit">
            <span class="clock-num" id="timer-hours">00</span>
            <span class="clock-tag">JAM</span>
          </div>
          <span class="clock-sep">:</span>
          <div class="clock-unit">
            <span class="clock-num" id="timer-minutes">14</span>
            <span class="clock-tag">MENIT</span>
          </div>
          <span class="clock-sep">:</span>
          <div class="clock-unit">
            <span class="clock-num" id="timer-seconds">59</span>
            <span class="clock-tag">DETIK</span>
          </div>
        </div>

        <div class="urgency-seats-left">
          <div class="seats-progress-bar">
            <div class="seats-progress-fill" style="width: 86%;"></div>
          </div>
          <div class="seats-text">
            ⚡ Kuota Server Terisi: <strong>26 dari 30 Slot</strong> · Sisa <strong>4 Slot Terakhir</strong> untuk Batch Ini
          </div>
        </div>
      </div>

      <div class="stack-container">
        <div class="stack-header-text">
          <span>🎁</span> Apa Saja yang Bunda Dapatkan Langsung:
        </div>

        <div class="stack-list">
          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Akses 7 Hari Teman Siaga AI 24 Jam di WhatsApp</strong> (Siap mendengarkan curhat & menemani jam berapa saja saat butuh sandaran)</span>
            </div>
            <span class="stack-item-val">Rp 350.000</span>
          </div>

          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Fitur Interaktif AI: Sesi Penelusur Akar Luka Batin</strong> (Menemukan sumber trauma tersembunyi yang memicu overthinking & sesak di dada)</span>
            </div>
            <span class="stack-item-val">Rp 199.000</span>
          </div>

          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Video Panduan 30 Menit: "Tombol Stop" Pikiran Liar & Overthinking</strong> (Jurus cepat hentikan asumsi buruk di kepala)</span>
            </div>
            <span class="stack-item-val">Rp 250.000</span>
          </div>

          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Audio Terapi Pengantar Tidur: Lepas Beban & Sesak di Dada</strong> (Tinggal dengar sebelum tidur, bantu tidur pulas & tenang)</span>
            </div>
            <span class="stack-item-val">Rp 199.000</span>
          </div>

          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Buku Saku: Cara Merespon Pasangan dengan Tenang, Anggun & Berwibawa</strong> (Contoh respon nyata tanpa terpancing emosi)</span>
            </div>
            <span class="stack-item-val">Rp 149.000</span>
          </div>

          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Panduan Doa Pengetuk Pintu Langit: 3 Doa Melembutkan Hati Suami Agar Terlepas dari Jeratan Pelakor</strong> (Ikhtiar batin sepertiga malam agar suami sadar & kembali)</span>
            </div>
            <span class="stack-item-val">Rp 149.000</span>
          </div>

          <div class="stack-item">
            <div class="stack-item-title">
              <span style="color:#5cf095; flex-shrink: 0;">✓</span>
              <span><strong>Bonus Khusus: Audio Pemulih Harga Diri & Rasa Berharga Bunda</strong> (Bebas dari rasa minder, bersalah, & takut kehilangan)</span>
            </div>
            <span class="stack-item-val">Rp 99.000</span>
          </div>
        </div>

        <div class="stack-divider"></div>

        <div class="total-value-row">
          <span>Total Nilai Keseluruhan:</span>
          <span style="font-size: 14px; text-decoration: line-through; color: #ff859b;">Rp 1.395.000</span>
        </div>

        <div class="deal-price-spotlight">
          <div class="price-kicker">Investasi Ketenangan Jiwa Bunda Hari Ini:</div>
          <div class="price-cluster">
            <span class="price-rp">Rp</span>
            <span class="price-nominal">97.000</span>
          </div>
          <div class="price-rate-text">
            Hanya sekitar Rp 13.800 per hari · Sekali bayar, bukan langganan
          </div>
        </div>
      </div>

      <!-- TOMBOL CHECKOUT RESMI -->
      <a href="https://aldi-wonk-aksan.myr.id/pl/pendampingan-7-hari-konsultasi-luka-batin" id="btn-main-checkout" class="btn-submit" target="_blank" rel="noopener noreferrer" onclick="handleCheckoutClick(event)">
        Amankan Akses 7 Hari Sekarang (Rp 97.000) →
      </a>

      <div class="payment-trust-bar">
        <span>🔒 Pembayaran Resmi & Terverifikasi Otomatis via Mayar</span>
        <span>💳 Mendukung QRIS, GoPay, ShopeePay, OVO, BCA, Mandiri, BRI & Transfer Bank</span>
        <span style="color: var(--gold-light);">✨ Mutasi rekening netral & 100% terjaga kerahasiaannya</span>
      </div>

      <a href="https://aldi-wonk-aksan.myr.id/pl/program-pemulihan-mandiri-7-hari" target="_blank" rel="noopener noreferrer" class="fallback-plan-link">
        Hanya butuh materi video & audio mandiri tanpa asisten WhatsApp? Pilih Program Mandiri (Rp 56.000) »
      </a>
    </div>

    <!-- C9. GARANSI RESMI -->
    <div class="guarantee-box">
      <div class="guarantee-shield">🛡️</div>
      <div class="guarantee-content">
        <h4>Garansi Ketenangan Batin 7 Hari Penuh — Tanpa Debat</h4>
        <p>
          Coach Aldi ingin program ini benar-benar menjadi jalan ketenangan bagi Bunda, bukan beban tambahan. Masuklah ke Ruang Terapi Mandiri, dengarkan audionya, dan sapa asisten AI di WhatsApp selama 7 hari.
        </p>
        <p style="margin-top: 8px;">
          Jika dalam 7 hari Bunda merasa program ini tidak membantu meredakan sesak di dada Bunda sedikit pun, cukup kirim 1 pesan ke WhatsApp Admin kami di <a href="https://wa.me/6283844481172?text=Halo%20Admin,%20saya%20ingin%20mengajukan%20refund%20Ruang%20Terapi%20Mandiri" target="_blank" rel="noopener noreferrer">0838-4448-1172</a>. Uang Rp 97.000 Bunda kami kembalikan 100% utuh tanpa pertanyaan berbelit-belit.
        </p>
      </div>
    </div>

    <!-- C10. FAQ -->
    <div class="faq-section">
      <h3 class="section-headline">Pertanyaan yang Sering Diajukan</h3>
      <p class="section-subheadline">Semua yang perlu Bunda ketahui sebelum memulai</p>

      <div class="faq-item">
        <div class="faq-q">Apakah asisten di WhatsApp ini benar-benar aktif jam 2 dini hari?</div>
        <div class="faq-a">Ya, 100% aktif 24 jam nonstop setiap hari. Sistem AI telah diprogram khusus dengan panduan hipnoterapi klinis Coach Aldi untuk mendampingi Bunda kapan pun serangan panik atau overthinking muncul.</div>
      </div>

      <div class="faq-item">
        <div class="faq-q">Apakah rahasia curhatan saya aman dan tidak bocor?</div>
        <div class="faq-a">Sangat aman. Percakapan terjadi di WhatsApp terenkripsi dan hanya diproses sistem untuk merespons cerita Bunda. Data Bunda tidak pernah dipublikasikan, tidak dijual, dan tidak dipakai untuk iklan.</div>
      </div>

      <div class="faq-item">
        <div class="faq-q">Apa yang tertulis di mutasi rekening bank saya?</div>
        <div class="faq-a">Yang tertulis di mutasi hanya nama penyedia gerbang pembayaran resmi "Mayar" atau kode transaksi digital netral, tanpa menyebutkan kata "luka batin" atau "rumah tangga". Jadi tidak akan menimbulkan kecurigaan siapa pun.</div>
      </div>

      <div class="faq-item">
        <div class="faq-q">Apakah asisten AI ini kaku seperti robot customer service?</div>
        <div class="faq-a">Tidak. Asisten ini dirancang khusus dengan gaya bahasa yang penuh empati, lembut, dan menghargai perasaan Bunda, layaknya sahabat yang sabar mendengarkan tanpa menghakimi.</div>
      </div>

      <div class="faq-item">
        <div class="faq-q">Bagaimana jika saya gaptek atau malas membaca tulisan panjang?</div>
        <div class="faq-a">Bunda tidak perlu membaca teks materi panjang. Cukup pasang headset dan dengarkan panduan audio bersuara tenang dari Coach Aldi, serta mengobrol santai lewat WhatsApp seperti biasa.</div>
      </div>

      <div class="faq-item">
        <div class="faq-q">Kapan saya bisa mulai setelah pembayaran?</div>
        <div class="faq-a">Detik ini juga setelah pembayaran terverifikasi otomatis, tautan akses WhatsApp dan seluruh audio/video panduan langsung dikirimkan ke nomor WhatsApp yang Bunda daftarkan.</div>
      </div>
    </div>

    <!-- C11. DISCLAIMER MEDIS WAJIB -->
    <div class="disclaimer-card">
      <div class="disclaimer-badge">PENTING · ETIKA KLINIS</div>
      <p class="disclaimer-text">
        Ruang Terapi Mandiri adalah sarana edukasi dan pendampingan mandiri, bukan pengganti penanganan psikiatris medis, terapi klinis tatap muka, atau tindakan darurat. Hasil tiap individu bervariasi sesuai kesiapan batin.
      </p>
      <p class="disclaimer-emergency">
        Bila Bunda memiliki pikiran menyakiti diri sendiri atau dalam situasi rumah yang membahayakan fisik, segera hubungi layanan darurat kesehatan jiwa di <a href="tel:119">119 ext 8</a> atau hubungi keluarga terdekat.
      </p>
    </div>

    <!-- C12. FOOTER -->
    <footer>
      <p><strong>Coach Aldi Wonk Aksan</strong>, Certified Clinical Hypnotherapist · Teman Move On</p>
      <p style="margin-top: 6px; font-size: 11.5px; opacity: 0.65;">© 2026 Ruang Terapi Mandiri. Seluruh hak cipta dilindungi undang-undang.</p>
    </footer>

  </div>

  <!-- SOCIAL PROOF / RECENT PURCHASE TOAST NOTIFICATION -->
  <div id="social-proof-toast" class="social-proof-toast" aria-live="polite" role="status">
    <button type="button" class="sp-close-btn" id="sp-close-btn" aria-label="Tutup notifikasi">✕</button>
    <div class="sp-content-wrapper" id="sp-toast-body">
      <div class="sp-avatar-box">
        <span class="sp-avatar-icon" id="sp-avatar-icon">🛡️</span>
        <span class="sp-pulse-ring"></span>
      </div>
      <div class="sp-text-group">
        <div class="sp-header">
          <strong id="sp-buyer-name" class="sp-buyer-name">Bunda Dian</strong>
          <span class="sp-bullet">·</span>
          <span id="sp-buyer-city" class="sp-buyer-city">Surabaya</span>
        </div>
        <div class="sp-message">
          Baru saja mengambil <span id="sp-product-name" class="sp-product-highlight">Ruang Terapi Mandiri 7 Hari</span>
        </div>
        <div class="sp-footer">
          <span class="sp-time" id="sp-time-ago">3 menit lalu</span>
          <span class="sp-verified">
            <svg class="sp-check-icon" viewBox="0 0 16 16" fill="currentColor">
              <path fill-rule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z" clip-rule="evenodd" />
            </svg>
            Terverifikasi Sistem
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- FLOATING MOBILE BAR DENGAN MINI TIMER -->
  <div class="floating-bar">
    <div class="floating-left">
      <div class="floating-timer-tag">
        <span class="pulsing-dot" style="width: 6px; height: 6px;"></span>
        <span>Sisa <span id="timer-float">14:59</span></span>
      </div>
      <div class="floating-info-price">Rp 97.000</div>
    </div>
    <a href="#paket" id="btn-float-checkout" class="floating-btn">Ambil Paket 7 Hari →</a>
  </div>

  <script>
    function handleCheckoutClick(e) {
      trackCheckout('paket_7_hari', 97000);
      var btn = document.getElementById('btn-main-checkout');
      if (btn) {
        btn.href = forwardParams(btn.href);
      }
    }

    // Pastikan link checkout membawa query string (fbclid, utm_source, dsb)
    document.addEventListener('DOMContentLoaded', function() {
      var btn = document.getElementById('btn-main-checkout');
      if (btn) {
        btn.href = forwardParams(btn.href);
      }

      // Inisialisasi Countdown Timer Urgensi
      initUrgencyTimer();

      // Inisialisasi Simulasi Bergerak WhatsApp
      initInteractiveSimulator();

      // Inisialisasi Social Proof / Notifikasi Pembelian
      initSocialProofNotification();
    });

    /* =========================================================
       COUNTDOWN TIMER SCRIPT
       ========================================================= */
    function initUrgencyTimer() {
      var DURATION_MINUTES = 15;
      var STORAGE_KEY = 'awa_timer_end_v2';
      var endTime = localStorage.getItem(STORAGE_KEY);
      var now = Date.now();

      if (!endTime || now > parseInt(endTime, 10)) {
        endTime = now + (DURATION_MINUTES * 60 * 1000);
        localStorage.setItem(STORAGE_KEY, endTime.toString());
      } else {
        endTime = parseInt(endTime, 10);
      }

      function updateClock() {
        var currentTime = Date.now();
        var diff = Math.max(0, Math.floor((endTime - currentTime) / 1000));

        if (diff <= 0) {
          endTime = Date.now() + (DURATION_MINUTES * 60 * 1000);
          localStorage.setItem(STORAGE_KEY, endTime.toString());
          diff = DURATION_MINUTES * 60;
        }

        var hours = Math.floor(diff / 3600);
        var minutes = Math.floor((diff % 3600) / 60);
        var seconds = diff % 60;

        var pad = function(n) { return n < 10 ? '0' + n : n; };
        var hStr = pad(hours);
        var mStr = pad(minutes);
        var sStr = pad(seconds);
        var fullStr = mStr + ':' + sStr;

        var elH = document.getElementById('timer-hours');
        var elM = document.getElementById('timer-minutes');
        var elS = document.getElementById('timer-seconds');
        var elTop = document.getElementById('timer-top');
        var elFloat = document.getElementById('timer-float');

        if (elH) elH.textContent = hStr;
        if (elM) elM.textContent = mStr;
        if (elS) elS.textContent = sStr;
        if (elTop) elTop.textContent = fullStr;
        if (elFloat) elFloat.textContent = fullStr;
      }

      updateClock();
      setInterval(updateClock, 1000);
    }

    /* =========================================================
       INTERACTIVE ANIMATED WHATSAPP SIMULATOR ENGINE
       ========================================================= */
    var scenariosData = {
      1: {
        timeBadge: "Dini Hari · 02.14 WIB",
        clockTop: "02:14",
        timeBunda: "02.14",
        timeAi: "02.15",
        timeRelief: "02.16",
        textBunda: "Aku gak kuat lagi... Tadi sore gak sengaja lihat chat dia yang mencurigakan. Sekarang badanku gemetar, dadaku sesak banget, kepalaku mau pecah...",
        textAiIntro: "Bunda, letakkan dulu HP-nya sebentar di kasur. Tarik napas pelan bersama saya... Bunda aman sekarang. Gemetar itu adalah respon alami tubuh membuang kelebihan hormon stres.<br><br>Malam ini kita tidak perlu mencari bukti baru lagi, dan tidak perlu mengambil keputusan apa pun jam 2 dini hari ini. Tugas Bunda malam ini hanya satu: menjaga tubuh Bunda agar bisa istirahat.",
        showBreathing: true,
        showAudio: true,
        audioTitle: "🎧 Audio Hipnoterapi: Runtuhkan Overthinking (Coach Aldi)",
        audioDuration: "00:00 / 09:45",
        audioSrc: "/uploads/audio/audio-1792295128633-athin_hypnotherapy_-_sering_overthinking.mp3",
        textAiOutro: "Apakah detak jantung Bunda sudah terasa lebih tenang sekarang?",
        textRelief: "Alhamdulillah... setelah dengar suara tenang Coach Aldi dan ikuti napas tadi, dadaku mulai longgar dan gemetarnya reda. Makasih ya, aku gak tahu harus cerita ke siapa lagi jam 2 pagi ini... 😭❤️"
      },
      2: {
        timeBadge: "Dini Hari · 01.40 WIB",
        clockTop: "01:40",
        timeBunda: "01.40",
        timeAi: "01.41",
        timeRelief: "01.43",
        textBunda: "Kenapa dia tega ya? Kurang apa aku? Selama ini aku selalu nurut, ngurus anak, berkorban semuanya... Sakit banget Ya Allah...",
        textAiIntro: "Bunda, menangislah jika air mata itu ingin keluar. Di sini tidak ada yang akan menyuruh Bunda 'harus sabar' atau menyalahkan Bunda. Rasa sakit Bunda valid 100%.<br><br>Tapi dengarkan saya: tindakan pengkhianatan pasangan adalah cerminan dari ketidakmampuannya menjaga komitmen, BUKAN bukti bahwa Bunda kurang berharga. Jangan biarkan tindakannya merusak harga diri Bunda malam ini.",
        showBreathing: false,
        showAudio: true,
        audioTitle: "🕊️ Audio Hipnoterapi: Memulihkan Kedaulatan & Ketenangan",
        audioDuration: "00:00 / 09:45",
        audioSrc: "/uploads/audio/audio-1792295128633-athin_hypnotherapy_-_sering_overthinking.mp3",
        textAiOutro: "Tarik napas panjang, Bunda. Bunda berharga, sangat berharga.",
        textRelief: "Kata-kata ini yang dari kemarin aku butuh dengar... Selama ini orang sekitar cuma bilang 'sabar ya'. Makasih udah ngertiin rasa sakitku tanpa menghakimi 🥺"
      },
      3: {
        timeBadge: "Dini Hari · 03.10 WIB",
        clockTop: "03:10",
        timeBunda: "03.10",
        timeAi: "03.11",
        timeRelief: "03.13",
        textBunda: "Sudah jam 3 pagi, besok harus kerja dan ngurus anak, tapi mata gak bisa merem sama sekali. Otakku terus muter bayangan buruk...",
        textAiIntro: "Pikiran Bunda sedang masuk mode 'waspada bahaya' (fight or flight). Otak Bunda ingin melindungi, tapi caranya justru membuat tubuh kelelahan.<br><br>Mari kita istirahatkan pikiran rasional. Pasang headset Bunda, pejamkan mata, dan dengarkan panduan suara tenang ini untuk mengendurkan saraf bawah sadar...",
        showBreathing: true,
        showAudio: true,
        audioTitle: "🌙 Audio Terapi: Mengendurkan Saraf Tidur (Deep Sleep)",
        audioDuration: "00:00 / 09:45",
        audioSrc: "/uploads/audio/audio-1792295128633-athin_hypnotherapy_-_sering_overthinking.mp3",
        textAiOutro: "Rebahkan tubuh seutuhnya. Izinkan diri Bunda beristirahat malam ini.",
        textRelief: "Aku pasang headset sekarang ya... Bismillah mau coba istirahat. Makasih banyak selalu ada jam segini..."
      }
    };

    var currentScenario = 1;
    var simTimeouts = [];
    var isAudioPlaying = false;
    var audioCtx = null;
    var oscillator = null;
    var gainNode = null;

    function clearSimTimeouts() {
      simTimeouts.forEach(function(t) { clearTimeout(t); });
      simTimeouts = [];
    }

    function switchScenario(scenId) {
      currentScenario = scenId;
      document.querySelectorAll('.sim-chip').forEach(function(c, i) {
        if (i + 1 === scenId) {
          c.classList.add('active');
        } else {
          c.classList.remove('active');
        }
      });
      runScenario(scenId);
    }

    function replayCurrentScenario() {
      runScenario(currentScenario);
    }

    function runScenario(scenId) {
      clearSimTimeouts();
      stopAudioPreview();

      var data = scenariosData[scenId] || scenariosData[1];

      // Update static badges
      var clockTop = document.getElementById('sim-clock-top');
      var timeBadge = document.getElementById('wa-sim-time-badge');
      var statusSub = document.getElementById('wa-status-sub');
      var bubbleBunda = document.getElementById('bubble-bunda');
      var typingBubble = document.getElementById('typing-bubble');
      var bubbleAi = document.getElementById('bubble-ai');
      var bubbleRelief = document.getElementById('bubble-bunda-relief');

      if (clockTop) clockTop.textContent = data.clockTop;
      if (timeBadge) timeBadge.textContent = data.timeBadge;

      // Populate text
      document.getElementById('text-bunda').innerHTML = data.textBunda;
      document.getElementById('time-bunda').textContent = data.timeBunda;
      document.getElementById('text-ai-intro').innerHTML = data.textAiIntro;
      document.getElementById('text-ai-outro').innerHTML = data.textAiOutro;
      document.getElementById('time-ai').textContent = data.timeAi;
      document.getElementById('text-bunda-relief').innerHTML = data.textRelief;
      document.getElementById('time-bunda-relief').textContent = data.timeRelief;

      // Toggle Breathing Card
      var cardBreathing = document.getElementById('card-breathing');
      if (cardBreathing) {
        cardBreathing.style.display = data.showBreathing ? 'block' : 'none';
      }

      // Audio Card
      var audioTitle = document.getElementById('audio-title');
      var audioTime = document.getElementById('audio-time');
      if (audioTitle) audioTitle.textContent = data.audioTitle;
      if (audioTime) audioTime.textContent = data.audioDuration;

      var audioEl = getRealAudio();
      if (audioEl && data.audioSrc && !audioEl.src.includes(data.audioSrc)) {
        audioEl.src = data.audioSrc;
        audioEl.currentTime = 0;
      }

      // Reset Visibility for Animation Sequence
      bubbleBunda.classList.remove('show');
      typingBubble.classList.remove('active');
      bubbleAi.classList.remove('show');
      bubbleRelief.classList.remove('show');
      statusSub.innerHTML = '<span class="wa-dot"></span> Online 24 Jam · WhatsApp Resmi';

      // 1. STEP 1: Bunda Chat appears (300ms)
      simTimeouts.push(setTimeout(function() {
        bubbleBunda.classList.add('show');
      }, 300));

      // 2. STEP 2: Asisten AI Sedang Mengetik (1100ms)
      simTimeouts.push(setTimeout(function() {
        statusSub.innerHTML = '<span style="color: #5cf095; font-weight: 700;">✍️ sedang mengetik...</span>';
        typingBubble.classList.add('active');
      }, 1100));

      // 3. STEP 3: Asisten AI Respon Lengkap Muncul (2800ms)
      simTimeouts.push(setTimeout(function() {
        typingBubble.classList.remove('active');
        statusSub.innerHTML = '<span class="wa-dot"></span> Online 24 Jam · WhatsApp Resmi';
        bubbleAi.classList.add('show');
      }, 2800));

      // 4. STEP 4: Bunda Balas Merasa Tenang (6500ms)
      simTimeouts.push(setTimeout(function() {
        bubbleRelief.classList.add('show');
      }, 6500));
    }

    // Auto-Run Simulator on First Load
    function initInteractiveSimulator() {
      runScenario(1);

      // Start Breathing Label Cycle
      startBreathingLabelCycle();
    }

    // Breathing Text Synced with 10s Animation
    function startBreathingLabelCycle() {
      var label = document.getElementById('breath-label');
      var sec = document.getElementById('breath-sec');
      if (!label || !sec) return;

      var step = 0;
      setInterval(function() {
        step = (step + 1) % 10;
        if (step >= 0 && step < 4) {
          label.textContent = "TARIK NAPAS...";
          label.style.color = "#ffffff";
          sec.textContent = (4 - step) + "s (Hidung)";
        } else if (step >= 4 && step < 6) {
          label.textContent = "TAHAN SEBENTAR";
          label.style.color = "#f7e8b8";
          sec.textContent = (6 - step) + "s (Rileks)";
        } else {
          label.textContent = "HEMBUSKAN...";
          label.style.color = "#5cf095";
          sec.textContent = (10 - step) + "s (Lewat Bibir)";
        }
      }, 1000);
    }

    // Real HTML5 Audio Player Controller (Hypnotherapy Calm & Relax Session)
    var realAudio = null;

    function getRealAudio() {
      if (!realAudio) {
        realAudio = document.getElementById('real-audio-player');
        if (realAudio) {
          realAudio.addEventListener('timeupdate', onAudioTimeUpdate);
          realAudio.addEventListener('ended', onAudioEnded);
          realAudio.addEventListener('pause', function() {
            updateAudioUI(false);
          });
          realAudio.addEventListener('play', function() {
            updateAudioUI(true);
          });
        }
      }
      return realAudio;
    }

    function toggleAudioPreview() {
      var audio = getRealAudio();
      if (!audio) return;

      if (audio.paused) {
        var p = audio.play();
        if (p !== undefined) {
          p.then(function() {
            updateAudioUI(true);
          }).catch(function(err) {
            console.warn("Autoplay error, fallback to nature stream:", err);
            audio.src = "https://actions.google.com/sounds/v1/nature/stream_water.ogg";
            audio.play().catch(function() {});
            updateAudioUI(true);
          });
        }
      } else {
        audio.pause();
        updateAudioUI(false);
      }
    }

    function updateAudioUI(isPlaying) {
      isAudioPlaying = isPlaying;
      var btn = document.getElementById('wa-play-btn');
      var bars = document.querySelectorAll('.waveform-bar');
      if (btn) btn.textContent = isPlaying ? '⏸' : '▶';
      bars.forEach(function(b) {
        if (isPlaying) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    }

    function onAudioTimeUpdate() {
      var audio = getRealAudio();
      if (!audio) return;

      var cur = audio.currentTime || 0;
      var dur = audio.duration || 585; // ~09:45
      var pct = Math.min(100, Math.max(0, (cur / dur) * 100));

      var fill = document.getElementById('audio-progress-fill');
      if (fill) fill.style.width = pct + '%';

      var pad = function(n) { return (n < 10 ? '0' : '') + Math.floor(n); };
      var curM = pad(cur / 60);
      var curS = pad(cur % 60);
      var durM = pad(dur / 60);
      var durS = pad(dur % 60);

      var timeEl = document.getElementById('audio-time');
      if (timeEl) {
        timeEl.textContent = curM + ':' + curS + ' / ' + durM + ':' + durS;
      }
    }

    function onAudioEnded() {
      updateAudioUI(false);
      var fill = document.getElementById('audio-progress-fill');
      if (fill) fill.style.width = '0%';
    }

    function stopAudioPreview() {
      var audio = getRealAudio();
      if (audio && !audio.paused) {
        audio.pause();
        audio.currentTime = 0;
      }
      updateAudioUI(false);
      var fill = document.getElementById('audio-progress-fill');
      if (fill) fill.style.width = '0%';
    }

    function handleScrubAudio(e) {
      var audio = getRealAudio();
      if (!audio || !audio.duration) return;
      var rect = e.currentTarget.getBoundingClientRect();
      var clickX = e.clientX - rect.left;
      var pct = Math.min(1, Math.max(0, clickX / rect.width));
      audio.currentTime = pct * audio.duration;
      if (audio.paused) {
        audio.play().catch(function() {});
        updateAudioUI(true);
      }
    }

    /* =========================================================
       SOCIAL PROOF / LIVE SALES NOTIFICATION ENGINE
       ========================================================= */
    function initSocialProofNotification() {
      var toast = document.getElementById('social-proof-toast');
      var closeBtn = document.getElementById('sp-close-btn');
      var toastBody = document.getElementById('sp-toast-body');
      var elName = document.getElementById('sp-buyer-name');
      var elCity = document.getElementById('sp-buyer-city');
      var elProduct = document.getElementById('sp-product-name');
      var elTime = document.getElementById('sp-time-ago');
      var elIcon = document.getElementById('sp-avatar-icon');

      if (!toast || !elName || !elCity || !elProduct || !elTime) return;

      var notifications = [
        { name: "Bunda Dian", city: "Surabaya", product: "Ruang Terapi Mandiri 7 Hari", time: "2 menit lalu", icon: "🛡️" },
        { name: "Ibu Rahma", city: "Jakarta Selatan", product: "Sesi Pendampingan 24 Jam WhatsApp", time: "4 menit lalu", icon: "✨" },
        { name: "Bunda Shinta", city: "Bandung", product: "Ruang Terapi Mandiri 7 Hari", time: "6 menit lalu", icon: "🌸" },
        { name: "Ibu Dewi Lestari", city: "Tangerang Selatan", product: "Ruang Terapi Mandiri + Asisten AI", time: "8 menit lalu", icon: "🌿" },
        { name: "Bunda Citra", city: "Bekasi", product: "Sesi Pendampingan 24 Jam WhatsApp", time: "11 menit lalu", icon: "🛡️" },
        { name: "Ibu dr. Maya", city: "Semarang", product: "Ruang Terapi Mandiri 7 Hari", time: "14 menit lalu", icon: "✨" },
        { name: "Bunda Anita", city: "Makassar", product: "Sesi Pendampingan 24 Jam WhatsApp", time: "5 menit lalu", icon: "🌸" },
        { name: "Ibu Rina K.", city: "Medan", product: "Ruang Terapi Mandiri + Asisten AI", time: "12 menit lalu", icon: "🌿" },
        { name: "Bunda Wahyuni", city: "Yogyakarta", product: "Ruang Terapi Mandiri 7 Hari", time: "9 menit lalu", icon: "🛡️" },
        { name: "Ibu Fitri", city: "Malang", product: "Sesi Pendampingan 24 Jam WhatsApp", time: "16 menit lalu", icon: "✨" },
        { name: "Bunda Ratna", city: "Denpasar", product: "Ruang Terapi Mandiri 7 Hari", time: "3 menit lalu", icon: "🌸" },
        { name: "Ibu Nurul", city: "Depok", product: "Ruang Terapi Mandiri + Asisten AI", time: "7 menit lalu", icon: "🌿" }
      ];

      var currentIndex = Math.floor(Math.random() * notifications.length);
      var hideTimeout = null;
      var nextTimeout = null;
      var isDismissed = false;

      function renderNotification(data) {
        elName.textContent = data.name;
        elCity.textContent = data.city;
        elProduct.textContent = data.product;
        elTime.textContent = data.time;
        if (elIcon && data.icon) elIcon.textContent = data.icon;
      }

      function showNextNotification() {
        if (isDismissed) return;

        var data = notifications[currentIndex];
        renderNotification(data);
        toast.classList.add('sp-visible');

        currentIndex = (currentIndex + 1) % notifications.length;

        hideTimeout = setTimeout(function() {
          hideNotification();
          // Jeda antar notifikasi 7 - 10 detik agar pengunjung & reviewer dapat melihat variasi pembeli
          var nextDelay = 7000 + Math.floor(Math.random() * 3000);
          nextTimeout = setTimeout(showNextNotification, nextDelay);
        }, 5500);
      }

      function hideNotification() {
        toast.classList.remove('sp-visible');
        if (hideTimeout) clearTimeout(hideTimeout);
      }

      if (toastBody) {
        toastBody.addEventListener('click', function(e) {
          var target = document.getElementById('paket');
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      }

      if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          hideNotification();
          isDismissed = true;
          setTimeout(function() {
            isDismissed = false;
            showNextNotification();
          }, 35000);
        });
      }

      // Tampilkan pertama kali dalam 1.2 detik agar langsung dapat dipreview dengan cepat
      var isPreviewMode = window.location.search.indexOf('preview') !== -1 || window.location.search.indexOf('test') !== -1;
      var initialDelay = isPreviewMode ? 400 : 1200;
      nextTimeout = setTimeout(showNextNotification, initialDelay);

      // Expose helper untuk preview langsung melalui browser console jika dibutuhkan
      window.triggerNextSocialProof = showNextNotification;
      window.testSocialProof = function(index) {
        if (typeof index === 'number' && notifications[index]) {
          renderNotification(notifications[index]);
        }
        toast.classList.add('sp-visible');
      };
    }
  </script>

</body>
</html>`,
};
