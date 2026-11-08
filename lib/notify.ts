type Mail = { to: string; subject: string; text: string };
export async function sendMail(msg: Mail) {
  if (!process.env.RESEND_API_KEY) return { skipped: true };
  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.MAIL_FROM || "RentGrid <noreply@example.com>";
  await resend.emails.send({ from, to: msg.to, subject: msg.subject, text: msg.text });
  return { ok: true };
}
