const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { generateOtp, sendVerificationOtp } = require('../utils/sendEmail');

const OTP_TTL_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 180 * 1000;
const MAX_ATTEMPTS = 5;

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const hashOtp = (code) =>
  crypto.createHash('sha256').update(String(code)).digest('hex');

const publicUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  age: user.age,
  isVerified: user.isVerified,
  avatar: user.avatar,
  githubUsername: user.githubUsername,
  credits: user.credits,
  plan: user.plan,
});

const fail = (res, status, message, extra = {}) =>
  res.status(status).json({ success: false, message, ...extra });

// بيولّد OTP ويحفظه مهشّر ويبعته. بيحترم فترة الانتظار 180 ثانية
const issueOtp = async (user) => {
  if (user.otpLastSentAt) {
    const waitSeconds = Math.ceil(
      (user.otpLastSentAt.getTime() + COOLDOWN_MS - Date.now()) / 1000
    );
    if (waitSeconds > 0) return { sent: false, waitSeconds };
  }

  const code = generateOtp();
  user.otpCode = hashOtp(code);
  user.otpExpires = new Date(Date.now() + OTP_TTL_MS);
  user.otpAttempts = 0;
  user.otpLastSentAt = new Date();
  await user.save();

  await sendVerificationOtp(user.email, code);
  return { sent: true };
};

const register = async (req, res) => {
  try {
    const { fullName, age, email, password } = req.body;

    if (!fullName || !email || !password) {
      return fail(res, 400, 'Full name, email, and password are required');
    }
    if (password.length < 8) {
      return fail(res, 400, 'Password must be at least 8 characters');
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (user && user.isVerified) {
      return fail(res, 409, 'Email is already registered. Please log in.');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const parsedAge = age !== undefined && age !== '' ? Number(age) : undefined;

    if (user) {
      user.fullName = fullName.trim();
      user.age = parsedAge;
      user.password = hashedPassword;
    } else {
      user = new User({
        fullName: fullName.trim(),
        age: parsedAge,
        email: normalizedEmail,
        password: hashedPassword,
        isVerified: false,
      });
    }

    await issueOtp(user);

    return res.status(201).json({
      success: true,
      email: user.email,
      message: 'Verification code sent to your email.',
    });
  } catch (error) {
    console.error('Register error:', error);
    return fail(res, 500, 'Server error during registration');
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, otp, code } = req.body;
    const providedOtp = (otp || code || '').toString().trim();

    if (!email || !providedOtp) {
      return fail(res, 400, 'Email and verification code are required');
    }

    const invalid = 'Invalid or expired verification code.';
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) return fail(res, 400, invalid);
    if (user.isVerified) {
      return fail(res, 400, 'Email already verified. Please log in.');
    }
    if (!user.otpCode || !user.otpExpires || user.otpExpires < new Date()) {
      return fail(res, 400, invalid);
    }
    if (user.otpAttempts >= MAX_ATTEMPTS) {
      return fail(res, 429, 'Too many attempts. Please request a new code.');
    }
    if (user.otpCode !== hashOtp(providedOtp)) {
      user.otpAttempts += 1;
      await user.save();
      return fail(res, 400, invalid);
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      token: generateToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    console.error('Verify email error:', error);
    return fail(res, 500, 'Server error during email verification');
  }
};

const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return fail(res, 400, 'Email is required');

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || user.isVerified) {
      return fail(res, 400, 'Could not resend verification code.');
    }

    const result = await issueOtp(user);
    if (!result.sent) {
      return fail(
        res,
        429,
        `Please wait ${result.waitSeconds}s before requesting a new code.`
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Verification code resent successfully',
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return fail(res, 500, 'Server error while resending code');
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return fail(res, 400, 'Email and password are required');
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password');
    if (user && !user.password) {
  return fail(
    res,
    400,
    'This account uses Google or GitHub login. Please use that button.'
  );
    }
    const isMatch = user && (await bcrypt.compare(password, user.password));
    if (!isMatch) return fail(res, 401, 'Invalid email or password');

    if (!user.isVerified) {
      await issueOtp(user); // لو لسه في فترة الانتظار مش هيبعت جديد
      return fail(res, 403, 'Please verify your email first.', {
        needsVerification: true,
        email: user.email,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token: generateToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    return fail(res, 500, 'Server error during login');
  }
};

const getMe = async (req, res) => {
  return res.status(200).json({ success: true, user: publicUser(req.user) });
};

module.exports = { register, verifyEmail, resendOtp, login, getMe };