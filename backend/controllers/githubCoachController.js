const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  "C++": "#f34b7d",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  PHP: "#4F5D95",
  Dart: "#00B4AB",
  C: "#555555",
};

function extractHandle({ source, url, githubUrl, username }) {
  const rawInput = (url || githubUrl || username || "").toString().trim();

  if (rawInput) {
    const cleaned = rawInput
      .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
      .replace(/\/+$/, "")
      .split("/")[0]
      .trim();
    if (cleaned) return cleaned;
  }

  if (source === "connected") {
    return "octocat";
  }

  return "octocat";
}

async function checkReadmeStatus(handle, repoName) {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(handle)}/${encodeURIComponent(repoName)}/readme`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "PortfolioX-GitHub-Coach",
        },
      }
    );

    if (res.status === 404) return "none";
    if (!res.ok) return "short";

    const data = await res.json();
    const size = Number(data.size || 0);
    if (size >= 1500) return "ok";
    if (size >= 300) return "short";
    return "title_only";
  } catch {
    return "short";
  }
}

exports.getRepos = async (req, res) => {
  try {
    const handle = extractHandle(req.query);

    const ghRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(handle)}/repos?per_page=12&sort=updated`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "PortfolioX-GitHub-Coach",
        },
      }
    );

    if (ghRes.status === 404) {
      return res.status(404).json({
        success: false,
        message: `GitHub user "${handle}" was not found.`,
      });
    }

    if (!ghRes.ok) {
      const errData = await ghRes.json().catch(() => ({}));
      return res.status(ghRes.status).json({
        success: false,
        message: errData.message || "Failed to fetch repositories from GitHub.",
      });
    }

    const ghRepos = await ghRes.json();
    const publicRepos = Array.isArray(ghRepos)
      ? ghRepos.filter((r) => !r.fork).slice(0, 8)
      : [];

    const repos = await Promise.all(
      publicRepos.map(async (repo, index) => {
        const readmeStatus = await checkReadmeStatus(handle, repo.name);
        const hasDescription = Boolean(repo.description && repo.description.trim());
        const language = repo.language || "Other";

        return {
          id: repo.id || index + 1,
          name: repo.name,
          description: repo.description || "",
          htmlUrl: repo.html_url,
          stars: repo.stargazers_count || 0,
          language,
          languageColor: LANGUAGE_COLORS[language] || "#8b5cf6",
          readmeStatus,
          hasDescription,
          selectedByDefault: index < 2,
        };
      })
    );

    return res.json({
      success: true,
      handle,
      repos,
    });
  } catch (error) {
    console.error("GitHub Coach getRepos error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while loading GitHub repositories.",
    });
  }
};

exports.startReview = async (req, res) => {
  try {
    const payload = req.body || {};
    const selectedRepos = Array.isArray(payload.repos)
      ? payload.repos
      : Array.isArray(payload.selectedRepos)
      ? payload.selectedRepos
      : [];

    const reviewId = `rev_${Date.now()}`;

    return res.status(201).json({
      success: true,
      reviewId,
      analyzedCount: selectedRepos.length,
      summary: "Repository README & profile diagnostics generated.",
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("GitHub Coach startReview error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to start repository review.",
    });
  }
};