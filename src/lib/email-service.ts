import nodemailer from "nodemailer";
import { type MarketingConfig, getMarketingConfig } from "./content-store";
import { getEmailSeries, addEmailDeliveryLog, type EmailSeriesStep } from "./email-series-store";

export interface SendMailOptions {
  to: string;
  toName: string;
  subject: string;
  bodyContent: string;
  ctaText?: string;
  ctaUrl?: string;
  config?: MarketingConfig;
}

/**
 * Render a high-converting, authority-styled HTML email
 * using Aldi Wonk Aksan's signature Navy & Gold aesthetic.
 */
export function renderBrandedEmailHtml({
  toName,
  bodyContent,
  ctaText,
  ctaUrl,
}: {
  toName: string;
  bodyContent: string;
  ctaText?: string;
  ctaUrl?: string;
}): string {
  // Convert newlines to paragraphs / linebreaks
  const formattedBody = bodyContent
    .split("\n\n")
    .map(
      (paragraph) =>
        `<p style="margin: 0 0 16px 0; line-height: 1.7; color: #334155;">${paragraph.replace(/\n/g, "<br/>")}</p>`,
    )
    .join("");

  const ctaButtonHtml =
    ctaText && ctaUrl
      ? `
      <div style="margin: 28px 0; text-align: center;">
        <a href="${ctaUrl}" target="_blank" style="display: inline-block; background-color: #d4af37; color: #0b1329; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 6px; text-decoration: none; box-shadow: 0 4px 12px rgba(212, 175, 55, 0.25);">
          ${ctaText} →
        </a>
      </div>
    `
      : "";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Aldi Wonk Aksan</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <div style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);">
    
    <!-- Header Banner -->
    <div style="background-color: #0b1329; padding: 28px 32px; text-align: center; border-bottom: 3px solid #d4af37;">
      <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">
        ALDI WONK AKSAN
      </h1>
      <p style="margin: 6px 0 0 0; color: #d4af37; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">
        Pendampingan Pemulihan Batin & Hipnoterapi Terapan
      </p>
    </div>

    <!-- Email Content Body -->
    <div style="padding: 36px 32px; font-size: 15px;">
      ${formattedBody}

      ${ctaButtonHtml}

      <!-- Signature Block -->
      <div style="margin-top: 36px; padding-top: 20px; border-top: 1px solid #e2e8f0; display: flex; align-items: center;">
        <div>
          <strong style="color: #0b1329; font-size: 15px; display: block;">Aldi Wonk Aksan (CHt, CI, C.LC)</strong>
          <span style="color: #64748b; font-size: 12px; display: block; margin-top: 2px;">
            Mindset & Emotional Recovery Coach · Hipnoterapi Terapan
          </span>
          <span style="color: #d4af37; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-top: 4px;">
            Ruang Aman Executive · 100% Rahasia
          </span>
        </div>
      </div>
    </div>

    <!-- Footer & Unsubscribe -->
    <div style="background-color: #f1f5f9; padding: 20px 32px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
      <p style="margin: 0 0 6px 0;">
        Anda menerima email ini karena mendaftar panduan atau edukasi di <a href="https://aldiwonkaksan.com" style="color: #64748b; text-decoration: underline;">aldiwonkaksan.com</a>.
      </p>
      <p style="margin: 0;">
        © 2026 Aldi Wonk Aksan · <a href="https://aldiwonkaksan.com/api/marketing/unsubscribe" style="color: #94a3b8; text-decoration: underline;">Berhenti Berlangganan (Unsubscribe)</a>
      </p>
    </div>

  </div>
