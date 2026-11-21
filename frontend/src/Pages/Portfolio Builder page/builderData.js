export const sampleCanvasCode = `function App() {
  const skills = ["C#", ".NET 8", "PostgreSQL", "Docker", "Redis"];
  return (
    <div className="min-h-screen bg-white px-10 py-12 font-serif text-slate-900">
      <p className="font-mono text-sm uppercase tracking-widest text-violet-600">Software Engineer</p>
      <h1 className="mt-6 text-5xl leading-tight">
        Hi, I'm <span className="font-semibold text-violet-600">Omar Hassan</span> — backend developer
        building <em className="text-violet-600">reliable APIs</em>.
      </h1>
      <div className="mt-8 flex flex-wrap gap-3">
        {skills.map((s) => (
          <span key={s} className="rounded-lg bg-slate-100 px-4 py-2">{s}</span>
        ))}
      </div>
    </div>
  );
}`;

export const mockBuilder = {
  version: "v1.4",
  sources: [
    { id: "gh", label: "github.com/omar-hassan", status: "Synced 12m ago", color: "bg-accent" },
    { id: "li", label: "Linkedin-profile.pdf", status: "Parsed", color: "bg-primary" },
  ],
  site: { url: "https://omarhassan.dev" },
  tabs: ["Skills", "Projects", "Experience", "Education", "Contact"],
  quickReplies: [
    "Yes, keep Booking API first",
    "Add 99.9% uptime metric",
    "Shorten bio to 2 lines",
    "Toggle Dark Minimalist Theme",
  ],
  chat: [
    {
      id: "1", role: "ai", time: "10:42 AM", attachments: [],
      text: "I synthesized your top 3 C# & Python repositories alongside your LinkedIn profile. I drafted an API-first backend narrative. What would you like to refine?",
    },
    {
      id: "2", role: "user", time: "10:44 AM", status: "sent", attachments: [],
      text: "Make the intro punchier and emphasize my Docker and Swagger microservices experience.",
    },
    {
      id: "3", role: "ai", time: "Just now", attachments: [],
      text: "Done! Headline rewritten to spotlight high-throughput REST APIs and containerization.",
      applied: "Applied to Canvas: Hero + Badges",
      followUp: "Should Booking API remain first in Selected Work?",
    },
  ],
  profile: {
    skills: [".NET 8", "C#", "PostgreSQL", "Docker", "Redis", "RabbitMQ"],
    projects: [
      { id: "p1", title: "Healthcare Booking API", period: "2024 — 2025", link: "", description: "High-concurrency patient scheduling service." },
      { id: "p2", title: "Inventory Service", period: "2023 — 2024", link: "", description: "Event-driven microservices with RabbitMQ." },
    ],
    experience: [],
    education: [],
    contact: { email: "", github: "", linkedin: "", website: "" },
  },
  canvasCode: sampleCanvasCode,
};