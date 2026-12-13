const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const STATE_COOKIE = 'oauth_state';

const backendUrl = () => process.env.BACKEND_URL || 'http://localhost:5000';
const frontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:5173';

// ---------- helpers ----------

const readCookie = (req, name) => {
  const part = (req.headers.cookie || '')
    .split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
};

const redirectError = (res, message) =>
  res.redirect(`${frontendUrl()}/login?error=${encodeURIComponent(message)}`);

// state = حماية من CSRF
const startFlow = (res, buildUrl) => {
  const state = crypto.randomBytes(16).toString('hex');
  res.cookie(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 10 * 60 * 1000,
  });
  res.redirect(buildUrl(state));
};

const checkState = (req, res) => {
  const expected = readCookie(req, STATE_COOKIE);
  res.clearCookie(STATE_COOKIE);
  return Boolean(expected) && expected === req.query.state;
};

const finish = (res, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
  // # (fragment) عشان الـ token ما يتسجلش في logs
  res.redirect(`${frontendUrl()}/auth/callback#token=${token}`);
};

// ---------- find or create user ----------

const findOrCreateUser = async ({
  provider,
  providerId,
  email,
  name,
  avatar,
  githubUsername,
}) => {
  const idField = provider === 'google' ? 'googleId' : 'githubId';
  const normalizedEmail = email.toLowerCase().trim();

  let user = await User.findOne({ [idField]: providerId });
  if (!user) {
    user = await User.findOne({ email: normalizedEmail });

    // حساب قديم ما اتأكدش بالـ OTP: نمسحه ونبدأ من جديد
    if (user && !user.isVerified) {
      await User.deleteOne({ _id: user._id });
      user = null;
    }
  }

  // حساب موجود: نربطه بالـ provider
  if (user) {
    user[idField] = providerId;
    if (!user.avatar && avatar) user.avatar = avatar;
    if (!user.githubUsername && githubUsername) {
      user.githubUsername = githubUsername;
    }
    await user.save();
    return user;
  }

  // مستخدم جديد
  return User.create({
    fullName: name || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    isVerified: true,
    [idField]: providerId,
    avatar: avatar || '',
    githubUsername: githubUsername || '',
  });
};

// ---------- Google ----------

const googleStart = (req, res) => {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return redirectError(res, 'Google login is not set up yet.');
  }
  startFlow(
    res,
    (state) =>
      'https://accounts.google.com/o/oauth2/v2/auth?' +
      new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: `${backendUrl()}/api/auth/google/callback`,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
      })
  );
};

const googleCallback = async (req, res) => {
  try {
    if (!checkState(req, res)) {
      return redirectError(res, 'Login session expired. Please try again.');
    }
    if (req.query.error || !req.query.code) {
      return redirectError(res, 'Google login was cancelled.');
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(req.query.code),
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${backendUrl()}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(`Google token error: ${JSON.stringify(tokenData)}`);
    }

    const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const info = await infoRes.json();

    if (!info.email || info.email_verified !== true) {
      return redirectError(res, 'Your Google email is not verified.');
    }

    const user = await findOrCreateUser({
      provider: 'google',
      providerId: info.sub,
      email: info.email,
      name: info.name,
      avatar: info.picture,
    });
    return finish(res, user);
  } catch (error) {
    console.error('Google login error:', error);
    return redirectError(res, 'Google login failed. Please try again.');
  }
};

// ---------- GitHub ----------

const githubStart = (req, res) => {
  const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET } = process.env;
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
    return redirectError(res, 'GitHub login is not set up yet.');
  }
  startFlow(
    res,
    (state) =>
      'https://github.com/login/oauth/authorize?' +
      new URLSearchParams({
        client_id: GITHUB_CLIENT_ID,
        redirect_uri: `${backendUrl()}/api/auth/github/callback`,
        scope: 'read:user user:email',
        state,
      })
  );
};

const githubCallback = async (req, res) => {
  try {
    if (!checkState(req, res)) {
      return redirectError(res, 'Login session expired. Please try again.');
    }
    if (req.query.error || !req.query.code) {
      return redirectError(res, 'GitHub login was cancelled.');
    }

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code: String(req.query.code),
        redirect_uri: `${backendUrl()}/api/auth/github/callback`,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error(`GitHub token error: ${JSON.stringify(tokenData)}`);
    }

    const gh = (path) =>
      fetch(`https://api.github.com${path}`, {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'PortfolioX',
        },
      }).then((r) => r.json());

    const profile = await gh('/user');
    const emails = await gh('/user/emails');

    // الإيميل في GitHub ممكن يكون private، فبنجيبه من /user/emails
    const best = Array.isArray(emails)
      ? emails.find((e) => e.primary && e.verified) ||
        emails.find((e) => e.verified)
      : null;

    if (!profile.id || !best) {
      return redirectError(res, 'Your GitHub account has no verified email.');
    }

    const user = await findOrCreateUser({
      provider: 'github',
      providerId: String(profile.id),
      email: best.email,
      name: profile.name || profile.login,
      avatar: profile.avatar_url,
      githubUsername: profile.login,
    });
    return finish(res, user);
  } catch (error) {
    console.error('GitHub login error:', error);
    return redirectError(res, 'GitHub login failed. Please try again.');
  }
};

module.exports = { googleStart, googleCallback, githubStart, githubCallback };