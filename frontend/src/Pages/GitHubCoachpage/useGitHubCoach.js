import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRepos, SAMPLE_REPOS, startReview } from "./githubCoachApi";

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
  const [isSample, setIsSample] = useState(false);

  const applyResult = useCallback((data) => {
    const list = Array.isArray(data?.repos) ? data.repos : [];
    setRepos(list);
    setSelected(
      new Set(list.filter((r) => r.selectedByDefault).map((r) => r.id))
    );
    setIsSample(Boolean(data?.isSample));
    setLoaded(true);
  }, []);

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
        setConnectedHandle(data?.handle || "");
        applyResult(data);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [mode, applyResult]);

  const loadFromLink = useCallback(async () => {
    if (!url.trim()) return;
    setError("");
    setLoading(true);
    try {
      const result = await getRepos({ source: "link", githubUrl: url.trim() });
      applyResult(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [url, applyResult]);

  const toggleRepo = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const selectBestMatches = useCallback(() => {
    const best = repos.slice(0, 3).map((r) => r.id);
    setSelected(new Set(best));
  }, [repos]);

  const loadSampleData = useCallback(() => {
    applyResult({
      handle: connectedHandle || "sample-user",
      repos: SAMPLE_REPOS,
      isSample: true,
    });
  }, [applyResult, connectedHandle]);

  const submit = useCallback(async () => {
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
  }, [mode, url, selected, navigate]);

  return {
    mode,
    setMode,
    url,
    setUrl,
    connectedHandle,
    repos,
    selected,
    toggleRepo,
    selectBestMatches,
    loadSampleData,
    loaded,
    loading,
    submitting,
    error,
    isSample,
    loadFromLink,
    submit,
    step: loaded ? 2 : 1,
  };
}