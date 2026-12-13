export const timeNow = (date = new Date()) =>
  date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// الرسايل المحفوظة في الداتابيز -> شكل رسايل الشات
export const toChatMessages = (saved) =>
  (Array.isArray(saved) ? saved : []).map((m) => ({
    id: crypto.randomUUID(),
    role: m.role,
    text: m.text,
    applied: m.applied || undefined,
    followUp: m.followUp || undefined,
    time: timeNow(new Date(m.createdAt)),
    attachments: [],
    ...(m.role === "user" ? { status: "sent" } : {}),
  }));

export const toSourceChips = ({ github, linkedin } = {}) =>
  [
    github && { id: "gh", label: `github.com/${github}`, status: "Imported", color: "bg-accent" },
    linkedin && { id: "li", label: linkedin, status: "Parsed", color: "bg-primary" },
  ].filter(Boolean);

export const emptyBuilder = {
  tabs: ["About", "Skills", "Projects", "Experience", "Education", "Contact"],
  quickReplies: [
    "Make my headline punchier",
    "Shorten my bio to 2 lines",
    "Reorder my projects by importance",
    "Rewrite my project descriptions more clearly",
  ],
};

export const welcomeMessage = () => ({
  id: "welcome",
  role: "ai",
  time: timeNow(),
  attachments: [],
  text: "Hi! Tell me about yourself and I will build your portfolio live: your name, role, skills, and one or two projects. You can also edit everything from the panel on the right.",
});

const withIds = (items) =>
  Array.isArray(items)
    ? items.map((x) => ({ ...x, id: x.id || crypto.randomUUID() }))
    : [];

export const withDefaults = (profile) => {
  const p = profile && typeof profile === "object" ? profile : {};
  return {
    avatar: p.avatar ?? "",
    name: p.name ?? "",
    title: p.title ?? "",
    headline: p.headline ?? "",
    availability: p.availability ?? "",
    bio: p.bio ?? "",
    skills: Array.isArray(p.skills) ? p.skills : [],
    projects: withIds(p.projects),
    experience: withIds(p.experience),
    education: withIds(p.education),
    contact: {
      email: "",
      github: "",
      linkedin: "",
      website: "",
      ...(p.contact && typeof p.contact === "object" ? p.contact : {}),
    },
  };
};