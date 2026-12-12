import { useCallback, useEffect, useState } from "react";
import { getMe, getReview, getSession, sendMessage } from "./api";

export default function useCoachSession(reviewId) {
  const [me, setMe] = useState(null);
  const [targets, setTargets] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [repo, setRepo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [readme, setReadme] = useState(null);
  const [vitality, setVitality] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // 1) بيانات الـ review وقايمة الأهداف
  useEffect(() => {
    let cancelled = false;
    setError(null);

    Promise.all([getMe().catch(() => null), getReview(reviewId)])
      .then(([meData, data]) => {
        if (cancelled) return;
        if (meData) setMe(meData);
        const list = data.targets || [];
        setTargets(list);
        setActiveId((prev) =>
          prev && list.some((t) => t.id === prev) ? prev : list[0]?.id ?? null
        );
        if (list.length === 0) setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e?.message || "Failed to load the review");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reviewId, reloadKey]);

  // 2) جلسة الهدف المفتوح (أول مرة بيتحلل بالـ AI)
  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;

    setLoading(true);
    setError(null);
    setMessages([]);
    setReadme(null);
    setVitality([]);

    getSession(reviewId, activeId)
      .then((s) => {
        if (cancelled) return;
        setRepo(s.repo);
        setMessages(s.messages || []);
        setReadme(s.readme || null);
        setVitality(s.vitality || []);
        setTargets((prev) =>
          prev.map((t) =>
            t.id === activeId
              ? { ...t, status: s.repo.status, issuesCount: s.repo.issuesCount }
              : t
          )
        );
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || "Failed to load session");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reviewId, activeId, reloadKey]);

  const send = useCallback(
    async ({ text }) => {
      if (!activeId || !text) return;
      const tempId = `temp-${Date.now()}`;

      setMessages((m) => [
        ...m,
        {
          id: tempId,
          role: "user",
          content: text,
          attachments: [],
          createdAt: new Date().toISOString(),
          pending: true,
        },
      ]);
      setSending(true);

      try {
        const { userMessage, assistantMessage, readme: newReadme } =
          await sendMessage(reviewId, activeId, { text });

        setMessages((m) => [
          ...m.filter((x) => x.id !== tempId),
          userMessage,
          assistantMessage,
        ]);
        if (newReadme) setReadme(newReadme);
      } catch (e) {
        setMessages((m) =>
          m.map((x) =>
            x.id === tempId
              ? { ...x, pending: false, failed: true, error: e?.message || "Failed to send" }
              : x
          )
        );
      } finally {
        setSending(false);
      }
    },
    [reviewId, activeId]
  );

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    me,
    targets,
    activeId,
    selectTarget: setActiveId,
    repo,
    messages,
    readme,
    vitality,
    loading,
    error,
    sending,
    send,
    reload,
  };
}