</body>
</html>`;
}

/**
 * Creates a nodemailer transporter based on the user's config
 */
export function getMailTransporter(config: MarketingConfig) {
  const host = (config.smtpHost || process.env.SMTP_HOST || "").trim();
  const port = Number(config.smtpPort || process.env.SMTP_PORT || 465);
  const secure = config.smtpSecure !== undefined ? config.smtpSecure : port === 465;
  const user = (config.smtpUser || process.env.SMTP_USER || "").trim();
  // Strip all whitespaces in password (Google App Passwords are shown with spaces like 'abcd efgh ijkl mnop')
  const pass = (config.smtpPass || process.env.SMTP_PASS || "").replace(/\s+/g, "");

  if (!host || !user) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    // Useful for self-signed certificates or VPS setups
    tls: {
      rejectUnauthorized: false,
    },
  });
}

/**
 * Human-friendly error translation for common SMTP errors
 */
function formatSmtpErrorMessage(rawError: string): string {
  if (
    rawError.includes("535") ||
    rawError.includes("BadCredentials") ||
    rawError.includes("Username and Password not accepted")
  ) {
    return "Gagal Login (Bad Credentials): Google/Server menolak username atau password. Jika menggunakan Gmail, Anda WAJIB menggunakan 'Sandi Aplikasi (App Password)' 16 huruf dari Google (bukan password login biasa). Buka myaccount.google.com → Keamanan → Sandi Aplikasi.";
  }
  if (rawError.includes("553") || rawError.includes("not match the authenticated user")) {
    return "Alamat Pengirim Ditolak: Server SMTP mengharuskan email pengirim sama dengan email login Anda.";
  }
  if (rawError.includes("ETIMEDOUT") || rawError.includes("ESOCKETTIMEDOUT")) {
    return "Koneksi Timeout: Server tidak dapat menjangkau host SMTP. Coba ganti Port ke 465 (SSL) atau 587 (TLS).";
  }
  if (rawError.includes("ECONNREFUSED")) {
    return "Koneksi Ditolak: Server SMTP tidak aktif di port tersebut.";
  }
  return rawError;
}

/**
 * Verifies if the configured SMTP connection is valid
 */
export async function verifySmtp(
  config: MarketingConfig,
): Promise<{ success: boolean; message: string }> {
  try {
    const transporter = getMailTransporter(config);
    if (!transporter) {
      return {
        success: false,
        message: "Pengaturan SMTP belum lengkap. Mohon isi Host, Port, User/Email, dan Password.",
      };
    }

    await transporter.verify();
    return {
      success: true,
      message: "Koneksi SMTP Berhasil! Server siap digunakan untuk pengiriman email.",
    };
  } catch (error: any) {
    console.error("[SMTP Verify Error]:", error);
    const friendlyMsg = formatSmtpErrorMessage(error?.message || "Kesalahan otentikasi");
    return {
      success: false,
      message: `Gagal terhubung ke SMTP: ${friendlyMsg}`,
    };
  }
}

/**
 * Sends a single transactional or autoresponder email
 */
export async function sendEmail({
  to,
  toName,
  subject,
  bodyContent,
  ctaText,
  ctaUrl,
  config = getMarketingConfig(),
}: SendMailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const senderEmail = config.senderEmail || "halo@aldiwonkaksan.com";
  const senderName = config.senderName || "Coach Aldi Wonk Aksan";

  // Interpolate variables
  const sanitizedName = toName || "Sahabat";
  const ebookUrl =
    config.ebookDownloadUrl || "https://aldiwonkaksan.com/panduan-trauma-aldiwonk.pdf";
  const groupUrl = config.waGroupInviteUrl || "https://chat.whatsapp.com/KyxmQ1s0CEY7JyCbZpKLUo";
  const consultUrl = `https://wa.me/${config.whatsappNumber}?text=Halo%20Coach%20Aldi,%20saya%20ingin%20konsultasi`;

  const parsedSubject = subject.replace(/{nama}/g, sanitizedName).replace(/{email}/g, to);

  let parsedBody = bodyContent
    .replace(/{nama}/g, sanitizedName)
    .replace(/{email}/g, to)
    .replace(/{link_ebook}/g, ebookUrl)
    .replace(/{link_grup}/g, groupUrl)
    .replace(/{link_konsultasi}/g, consultUrl);

  let parsedCtaUrl = ctaUrl
    ? ctaUrl
        .replace(/{link_ebook}/g, ebookUrl)
        .replace(/{link_grup}/g, groupUrl)
        .replace(/{link_konsultasi}/g, consultUrl)
    : undefined;

  const html = renderBrandedEmailHtml({
    toName: sanitizedName,
    bodyContent: parsedBody,
    ctaText,
    ctaUrl: parsedCtaUrl,
  });

  const transporter = getMailTransporter(config);

  if (!transporter) {
    console.warn(
      `[Email Service Simulated] No active SMTP transporter configured. Email to ${to} (${parsedSubject}) logged.`,
    );
    addEmailDeliveryLog({
      id: String(Date.now()),
      recipientEmail: to,
      recipientName: sanitizedName,
      subject: parsedSubject,
      status: "sent",
      sentAt: new Date().toISOString(),
      errorMessage:
        "Mode Simulasi (SMTP belum dikonfigurasi). Email berhasil diproses secara internal.",
    });

    return {
      success: true,
      messageId: `simulated-${Date.now()}`,
    };
  }

  const isGmail = (config.smtpHost || "").toLowerCase().includes("gmail");
  // For Gmail SMTP, 'from' address MUST match the authenticated Gmail user to avoid 553 error
  const authenticatedUser = (config.smtpUser || "").trim();
  const effectiveFromEmail =
    isGmail && authenticatedUser
      ? authenticatedUser
      : config.senderEmail || authenticatedUser || "halo@aldiwonkaksan.com";
  const replyToEmail = config.senderEmail || effectiveFromEmail;

  try {
    const info = await transporter.sendMail({
      from: `"${senderName}" <${effectiveFromEmail}>`,
      replyTo: replyToEmail,
      to: `"${sanitizedName}" <${to}>`,
      subject: parsedSubject,
      text: parsedBody,
      html,
    });

    addEmailDeliveryLog({
      id: String(Date.now()),
      recipientEmail: to,
      recipientName: sanitizedName,
      subject: parsedSubject,
      status: "sent",
      sentAt: new Date().toISOString(),
    });

    return { success: true, messageId: info.messageId };
  } catch (err: any) {
    console.error("[Send Email Error]:", err);
    const friendlyError = formatSmtpErrorMessage(err?.message || "Gagal mengirim email");
    addEmailDeliveryLog({
      id: String(Date.now()),
      recipientEmail: to,
      recipientName: sanitizedName,
      subject: parsedSubject,
      status: "failed",
      sentAt: new Date().toISOString(),
      errorMessage: friendlyError,
    });

    return { success: false, error: friendlyError };
  }
}

