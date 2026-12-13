import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPrefs, getRepos, savePrefs, startReview } from "./githubCoachApi";

const REVIEW_ROUTE = "/github-coach";
const FIRST_PAGE = 6; // أول دفعة
const NEXT_PAGE = 12; // كل مرة يضغط "Show more"
const MAX_SELECTED = 8; // نفس حد الـ backend

export default function useGitHubCoach() {
  const navigate = useNavigate();

  const [mode, setModeState] = useState("link"); // "connected" | "link"
  const [url, setUrlState] = useState("");
  const [lastLink, setLastLink] = useState(""); // آخر username/link اتجاب بنجاح
  const [connectedHandle, setConnectedHandle] = useState("");
  const [repos, setRepos] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [linkError, setLinkError] = useState("");
  const [ready, setReady] = useState(false);

  // رقم آخر طلب: بيمنع نتيجة قديمة تكتب فوق نتيجة جديدة
  const requestId = useRef(0);

  const resetList = () => {
    setRepos([]);
    setTotal(0);
    setHasMore(false);
    setLoaded(false);
    setSelected(new Set());
  };

  const loadFirstPage = useCallback(async (source, input, restoreIds = []) => {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    setLinkError("");

    try {
      const data = await getRepos({
        source,
        githubUrl: input,
        offset: 0,
        limit: FIRST_PAGE,
      });
      if (id !== requestId.current) return;

      setRepos(data.repos);
      setTotal(data.total);
      setHasMore(data.hasMore);
      setLoaded(true);
      if (source === "link") setLastLink(input);

      // لو في اختيارات محفوظة نرجعها، وإلا نختار أحدث ريبوهين
      setSelected(
        restoreIds.length > 0
          ? new Set(restoreIds)
          : new Set(data.repos.filter((r) => r.selectedByDefault).map((r) => r.id))
      );
    } catch (e) {
      if (id !== requestId.current) return;
      resetList();
      if (source === "link") setLinkError(e.message);
      else setError(e.message);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  // أول ما الصفحة تفتح: نرجّع اللي اتحفظ للمستخدم
  useEffect(() => {
    let cancelled = false;

    (async () => {
      let prefs = {};
      try {
        prefs = await getPrefs();
      } catch {
        // لو فشل، نكمل من غير بيانات محفوظة
      }
      if (cancelled) return;

      const handle = prefs.connectedHandle || "";
      const savedLink = prefs.githubInput || "";
      const savedIds = (prefs.selectedRepoIds || [])
        .map(Number)
        .filter(Number.isFinite);

      setConnectedHandle(handle);
      setLastLink(savedLink);
      setUrlState(savedLink);

      // "connected" متاح بس لو المستخدم داخل بـ GitHub
      const startMode = prefs.source === "link" || !handle ? "link" : "connected";
      setModeState(startMode);

      if (startMode === "connected") {
        await loadFirstPage("connected", "", savedIds);
      } else if (savedLink) {
        await loadFirstPage("link", savedLink, savedIds);
      } else {
        setLoading(false); // مفيش حاجة نعرضها: ينتظر المستخدم يكتب username
      }

      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [loadFirstPage]);

  // حفظ تلقائي: المصدر + اللينك + الريبوهات المختارة
  useEffect(() => {
    if (!ready || !loaded) return;
    const timer = setTimeout(() => {
      savePrefs({
        source: mode,
        githubInput: lastLink,
        selectedRepoIds: [...selected].map(String),
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [ready, loaded, mode, lastLink, selected]);

  const setUrl = useCallback((value) => {
    setUrlState(value);
    setLinkError("");
  }, []);

  const setMode = useCallback(
    (next) => {
      if (next === mode) return;
      if (next === "connected" && !connectedHandle) return;

      requestId.current += 1; // نلغي أي طلب شغال
      setModeState(next);
      setError("");
      setLinkError("");

      if (next === "connected") {
        loadFirstPage("connected", "");
      } else {
        resetList();
        setLoading(false);
        if (lastLink) {
          setUrlState(lastLink);
          loadFirstPage("link", lastLink);
        }
      }
    },
    [mode, connectedHandle, lastLink, loadFirstPage]
  );

  const loadFromLink = useCallback(() => {
    const input = url.trim();
    if (!input) return;
    loadFirstPage("link", input);
  }, [url, loadFirstPage]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    const id = requestId.current;
    setLoadingMore(true);
    setError("");

    try {
      const data = await getRepos({
        source: mode,
        githubUrl: mode === "link" ? lastLink : "",
        offset: repos.length,
        limit: NEXT_PAGE,
      });
      if (id !== requestId.current) return;

      setRepos((prev) => {
        const seen = new Set(prev.map((r) => r.id));
        return [...prev, ...data.repos.filter((r) => !seen.has(r.id))];
      });
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, mode, lastLink, repos.length]);

  const toggleRepo = useCallback(
    (id) => {
      if (!selected.has(id) && selected.size >= MAX_SELECTED) {
        setError(`You can review up to ${MAX_SELECTED} repositories at a time.`);
        return;
      }
      setError("");
      setSelected((prev) => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      });
    },
    [selected]
  );

  // أحدث 3 ريبوهات (الترتيب من الأحدث للأقدم)
  const selectBestMatches = useCallback(() => {
    setSelected(new Set(repos.slice(0, 3).map((r) => r.id)));
  }, [repos]);

  const submit = useCallback(async () => {
    setError("");

    if (mode === "link" && !lastLink) {
      setError("Enter a GitHub username or link and press Fetch first.");
      return;
    }

    setSubmitting(true);
    try {
      const { reviewId } = await startReview({
        source: mode,
        githubUrl: mode === "link" ? lastLink : null,
        includeProfile: true,
        repoIds: [...selected],
      });

      if (!reviewId) {
        throw new Error("Review ID was not returned from the server.");
      }

      navigate(`${REVIEW_ROUTE}/${reviewId}`, { state: { reviewId } });
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  }, [mode, lastLink, selected, navigate]);

  // اختيارات مش ظاهرة دلوقتي (في ريبوهات أبعد في القايمة)
  const visibleIds = new Set(repos.map((r) => r.id));
  const hiddenSelected = [...selected].filter((id) => !visibleIds.has(id)).length;

  return {
    mode,
    setMode,
    url,
    setUrl,
    connectedHandle,
    repos,
    total,
    hasMore,
    loadMore,
    loadingMore,
    selected,
    hiddenSelected,
    toggleRepo,
    selectBestMatches,
    loaded,
    loading,
    submitting,
    error,
    linkError,
    loadFromLink,
    submit,
    step: loaded ? 2 : 1,
  };
}