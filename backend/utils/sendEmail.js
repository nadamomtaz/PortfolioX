const nodemailer = require('nodemailer');

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const sendVerificationOtp = async (email, otp) => {
  // Dev mode: لو مفيش إعدادات إيميل، الكود بيظهر في الترمينال
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('====================================');
    console.log(`Verification OTP for ${email}: ${otp}`);
    console.log('====================================');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: `"PortfolioX" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your PortfolioX verification code',
    text: `Your verification code is ${otp}. It expires in 10 minutes.`,
    html: `<div style="font-family:Arial,sans-serif">
      <h2>Verify your email</h2>
      <p>Your PortfolioX verification code is:</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:bold">${otp}</p>
      <p>It expires in 10 minutes.</p>
    </div>`,
  });
};

module.exports = { generateOtp, sendVerificationOtp };