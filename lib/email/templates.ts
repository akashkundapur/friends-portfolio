import { accentToCssVars } from "@/lib/theme/accent";

/** Everything typed by a visitor is untrusted: never put it into HTML without escaping. */
export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type Brand = { name: string; accent: string };

/** The shared email shell: an accent bar, a white card, and a quiet footer. Tables and inline styles only, as email apps require. */
function layout({ name, accent }: Brand, heading: string, body: string, footer: string): string {
  const color = /^#[0-9a-f]{6}$/i.test(accent) ? accent : "#7c5cff";
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#f4f4f8;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#17151f;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;">
        <tr><td style="background:${color};padding:22px 28px;color:${accentToCssVars(color)["--primary-foreground"]};font-size:15px;font-weight:700;letter-spacing:0.2px;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:30px 28px 8px;">
          <h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;color:#17151f;">${heading}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:18px 28px 26px;font-size:12px;line-height:1.5;color:#7a7689;">${footer}</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export type ContactEmailInput = {
  visitor: { name: string; email: string; subject: string; message: string };
  brand: Brand;
};

/** The notification the owner gets. Replying goes straight to the visitor. */
export function ownerEmail({ visitor, brand }: ContactEmailInput) {
  const accent = /^#[0-9a-f]{6}$/i.test(brand.accent) ? brand.accent : "#7c5cff";
  const buttonText = accentToCssVars(accent)["--primary-foreground"];
  const subject = visitor.subject.replace(/[\r\n]+/g, " ");

  const html = layout(
    brand,
    `New message from ${escapeHtml(visitor.name)}`,
    `<p style="margin:0 0 6px;font-size:13px;color:#7a7689;">Subject</p>
     <p style="margin:0 0 20px;font-size:16px;font-weight:600;">${escapeHtml(subject)}</p>
     <p style="margin:0 0 6px;font-size:13px;color:#7a7689;">Message</p>
     <div style="margin:0 0 24px;padding:16px 18px;border-left:4px solid ${accent};background:#f7f6fb;border-radius:6px;font-size:15px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(visitor.message)}</div>
     <p style="margin:0 0 24px;font-size:14px;">From <strong>${escapeHtml(visitor.name)}</strong> &lt;<a href="mailto:${escapeHtml(visitor.email)}" style="color:#17151f;">${escapeHtml(visitor.email)}</a>&gt;</p>
     <a href="mailto:${escapeHtml(visitor.email)}?subject=${encodeURIComponent(`Re: ${subject}`)}" style="display:inline-block;padding:13px 26px;background:${accent};color:${buttonText};text-decoration:none;font-weight:700;font-size:15px;border-radius:999px;">Reply to ${escapeHtml(visitor.name.split(" ")[0])}</a>`,
    "Sent from the contact form on your portfolio. You can also read it in your dashboard under Messages.",
  );

  const text = `New message from ${visitor.name} <${visitor.email}>\n\nSubject: ${subject}\n\n${visitor.message}\n\nReply to this email to answer them directly.`;
  return { subject: `New message: ${subject}`, html, text };
}

/** A short thank-you for the visitor, so they know it arrived. */
export function visitorEmail({ visitor, brand }: ContactEmailInput) {
  const subject = visitor.subject.replace(/[\r\n]+/g, " ");
  const html = layout(
    brand,
    `Thanks for your message, ${escapeHtml(visitor.name.split(" ")[0])}!`,
    `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">I got your message about <strong>${escapeHtml(subject)}</strong> and will reply as soon as I can.</p>
     <p style="margin:0 0 22px;font-size:15px;line-height:1.6;">For your records, here is what you sent:</p>
     <div style="margin:0 0 24px;padding:16px 18px;background:#f7f6fb;border-radius:6px;font-size:14px;line-height:1.6;color:#4a4658;white-space:pre-wrap;">${escapeHtml(visitor.message)}</div>
     <p style="margin:0 0 8px;font-size:15px;">Talk soon,<br><strong>${escapeHtml(brand.name)}</strong></p>`,
    "You are receiving this because this email address was entered in a contact form. If that wasn't you, you can ignore this message.",
  );

  const text = `Hi ${visitor.name},\n\nThanks for your message about "${subject}". I'll reply as soon as I can.\n\nWhat you sent:\n${visitor.message}\n\n${brand.name}\n\n(You are receiving this because your address was entered in a contact form. If that wasn't you, please ignore this email.)`;
  return { subject: `Thanks for reaching out, ${visitor.name.split(" ")[0]}`, html, text };
}
