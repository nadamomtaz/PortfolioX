const crypto = require('crypto');
const { logActivity } = require('./activity');

const str = (value, max) => String(value ?? '').trim().slice(0, max);
const list = (value, limit) => (Array.isArray(value) ? value.slice(0, limit) : []);
const strings = (value, limit, max) => [
  ...new Set(list(value, limit).map((s) => str(s, max)).filter(Boolean)),
];
const idOf = (item) => str(item?.id, 60) || crypto.randomUUID();

const AVATAR_REGEX =
  /^(https:\/\/avatars\.githubusercontent\.com\/[\w\-./?=&]+|https:\/\/github\.com\/[\w-]+\.png(\?size=\d+)?|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/;
const avatarOf = (value) =>
  typeof value === 'string' && value.length <= 300000 && AVATAR_REGEX.test(value)
    ? value
    : '';

const SECTION_LABELS = {
  avatar: 'Photo',
  name: 'Name',
  title: 'Title',
  headline: 'Headline',
  availability: 'Availability',
  bio: 'Bio',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  education: 'Education',
  contact: 'Contact',
};

// بينضّف أي بيانات جاية من الفرونت أو من الـ AI قبل ما تتحفظ
const sanitizeProfile = (input) => {
  const p = input && typeof input === 'object' ? input : {};
  const contact = p.contact && typeof p.contact === 'object' ? p.contact : {};

  return {
    avatar: avatarOf(p.avatar),
    name: str(p.name, 100),
    title: str(p.title, 100),
    headline: str(p.headline, 220),
    availability: str(p.availability, 100),
    bio: str(p.bio, 1200),
    skills: strings(p.skills, 40, 40),
    projects: list(p.projects, 100)
      .map((x) => ({
        id: idOf(x),
        title: str(x?.title, 120),
        subtitle: str(x?.subtitle, 160),
        period: str(x?.period, 60),
        link: str(x?.link, 300),
        description: str(x?.description, 900),
        stack: strings(x?.stack, 12, 40),
      }))
      .filter((x) => x.title),
    experience: list(p.experience, 12)
      .map((x) => ({
        id: idOf(x),
        title: str(x?.title, 120),
        company: str(x?.company, 120),
        period: str(x?.period, 60),
        description: str(x?.description, 900),
      }))
      .filter((x) => x.title),
    education: list(p.education, 8)
      .map((x) => ({
        id: idOf(x),
        title: str(x?.title, 120),
        degree: str(x?.degree, 120),
        period: str(x?.period, 60),
      }))
      .filter((x) => x.title),
    contact: {
      email: str(contact.email, 120),
      github: str(contact.github, 200),
      linkedin: str(contact.linkedin, 200),
      website: str(contact.website, 200),
    },
  };
};

// الـ AI بيرجّع العناصر من غير id، فبنرجّع الـ id القديم لو العنوان هو هو
const keepIds = (nextList, prevList) => {
  const byTitle = new Map(prevList.map((x) => [x.title.toLowerCase(), x.id]));
  return nextList.map((x) => ({
    ...x,
    id: byTitle.get(x.title.toLowerCase()) || x.id,
  }));
};

const changedSections = (prev, next) =>
  Object.keys(SECTION_LABELS).filter(
    (key) => JSON.stringify(prev[key]) !== JSON.stringify(next[key])
  );

const logPortfolioActivity = (user, profile, revision) =>
  logActivity(user._id, {
    type: 'portfolio',
    title: `${profile.name || user.fullName} Portfolio`,
    subtitle: `Draft v1.${revision} • ${profile.projects.length} projects`,
    refId: 'portfolio',
  });

module.exports = {
  SECTION_LABELS,
  sanitizeProfile,
  keepIds,
  changedSections,
  logPortfolioActivity,
};