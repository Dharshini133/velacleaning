const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendMail(to, subject, html) {
  if (!transporter) {
    // Dev fallback: prints mail in the terminal so you can test without SMTP
    console.log(`\n[MAIL - SMTP not configured] To: ${to}\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')}\n`);
    return;
  }
  await transporter.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html });
}

const wrap = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;padding:24px">
    <h2 style="color:#0f766e;margin-top:0">Vela Cleaning</h2>
    <h3>${title}</h3>${body}
    <p style="color:#64748b;font-size:12px;margin-top:24px">If you did not request this, please ignore this email.</p>
  </div>`;

exports.sendOtpMail = (to, otp) =>
  sendMail(to, 'Your Vela Cleaning verification code',
    wrap('Verify your email', `<p>Your OTP is:</p><p style="font-size:32px;letter-spacing:8px;font-weight:bold">${otp}</p><p>It expires in 5 minutes.</p>`));

exports.sendWelcomeMail = (to, name) =>
  sendMail(to, 'Welcome to Vela Cleaning', wrap(`Welcome, ${name}!`, '<p>Your account is verified. You can now book cleaning and maintenance services.</p>'));

exports.sendResetMail = (to, link) =>
  sendMail(to, 'Reset your Vela Cleaning password',
    wrap('Password reset', `<p>Click the button below to reset your password (valid for 15 minutes).</p><p><a href="${link}" style="background:#0f766e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Reset Password</a></p><p>${link}</p>`));

exports.sendAccountMail = (to, name, password) =>
  sendMail(to, 'Your Vela Cleaning employee account',
    wrap(`Hello ${name}`, `<p>The owner created an employee account for you.</p><p>Email: <b>${to}</b><br/>Temporary password: <b>${password}</b></p><p>Please change it after your first login.</p>`));
