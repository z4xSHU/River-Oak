// ---------------------------------------------------------------------------
// EMAIL LAYER
//
// Uses Resend in production (set RESEND_API_KEY in your environment).
// With no API key configured, it logs to the console instead — so the full
// application flow can be tested locally without a third-party account.
// ---------------------------------------------------------------------------

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL ?? "founder@riveroakcapital.com";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "River Oak Capital Partners <apply@riveroakcapital.com>";

async function sendEmail(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    console.log(`\n[EMAIL — no RESEND_API_KEY set, logging instead of sending]`);
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html.replace(/<[^>]+>/g, ""));
    console.log(`[end email]\n`);
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
  });
}

export async function notifyFounderOfNewApplication(data: {
  businessName: string;
  annualRevenue: string;
  yearsOperating: string;
  primaryChallenge: string;
  contactEmail: string;
}) {
  await sendEmail(
    NOTIFY_EMAIL,
    `New application: ${data.businessName}`,
    `
      <h2>New application received</h2>
      <p><strong>Business:</strong> ${data.businessName}</p>
      <p><strong>Annual revenue:</strong> ${data.annualRevenue}</p>
      <p><strong>Years operating:</strong> ${data.yearsOperating}</p>
      <p><strong>Contact email:</strong> ${data.contactEmail}</p>
      <p><strong>Primary challenge:</strong><br/>${data.primaryChallenge}</p>
      <p>Log in to the admin panel to review the full application.</p>
    `
  );
}

export async function confirmApplicationToApplicant(toEmail: string, businessName: string) {
  await sendEmail(
    toEmail,
    "We've received your application — River Oak Capital Partners",
    `
      <p>Thank you for applying on behalf of ${businessName}.</p>
      <p>We review every application personally. You'll hear from us within 48 hours —
      whether or not there's a fit.</p>
      <p>— River Oak Capital Partners</p>
    `
  );
}