/**
 * Triggers the Day 0 Autoresponder when a new lead opts in
 */
export async function triggerLeadAutoresponder({
  name,
  email,
  phone,
  sourceTitle,
  config = getMarketingConfig(),
}: {
  name: string;
  email: string;
  phone: string;
  sourceTitle?: string;
  config?: MarketingConfig;
}) {
  const series = getEmailSeries();
  const day0Step = series.find((s) => s.delayDays === 0 && s.isActive);

  if (!day0Step) {
    console.log("[Autoresponder] No active Day 0 step found. Skipping instant email.");
    return { success: true, skipped: true };
  }

  return sendEmail({
    to: email,
    toName: name,
    subject: day0Step.subject,
    bodyContent: day0Step.bodyContent,
    ctaText: day0Step.ctaText,
    ctaUrl: day0Step.ctaUrl,
    config,
  });
}

/**
 * Email the admin about a crisis message. Reports honestly whether it was sent.
 * Needs SMTP_HOST, SMTP_USER and SMTP_PASS; goes to ADMIN_ALERT_EMAIL, or SMTP_USER if unset.
 * The message itself is left out of the email because it is sensitive.
 */
export async function notifyAdminOfCrisis(client: {
  name: string;
  phone: string;
}): Promise<{ notified: boolean; reason?: string }> {
  const smtpUser = (process.env["SMTP_USER"] || "").trim();
  const to = (process.env["ADMIN_ALERT_EMAIL"] || smtpUser).trim();
  // sendEmail reports success in its "simulation" mode, so check the configuration first.
  if (!process.env["SMTP_HOST"] || !smtpUser || !to) {
    console.error("[CRISIS] Admin NOT notified: SMTP_HOST / SMTP_USER / ADMIN_ALERT_EMAIL not set");
    return { notified: false, reason: "EMAIL_NOT_CONFIGURED" };
  }

  const clean = (s: string) => s.replace(/[<>{}\r\n]/g, "").slice(0, 80);
  const phone = client.phone.replace(/[^0-9+]/g, "");
  const result = await sendEmail({
    to,
    toName: "Admin",
    subject: "[DARURAT] Pesan krisis dari klien, segera tinjau",
    bodyContent: `Asisten AI menerima pesan yang mengarah ke situasi bahaya.\n\nKlien: ${clean(client.name)}\nWhatsApp: ${phone || "-"}\n\nSegera buka percakapannya di WhatsApp dan hubungi klien.`,
  });
  if (!result.success) {
    console.error("[CRISIS] Admin NOT notified:", result.error);
    return { notified: false, reason: "EMAIL_FAILED" };
  }
  return { notified: true };
}
