const nodemailer = require('nodemailer');

function getMailConfig() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = process.env.SMTP_PASS || '';
  const from = (process.env.MAIL_FROM || '').trim() || (user ? `ShopEase <${user}>` : '');
  return { host, port, secure, user, pass, from };
}

function isMailConfigured() {
  const { host, user, pass } = getMailConfig();
  return Boolean(host && user && pass);
}

async function sendMail({ to, subject, html, text }) {
  if (!isMailConfigured()) {
    throw new Error('Email service is not configured (missing SMTP_HOST, SMTP_USER, or SMTP_PASS).');
  }

  const { host, port, secure, user, pass, from } = getMailConfig();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });

  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html
  });
}

module.exports = { isMailConfigured, sendMail };
