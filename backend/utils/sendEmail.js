const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendVerificationOtp = async (email, otp) => {
  // في مرحلة التطوير نطبع الكود في الـ Terminal لتسهيل الاختبار
  console.log('====================================');
  console.log(`Verification OTP for ${email}: ${otp}`);
  console.log('====================================');
};

module.exports = {
  generateOtp,
  sendVerificationOtp,
};