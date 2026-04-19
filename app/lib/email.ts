import nodemailer from 'nodemailer';

/**
 * Creates a reusable nodemailer transporter using Gmail SMTP.
 * Requires env vars: SMTP_EMAIL and SMTP_APP_PASSWORD
 * (Use a Gmail App Password, not your actual Gmail password)
 */
function getTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_APP_PASSWORD,
    },
  });
}

export interface PasskeyEmailOptions {
  toName: string;
  toEmail: string;
  passkey: string;
  interviewUrl: string;
}

export async function sendPasskeyEmail(opts: PasskeyEmailOptions): Promise<void> {
  const { toName, toEmail, passkey, interviewUrl } = opts;

  const transporter = getTransporter();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Your Cuemath Interview Access</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:36px 40px;text-align:center;">
              <div style="display:inline-flex;align-items:center;gap:10px;">
                <div style="width:38px;height:38px;background:rgba(255,255,255,0.2);border-radius:10px;display:inline-flex;align-items:center;justify-content:center;">
                  <span style="color:white;font-size:18px;">✦</span>
                </div>
                <span style="color:white;font-size:22px;font-weight:800;letter-spacing:-0.5px;vertical-align:middle;">Cuemath</span>
              </div>
              <p style="color:rgba(255,255,255,0.85);font-size:14px;margin:8px 0 0;">AI Tutor Screener — Aria</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 12px;">
                Congratulations, ${toName}! 🎉
              </h1>
              <p style="font-size:15px;color:#475569;line-height:1.7;margin:0 0 28px;">
                Your application to become a Cuemath tutor has passed our initial screening.
                We'd like to invite you to complete a short <strong>10-minute AI voice interview</strong>
                with <strong>Aria</strong>, our AI interviewer.
              </p>

              <!-- Passkey box -->
              <div style="background:#f0f4ff;border:2px dashed #818cf8;border-radius:12px;padding:24px;text-align:center;margin-bottom:28px;">
                <p style="font-size:12px;font-weight:700;color:#6366f1;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 10px;">Your One-Time Access Code</p>
                <div style="font-family:monospace;font-size:30px;font-weight:800;color:#4f46e5;letter-spacing:4px;background:#ffffff;display:inline-block;padding:12px 28px;border-radius:8px;border:1px solid #c7d2fe;">
                  ${passkey}
                </div>
                <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">This code can only be used once</p>
              </div>

              <!-- CTA button -->
              <div style="text-align:center;margin-bottom:28px;">
                <a href="${interviewUrl}"
                   style="background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:10px;font-size:15px;font-weight:600;display:inline-block;letter-spacing:0.2px;">
                  Start My Interview →
                </a>
              </div>

              <!-- How it works -->
              <div style="background:#f8fafc;border-radius:10px;padding:20px 24px;margin-bottom:24px;">
                <p style="font-size:13px;font-weight:700;color:#374151;margin:0 0 12px;">How it works:</p>
                <table cellpadding="0" cellspacing="0">
                  ${['Enter your access code on the interview page', 'Allow microphone access when prompted', 'Speak naturally with Aria — it\'s a relaxed conversation', 'You\'ll hear from us within 24 hours'].map((step, i) => `
                  <tr>
                    <td style="padding:4px 10px 4px 0;vertical-align:top;">
                      <div style="width:22px;height:22px;background:#e0e7ff;border-radius:50%;text-align:center;line-height:22px;font-size:11px;font-weight:700;color:#4f46e5;">${i + 1}</div>
                    </td>
                    <td style="padding:4px 0;font-size:13px;color:#475569;line-height:1.5;">${step}</td>
                  </tr>`).join('')}
                </table>
              </div>

              <p style="font-size:13px;color:#94a3b8;line-height:1.6;margin:0;">
                If you have any questions, reply to this email. Good luck — we're excited to learn more about your teaching style!
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="font-size:12px;color:#94a3b8;margin:0;">
                © ${new Date().getFullYear()} Cuemath · This email was sent to ${toEmail}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  await transporter.sendMail({
    from: `"Cuemath Hiring" <${process.env.SMTP_EMAIL}>`,
    to: `"${toName}" <${toEmail}>`,
    subject: `Your Cuemath Interview Invitation — Access Code: ${passkey}`,
    html,
    text: `Hi ${toName},\n\nCongratulations! You've been selected to proceed with a Cuemath tutor interview.\n\nYour one-time access code: ${passkey}\n\nVisit ${interviewUrl} and enter this code to begin your 10-minute AI interview with Aria.\n\nGood luck!\nThe Cuemath Team`,
  });
}
