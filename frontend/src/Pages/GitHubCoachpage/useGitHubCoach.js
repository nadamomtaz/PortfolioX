import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRepos, startReview } from "./githubCoachApi";

// غيّر المسار ده لو صفحة النتيجة عندك مختلفة
const REVIEW_ROUTE = "/github-coach";
export default function useGitHubCoach() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("connected"); // "connected" | "link"
  const [url, setUrl] = useState("");
  const [connectedHandle, setConnectedHandle] = useState("");
  const [repos, setRepos] = useState([]);
  const [selected, setSelected] = useState(() => new Set());
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyResult = (data) => {
    setRepos(data.repos);
    setSelected(new Set(data.repos.filter((r) => r.selectedByDefault).map((r) => r.id)));
    setLoaded(true);
  };

  // لما المود يتغير: connected بيحمّل لوحده، link بيفضّي لحد ما يدوس Load
  useEffect(() => {
    let cancelled = false;
    setError("");

    if (mode === "link") {
      setRepos([]);
      setSelected(new Set());
      setLoaded(false);
      return;
    }

    setLoading(true);
    getRepos({ source: "connected" })
      .then((data) => {
        if (cancelled) return;
        setConnectedHandle(data.handle);
        applyResult(data);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [mode]);

  const loadFromLink = useCallback(async () => {
    if (!url.trim()) return;
    setError("");
    setLoading(true);
    try {
      applyResult(await getRepos({ source: "link", githubUrl: url.trim() }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [url]);

  const toggleRepo = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

const submit = async () => {
  setError("");
  setSubmitting(true);

  try {
    const { reviewId } = await startReview({
      source: mode,
      githubUrl: mode === "link" ? url.trim() : null,
      includeProfile: true,
      repoIds: [...selected],
    });

    if (!reviewId) {
      throw new Error("Review ID was not returned from the server.");
    }

    navigate(`${REVIEW_ROUTE}/${reviewId}`, {
      state: { reviewId },
    });

  } catch (e) {
    setError(e.message);
    setSubmitting(false);
  }
};

  return {
    mode, setMode, url, setUrl, connectedHandle,
    repos, selected, toggleRepo,
    loaded, loading, submitting, error,
    loadFromLink, submit,
    // step 1 = اختيار المصدر، step 2 = اختيار الريبوهات
    step: loaded ? 2 : 1,
  };
}