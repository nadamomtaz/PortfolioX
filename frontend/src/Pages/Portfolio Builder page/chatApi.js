const USE_MOCK = true; 
const API_URL = "/api/chat";

export async function sendChatMessage({ text, attachments, profile, signal }) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 1400));
    return {
      reply: "Got it! I updated the hero section based on your message.",
      applied: "Applied to Canvas: Hero",
      followUp: "Want me to adjust the projects order next?",
    };
  }

  const form = new FormData();
  form.append("text", text);
  form.append("context", JSON.stringify({ profile }));
  form.append("links", JSON.stringify(attachments.filter((a) => a.type === "link").map((a) => a.url)));

  attachments.forEach((a) => {
    if (a.type === "folder") a.files.forEach((f) => form.append("files", f, f.webkitRelativePath));
    else if (a.file) form.append("files", a.file, a.name);
  });

  const res = await fetch(API_URL, { method: "POST", body: form, signal });
  if (!res.ok) throw new Error(`Chat request failed (${res.status})`);
  return res.json();
}