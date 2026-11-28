const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendVerificationOtp = async (email, otp) => {
  console.log('====================================');
  console.log(`Verification OTP for ${email}: ${otp}`);
  console.log('====================================');
};

module.exports = {
  generateOtp,
  sendVerificationOtp,
};