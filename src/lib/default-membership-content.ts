import type { LandingPage } from "./landing-page-service";
import { MAYAR_MANDIRI_7_HARI_URL, MAYAR_PENDAMPINGAN_7_HARI_URL } from "./mayar-links";

/**
 * Only real client conversations, in the client's own words, with the client's consent.
 * No physical complaints and no "verified" label. While empty, the section is not shown.
 */
const APPROVED_TESTIMONIALS: { name: string; quote: string }[] = [];

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderTestimonials(items: typeof APPROVED_TESTIMONIALS): string {
  if (items.length === 0) return "";
  const cards = items
    .map(
      (t) =>
        `<div class="pain-card"><p class="pain-card-text">${escapeHtml(t.quote)}</p><div class="pain-card-title">${escapeHtml(t.name)}</div></div>`,
    )
    .join("");
  return `
    <!-- TESTIMONI -->
    <div class="validation-box">
      <h2 class="validation-title">Cerita Peserta</h2>
      <div class="pain-cards">${cards}</div>
      <p class="section-note">Pengalaman setiap orang berbeda dan bukan jaminan hasil.</p>
    </div>
`;
}

export const DEFAULT_MEMBERSHIP_LANDING_PAGE: LandingPage = {
  id: "e9a667b2-65f5-46aa-b2b7-a8fa2e0d37e2",
  title: "Ruang Pendampingan Mandiri 7 Hari | Aldi Wonk Aksan",
  slug: "membership-offer",
  prompt: "Halaman penawaran Ruang Pendampingan Mandiri 7 Hari",
  meta_description:
    "Audio relaksasi, video panduan, dan asisten AI di WhatsApp untuk perempuan yang sedang menata langkah setelah perselingkuhan.",
  is_published: true,
  created_at: "2026-10-29T00:00:00.000Z",
  updated_at: new Date().toISOString(),
  html_content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ruang Pendampingan Mandiri 7 Hari | Aldi Wonk Aksan</title>
  <meta name="description" content="Audio relaksasi, video panduan, dan asisten AI di WhatsApp untuk perempuan yang sedang menata langkah setelah perselingkuhan.">
  
  <!-- Google Fonts (Non-Render-Blocking Asynchronous Load) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" media="print" onload="this.media='all'">
  <noscript>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  </noscript>

  <!-- Meta Pixel (Deferred Execution for 100% Mobile PageSpeed) -->
  <script>
  if (!window.fbq) {
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  }

  // Tidak mengirim apa pun ke Meta dari localhost atau preview/staging Vercel.
  // Ke Meta hanya kode netral, tanpa nama produk.
  var metaEnabled = !/localhost|127\\.0\\.0\\.1|\\.vercel\\.app$/.test(location.hostname);

  function trackCheckout() {
    if (metaEnabled && window.fbq) {
      window.fbq('track', 'InitiateCheckout', { content_name: 'membership_01', value: 97000, currency: 'IDR' });
    }
  }

  function forwardParams(baseUrl) {
    if (typeof window === 'undefined') return baseUrl;
    var search = window.location.search;
    if (!search) return baseUrl;
    var glue = baseUrl.indexOf('?') === -1 ? '?' : '&';
    return baseUrl + glue + search.substring(1);
  }

  if (metaEnabled) {
    fbq('init', '933226294972662');
    fbq('track', 'PageView');
    fbq('track', 'ViewContent', { content_name: 'membership_01', value: 97000, currency: 'IDR' });

    function loadMetaScript() {
      if (document.getElementById('meta-pixel-script')) return;
      var s = document.createElement('script');
      s.id = 'meta-pixel-script';
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    }

    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadMetaScript, { timeout: 2500 });
    } else {
      setTimeout(loadMetaScript, 1200);
    }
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

    header {
      padding: 26px 0 20px;
      text-align: center;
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

    .wa-container {
      background: #0b141a;
      border: 1.5px solid rgba(37, 211, 102, 0.4);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 16px 45px rgba(0, 0, 0, 0.6), 0 0 25px rgba(37, 211, 102, 0.15);
      position: relative;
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

    .wa-status-name {
      font-size: 14.5px;
      font-weight: 700;
      color: #e9edef;
      display: flex;
      align-items: center;
      gap: 5px;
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

    .section-headline {
      font-size: 20px;
      font-weight: 800;
      color: #fff;
      text-align: center;
      margin-bottom: 6px;
    }

    .checkout-card {
      background: linear-gradient(180deg, #131d47 0%, #0a1129 100%);
      border: 2px solid var(--gold-500);
      border-radius: 24px;
      padding: 30px 20px;
      box-shadow: 0 16px 50px rgba(0, 0, 0, 0.65), 0 0 35px var(--gold-glow);
      margin-bottom: 30px;
      position: relative;
    }

    .card-title {
      font-size: 23px;
      color: #fff;
      text-align: center;
      margin-bottom: 6px;
      font-weight: 800;
    }

    .stack-container {
      background: rgba(6, 10, 25, 0.75);
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 18px;
      padding: 18px 16px;
      margin-bottom: 22px;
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

    .deal-price-spotlight {
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.16) 0%, rgba(10, 17, 40, 0.95) 100%);
      border: 1.5px solid var(--gold-500);
      border-radius: 16px;
      padding: 16px;
      text-align: center;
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

    footer {
      text-align: center;
      padding: 24px 0 34px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 13px;
      color: var(--ivory-dim);
    }

    .footer-disclaimer {
      margin-top: 14px;
      font-size: 11px;
      color: var(--ivory-dim);
      opacity: 0.65;
      line-height: 1.6;
      max-width: 540px;
      margin-left: auto;
      margin-right: auto;
      text-align: center;
    }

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

    .wa-chat-body {
      background-color: #0b141a;
      background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px);
      background-size: 14px 14px;
      padding: 16px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .unboxing-box {
      background: linear-gradient(180deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 25, 56, 0.85) 100%);
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: 16px;
      padding: 16px 18px;
      margin-bottom: 22px;
      text-align: left;
    }

    .unboxing-title {
      font-size: 13.5px;
      font-weight: 800;
      color: #6ee7b7;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 14px;
    }

    .unboxing-steps {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .unboxing-step-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }

    .step-circle {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--gold-500);
      color: #060a19;
      font-weight: 800;
      font-size: 12.5px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .step-content strong {
      display: block;
      font-size: 12.5px;
      color: #fff;
      line-height: 1.3;
    }

    .step-content p {
      font-size: 11.5px;
      color: var(--ivory-muted);
      margin-top: 2px;
      line-height: 1.4;
    }

    .pricing-anchor-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      margin-bottom: 20px;
      text-align: left;
    }

    @media (min-width: 600px) {

    .pricing-anchor-grid {
        grid-template-columns: 1fr 1.25fr;
      }
    }

    .anchor-card-old {
      background: rgba(10, 17, 40, 0.6);
      border: 1px dashed rgba(244, 63, 94, 0.35);
      border-radius: 14px;
      padding: 14px;
      opacity: 0.9;
    }

    .anchor-card-old .anchor-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--ivory);
    }

    .anchor-card-old .anchor-note {
      font-size: 11px;
      color: var(--ivory-dim);
      line-height: 1.4;
    }

    .anchor-card-new {
      background: linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(15, 25, 56, 0.95) 100%);
      border: 1.5px solid var(--gold-400);
      border-radius: 14px;
      padding: 14px;
      position: relative;
      box-shadow: 0 6px 20px rgba(212, 175, 55, 0.15);
    }

    .anchor-card-new .anchor-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--gold-light);
    }

    .anchor-card-new .anchor-note {
      font-size: 11.5px;
      color: var(--ivory-muted);
      line-height: 1.4;
    }

    .exit-modal {
      position: fixed;
      inset: 0;
      z-index: 100000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
    }

    .exit-modal.active {
      opacity: 1;
      visibility: visible;
    }

    .exit-modal-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(6, 10, 25, 0.85);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }

    .exit-modal-content {
      position: relative;
      background: #0f1938;
      border: 1.5px solid var(--gold-400);
      border-radius: 20px;
      max-width: 460px;
      width: 100%;
      padding: 24px 20px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(212, 175, 55, 0.2);
      text-align: center;
      transform: scale(0.92);
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .exit-modal.active .exit-modal-content {
      transform: scale(1);
    }

    .exit-modal-close {
      position: absolute;
      top: 12px;
      right: 14px;
      background: transparent;
      border: none;
      color: var(--ivory-dim);
      font-size: 16px;
      cursor: pointer;
      padding: 4px 8px;
    }

    .exit-modal-content h3 {
      font-size: 17px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 8px;
      line-height: 1.35;
    }

    .exit-modal-content p {
      font-size: 12.5px;
      color: var(--ivory-muted);
      line-height: 1.55;
      margin-bottom: 14px;
    }

    .btn-exit-wa {
      display: block;
      background: #25d366;
      color: #060a19;
      font-weight: 800;
      font-size: 14px;
      padding: 13px 20px;
      border-radius: 30px;
      text-decoration: none;
      box-shadow: 0 6px 20px rgba(37, 211, 102, 0.4);
      margin-bottom: 8px;
      transition: all 0.2s;
    }

    .btn-exit-wa:hover {
      background: #20ba59;
      transform: translateY(-1px);
    }

    /* v2 */
    .top-bar { text-align: center; }
    .section-note { margin-top: 18px; font-size: 13px; line-height: 1.6; color: var(--ivory-muted); }
    ol.stack-list { list-style: none; }
    ol.stack-list .stack-item { justify-content: flex-start; align-items: flex-start; gap: 12px; }
    .stack-num { flex-shrink: 0; width: 22px; color: var(--gold-400); font-weight: 700; }
    .wa-body { min-height: 430px; }
    .sim-selector { flex-wrap: wrap; justify-content: center; overflow: visible; }
    .footer-disclaimer { font-size: 13px; color: var(--ivory-muted); opacity: 1; }
    .guarantee-title { font-size: 17px; color: var(--gold-light); margin-bottom: 6px; }
    .faq-a a, .footer-meta a { color: var(--gold-400); text-decoration: underline; }
    .footer-meta { margin-top: 14px; font-size: 12px; color: var(--ivory-dim); }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
  </style>
</head>
<body>

  <!-- calm-membership-offer-v2 -->
  <div class="top-bar">Ruang Pendampingan Mandiri 7 Hari · Rp 97.000</div>

  <div class="container">

    <!-- HERO -->
    <header>
      <h1>
        Butuh Teman Menata Pikiran Setelah Perselingkuhan?
        <span>Panduan 7 hari bersama Coach Aldi, ditemani asisten AI di WhatsApp yang bisa Bunda ajak bicara kapan saja.</span>
      </h1>

      <p class="lead-text">
        Berisi audio relaksasi, video panduan, dan latihan refleksi yang bisa diikuti sesuai waktu Bunda.
      </p>

      <div class="hero-pills">
        <div class="hero-pill">Asisten AI aktif 24 jam</div>
        <div class="hero-pill">Langsung di WhatsApp</div>
        <div class="hero-pill">Sekali bayar, bukan langganan</div>
      </div>

      <div class="hero-action-group">
        <a href="#paket" class="btn-hero-cta">Ambil Paket 7 Hari, Rp 97.000</a>
        <a href="#contoh-percakapan" class="btn-hero-peek">Lihat Contoh Percakapan</a>
      </div>
    </header>

    <!-- BUNDA TIDAK SENDIRIAN -->
    <div class="validation-box">
      <div class="validation-badge">Bunda Tidak Sendirian</div>
      <h2 class="validation-title">Yang berat bukan hanya kejadiannya, tapi menanggungnya sendirian.</h2>

      <div class="pain-cards">
        <div class="pain-card">
          <div class="pain-card-title">Pikiran yang Terus Berputar</div>
          <p class="pain-card-text">Saat rumah sudah sepi, percakapan lama muncul lagi.</p>
        </div>
        <div class="pain-card">
          <div class="pain-card-title">Sulit Percaya Lagi</div>
          <p class="pain-card-text">Satu notifikasi saja bisa memunculkan banyak pertanyaan.</p>
        </div>
        <div class="pain-card">
          <div class="pain-card-title">Bingung Mau Cerita ke Siapa</div>
          <p class="pain-card-text">Bunda tidak ingin membebani keluarga atau membuka urusan rumah tangga.</p>
        </div>
        <div class="pain-card">
          <div class="pain-card-title">Mempertanyakan Diri Sendiri</div>
          <p class="pain-card-text">"Kurang apa aku?" Pertanyaan itu wajar, tapi perselingkuhan adalah keputusan orang yang melakukannya.</p>
        </div>
      </div>
    </div>

    <!-- APA BEDANYA -->
    <div class="breakthrough-box">
      <div class="breakthrough-kicker">Apa Bedanya</div>
      <h2 class="breakthrough-title">Pendampingan yang Bisa Diikuti dari Rumah</h2>

      <div class="usp-list">
        <div class="usp-item">
          <div class="usp-icon">🌙</div>
          <div class="usp-text">
            <strong>Bisa Diakses Kapan Saja</strong>
            <p>Asisten AI merespons dengan panduan yang disusun Coach Aldi.</p>
          </div>
        </div>
        <div class="usp-item">
          <div class="usp-icon">🕊️</div>
          <div class="usp-text">
            <strong>Tanpa Menghakimi</strong>
            <p>Bunda bebas bercerita dengan bahasa sendiri.</p>
          </div>
        </div>
        <div class="usp-item">
          <div class="usp-icon">📝</div>
          <div class="usp-text">
            <strong>Refleksi Terarah</strong>
            <p>Pertanyaan bertahap membantu Bunda mengenali kebutuhan, batas, dan pilihan.</p>
          </div>
        </div>
        <div class="usp-item">
          <div class="usp-icon">💬</div>
          <div class="usp-text">
            <strong>Tanpa Aplikasi Baru</strong>
            <p>Semua berjalan di WhatsApp.</p>
          </div>
        </div>
      </div>

      <p class="section-note">
        Yang membalas adalah AI, bukan Coach Aldi atau tenaga profesional. Paket ini tidak menggantikan sesi langsung.
      </p>
    </div>

    <!-- CONTOH PERCAKAPAN -->
    <div class="wa-interactive-wrapper" id="contoh-percakapan">
      <div class="sim-header-box">
        <h2 class="sim-headline">Lihat Cara Asisten AI Menemani Bunda</h2>
        <div class="sim-badge">Ilustrasi, bukan percakapan klien</div>
      </div>

      <div class="sim-selector">
        <button type="button" class="sim-chip active" onclick="switchScenario(1)">Sulit berhenti memikirkan chat suami</button>
        <button type="button" class="sim-chip" onclick="switchScenario(2)">Ingin bercerita</button>
        <button type="button" class="sim-chip" onclick="switchScenario(3)">Ingin rileks sebelum tidur</button>
      </div>

      <div class="wa-container">
        <div class="wa-header">
          <div class="wa-header-left">
            <div class="wa-avatar">AI</div>
            <div>
              <div class="wa-status-name"><span>Asisten AI</span></div>
              <div class="wa-status-sub">Contoh tampilan percakapan</div>
            </div>
          </div>
          <div class="wa-header-actions">
            <button type="button" class="btn-replay-sim" onclick="replayCurrentScenario()">Putar Ulang</button>
          </div>
        </div>

        <div class="wa-body" id="wa-chat-body" aria-live="polite"></div>
      </div>
    </div>

    <!-- PANDUAN 30 MENIT -->
    <div class="timeline-box">
      <h2 class="timeline-header">Panduan 30 Menit</h2>
      <div class="timeline-steps">
        <div class="timeline-step">
          <span class="timeline-time">Menit 1–10</span>
          <div class="timeline-text"><strong>Mengambil Jeda:</strong> Relaksasi terpandu untuk memulai dengan lebih tenang.</div>
        </div>
        <div class="timeline-step">
          <span class="timeline-time">Menit 11–20</span>
          <div class="timeline-text"><strong>Mengenali Perasaan:</strong> Refleksi tentang apa yang Bunda rasakan dan butuhkan.</div>
        </div>
        <div class="timeline-step">
          <span class="timeline-time">Menit 21–30</span>
          <div class="timeline-text"><strong>Menghargai Diri:</strong> Menata cara pandang terhadap diri dan langkah berikutnya.</div>
        </div>
      </div>
    </div>
${renderTestimonials(APPROVED_TESTIMONIALS)}
    <!-- ISI PAKET -->
    <div class="checkout-card" id="paket">
      <h2 class="card-title">Yang Bunda Dapatkan</h2>

      <div class="stack-container">
        <ol class="stack-list">
          <li class="stack-item"><span class="stack-num">1</span><span>Akses 7 hari asisten AI di WhatsApp</span></li>
          <li class="stack-item"><span class="stack-num">2</span><span>Latihan refleksi 7 hari: mengenali pemicu, kebutuhan, dan batas diri</span></li>
          <li class="stack-item"><span class="stack-num">3</span><span>Video: 5 Menit Mengambil Jeda</span></li>
          <li class="stack-item"><span class="stack-num">4</span><span>Ebook: Merespons Pasangan dengan Tenang dan Tegas</span></li>
          <li class="stack-item"><span class="stack-num">5</span><span>Panduan doa untuk ketenangan dan kebaikan rumah tangga</span></li>
          <li class="stack-item"><span class="stack-num">6</span><span>Audio relaksasi sebelum tidur</span></li>
          <li class="stack-item"><span class="stack-num">7</span><span>Bonus: Audio Jeda Saat Emosi Memuncak</span></li>
        </ol>

        <div class="deal-price-spotlight">
          <div class="price-cluster">
            <span class="price-rp">Rp</span>
            <span class="price-nominal">97.000</span>
          </div>
          <div class="price-rate-text">Sekali bayar untuk 7 hari</div>
        </div>
      </div>

      <!-- PERBANDINGAN -->
      <div class="pricing-anchor-grid">
        <div class="anchor-card-new">
          <div class="anchor-title">Paket Mandiri, Rp 97.000</div>
          <div class="anchor-note">Belajar sendiri dengan audio, video, dan asisten AI.</div>
        </div>
        <div class="anchor-card-old">
          <div class="anchor-title">Konsultasi Privat</div>
          <div class="anchor-note">Berbicara langsung dengan Coach Aldi untuk membahas situasi Bunda.</div>
        </div>
      </div>

      <!-- CARA MULAI -->
      <div class="unboxing-box">
        <h3 class="unboxing-title">Cara Mulai</h3>
        <div class="unboxing-steps">
          <div class="unboxing-step-row">
            <span class="step-circle">1</span>
            <div class="step-content"><p>Klik tombol, lalu isi nama dan nomor WhatsApp di halaman Mayar.</p></div>
          </div>
          <div class="unboxing-step-row">
            <span class="step-circle">2</span>
            <div class="step-content"><p>Bayar lewat QRIS, e-wallet, atau transfer bank.</p></div>
          </div>
          <div class="unboxing-step-row">
            <span class="step-circle">3</span>
            <div class="step-content"><p>Link akses dikirim otomatis ke WhatsApp setelah pembayaran terkonfirmasi.</p></div>
          </div>
        </div>
      </div>

      <a href="${MAYAR_PENDAMPINGAN_7_HARI_URL}" id="btn-main-checkout" class="btn-submit" target="_blank" rel="noopener noreferrer" onclick="trackCheckout()">
        Ambil Paket 7 Hari, Rp 97.000
      </a>

      <a href="${MAYAR_MANDIRI_7_HARI_URL}" target="_blank" rel="noopener noreferrer" class="fallback-plan-link">
        Hanya butuh audio dan video? Pilih Program Mandiri, Rp 56.000
      </a>
    </div>

    <!-- GARANSI -->
    <div class="guarantee-box">
      <div class="guarantee-content">
        <h2 class="guarantee-title">Garansi</h2>
        <p>
          Jika program ini tidak cocok untuk Bunda, ajukan pengembalian dana dalam 7 hari lewat WhatsApp <a href="https://wa.me/6287858087062?text=Halo%20Admin,%20saya%20ingin%20mengajukan%20pengembalian%20dana%20Ruang%20Pendampingan%20Mandiri" target="_blank" rel="noopener noreferrer">0878-5808-7062</a>.
        </p>
      </div>
    </div>

    <!-- FAQ -->
    <div class="faq-section">
      <h2 class="section-headline">Pertanyaan yang Sering Diajukan</h2>

      <div class="faq-item">
        <h3 class="faq-q">Apakah asistennya manusia?</h3>
        <div class="faq-a">Bukan, ini asisten AI dengan panduan dari Coach Aldi. AI bisa keliru, jadi gunakan sebagai bahan refleksi.</div>
      </div>
      <div class="faq-item">
        <h3 class="faq-q">Apakah aktif dini hari?</h3>
        <div class="faq-a">Ya, asisten AI bisa diakses 24 jam. Layanan ini bukan layanan darurat.</div>
      </div>
      <div class="faq-item">
        <h3 class="faq-q">Apakah cerita saya aman?</h3>
        <div class="faq-a">Pesan diproses sistem kami dan penyedia teknologi yang kami gunakan agar AI bisa membalas. Rinciannya ada di <a href="/kebijakan-privasi">Kebijakan Privasi</a>. Hindari mengirim nama lengkap atau data sensitif.</div>
      </div>
      <div class="faq-item">
        <h3 class="faq-q">Apa yang tertulis di mutasi rekening?</h3>
        <div class="faq-a">Nama penyedia pembayaran, yaitu Mayar, atau kode transaksi.</div>
      </div>
      <div class="faq-item">
        <h3 class="faq-q">Apakah harus banyak membaca?</h3>
        <div class="faq-a">Tidak. Sebagian besar materi berupa audio dan video.</div>
      </div>
      <div class="faq-item">
        <h3 class="faq-q">Kapan bisa mulai?</h3>
        <div class="faq-a">Setelah pembayaran terkonfirmasi dan link akses masuk ke WhatsApp.</div>
      </div>
    </div>

    <!-- FOOTER -->
    <footer>
      <p class="footer-disclaimer">
        Program ini berupa edukasi dan coaching, bukan layanan medis, psikologis, atau psikiatri, dan tidak menggantikannya. Jika Bunda merasa tidak aman atau berpikir untuk menyakiti diri, segera hubungi layanan darurat, tenaga profesional, atau orang terdekat yang dipercaya.
      </p>
      <p class="footer-meta">© 2026 Coach Aldi Wonk Aksan · <a href="/kebijakan-privasi">Kebijakan Privasi</a> · <a href="/syarat-ketentuan">Syarat &amp; Ketentuan</a></p>
    </footer>

  </div>

  <!-- POP-UP PERTANYAAN -->
  <div id="exit-intent-modal" class="exit-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="exit-modal-title">
    <div class="exit-modal-backdrop" id="exit-modal-backdrop"></div>
    <div class="exit-modal-content">
      <button type="button" class="exit-modal-close" id="exit-modal-close" aria-label="Tutup">✕</button>
      <h3 id="exit-modal-title">Masih ada pertanyaan?</h3>
      <p>Chat admin kami, gratis.</p>
      <a href="https://wa.me/6287858087062?text=Halo%20Admin,%20saya%20ingin%20bertanya%20tentang%20Ruang%20Pendampingan%20Mandiri" target="_blank" rel="noopener noreferrer" class="btn-exit-wa">Chat Admin</a>
    </div>
  </div>

  <!-- BAR BAWAH (MOBILE) -->
  <div class="floating-bar">
    <div class="floating-info-price">Rp 97.000</div>
    <a href="#paket" class="floating-btn">Ambil Paket 7 Hari</a>
  </div>

  <script>
    document.addEventListener('DOMContentLoaded', function() {
      // Teruskan parameter iklan (fbclid, utm) ke halaman Mayar, sekali saja
      var btn = document.getElementById('btn-main-checkout');
      if (btn) btn.href = forwardParams(btn.href);

      var deferWidgets = function() {
        runScenario(1);
        initExitIntentModal();
      };
      if ('requestIdleCallback' in window) {
        requestIdleCallback(deferWidgets, { timeout: 1500 });
      } else {
        setTimeout(deferWidgets, 200);
      }
    });

    /* Contoh percakapan (ilustrasi). breathing: true menampilkan lingkaran napas di bawah pesan. */
    var scenarios = {
      1: [
        { from: 'bunda', text: 'Aku baru lihat chat dia lagi. Pikiranku ke mana-mana.' },
        { from: 'ai', text: 'Terima kasih sudah cerita, Bunda. Kita pelan-pelan, ya. Mau bernapas pelan bersama dulu, atau mau cerita apa yang paling mengganggu?' },
        { from: 'bunda', text: 'Napas dulu.' },
        { from: 'ai', text: 'Baik. Ikuti lingkarannya dengan nyaman, dan berhenti kapan saja kalau tidak enak.', breathing: true }
      ],
      2: [
        { from: 'bunda', text: 'Aku cuma ingin cerita, tapi bingung mulai dari mana.' },
        { from: 'ai', text: 'Tidak perlu urut, Bunda. Mulai saja dari yang paling terasa hari ini.' },
        { from: 'bunda', text: 'Aku terus bertanya, kurang apa aku?' },
        { from: 'ai', text: 'Pertanyaan itu wajar. Tapi perselingkuhan adalah keputusan orang yang melakukannya. Biasanya pertanyaan itu muncul saat apa?' }
      ],
      3: [
        { from: 'bunda', text: 'Aku ingin rileks dulu sebelum tidur.' },
        { from: 'ai', text: 'Boleh, Bunda. Mau latihan napas singkat, atau menuliskan dulu apa yang masih dipikirkan?' },
        { from: 'bunda', text: 'Latihan napas saja.' },
        { from: 'ai', text: 'Baik. Ikuti lingkarannya dengan nyaman, dan berhenti kapan saja kalau tidak enak.', breathing: true }
      ]
    };

    var currentScenario = 1;
    var simTimeouts = [];
    var breathTimer = null;

    function switchScenario(id) {
      currentScenario = id;
      document.querySelectorAll('.sim-chip').forEach(function(chip, i) {
        chip.classList.toggle('active', i + 1 === id);
      });
      runScenario(id);
    }

    function replayCurrentScenario() {
      runScenario(currentScenario);
    }

    function el(className, text) {
      var node = document.createElement('div');
      node.className = className;
      if (text) node.textContent = text;
      return node;
    }

    function later(fn, ms) {
      simTimeouts.push(setTimeout(fn, ms));
    }

    function runScenario(id) {
      simTimeouts.forEach(clearTimeout);
      simTimeouts = [];
      clearInterval(breathTimer);

      var body = document.getElementById('wa-chat-body');
      if (!body) return;
      body.textContent = '';

      var typing = el('typing-bubble');
      for (var i = 0; i < 3; i++) typing.appendChild(el('typing-dot'));

      var at = 300;
      scenarios[id].forEach(function(msg) {
        if (msg.from === 'ai') {
          later(function() { body.appendChild(typing); typing.classList.add('active'); }, at);
          at += 1400;
        }
        later(function() {
          typing.classList.remove('active');
          var bubble = el('wa-bubble ' + msg.from);
          bubble.appendChild(el('wa-sender', msg.from === 'ai' ? 'Asisten AI' : 'Bunda'));
          bubble.appendChild(el('wa-text', msg.text));
          if (msg.breathing) bubble.appendChild(breathingGuide());
          body.appendChild(bubble);
          setTimeout(function() { bubble.classList.add('show'); }, 20);
        }, at);
        at += 1200;
      });
    }

    function breathingGuide() {
      var visual = el('breathing-visual-container');
      visual.appendChild(el('breathing-glow-circle'));
      var center = el('breathing-text-center');
      var label = el('breath-phase-label', 'Tarik napas');
      center.appendChild(label);
      visual.appendChild(center);

      // Selaras dengan animasi lingkaran 10 detik: 4 tarik, 2 tahan, 4 hembuskan
      var sec = 0;
      breathTimer = setInterval(function() {
        sec = (sec + 1) % 10;
        label.textContent = sec < 4 ? 'Tarik napas' : sec < 6 ? 'Tahan' : 'Hembuskan';
      }, 1000);

      var box = el('breathing-box');
      box.appendChild(visual);
      return box;
    }

    /* Pop-up pertanyaan: muncul paling banyak sekali per sesi */
    function initExitIntentModal() {
      var modal = document.getElementById('exit-intent-modal');
      if (!modal) return;

      var STORAGE_KEY = 'awa_exit_modal_shown_v1';
      var shown = false;
      try { shown = !!sessionStorage.getItem(STORAGE_KEY); } catch (_e) {}

      function openModal() {
        if (shown) return;
        shown = true;
        try { sessionStorage.setItem(STORAGE_KEY, 'true'); } catch (_e) {}
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
      }

      function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
      }

      document.getElementById('exit-modal-close').addEventListener('click', closeModal);
      document.getElementById('exit-modal-backdrop').addEventListener('click', closeModal);
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeModal();
      });

      // Desktop: kursor keluar lewat atas jendela
      document.addEventListener('mouseleave', function(e) {
        if (e.clientY <= 15) openModal();
      });

      // Mobile: sudah membaca jauh lalu kembali ke atas
      var maxScroll = 0;
      window.addEventListener('scroll', function() {
        var y = window.scrollY || document.documentElement.scrollTop;
        if (y > maxScroll) maxScroll = y;
        else if (maxScroll > 1500 && y < 300) openModal();
      }, { passive: true });

      setTimeout(openModal, 75000);
    }
  </script>

</body>
</html>`,
};
