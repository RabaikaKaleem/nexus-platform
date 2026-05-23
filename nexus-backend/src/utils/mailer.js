const nodemailer = require('nodemailer');

let cachedTransport;

function getTransport() {
  if (cachedTransport) return cachedTransport;
  if (!process.env.SMTP_HOST) {
    // Mock transport — logs to console. Useful in dev when no SMTP is configured.
    cachedTransport = {
      sendMail: async (opts) => {
        console.log('[mock-mailer] would send:', opts);
        return { messageId: `mock-${Date.now()}` };
      },
    };
    return cachedTransport;
  }
  cachedTransport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return cachedTransport;
}

async function sendOtpEmail(to, code, purpose) {
  const transport = getTransport();
  const subject =
    purpose === 'login-2fa'
      ? 'Your Nexus 2FA code'
      : purpose === 'email-verify'
      ? 'Verify your Nexus email'
      : 'Your Nexus security code';
  return transport.sendMail({
    from: process.env.EMAIL_FROM || 'Nexus <no-reply@nexus.local>',
    to,
    subject,
    text: `Your code is ${code}. It expires in ${process.env.OTP_TTL_MINUTES || 10} minutes.`,
    html: `<p>Your code is <b style="font-size:18px">${code}</b>.</p><p>Expires in ${
      process.env.OTP_TTL_MINUTES || 10
    } minutes.</p>`,
  });
}

module.exports = { getTransport, sendOtpEmail };
