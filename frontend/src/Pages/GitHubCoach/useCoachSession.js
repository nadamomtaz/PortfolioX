import { useCallback, useEffect, useState } from "react";
import { getMe, getRepos, getSession, sendMessage } from "./api";

export default function useCoachSession(repoId) {
  const [me, setMe] = useState(null);
  const [repos, setRepos] = useState([]);
  const [repo, setRepo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [readme, setReadme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      getMe().catch(() => null),
      getRepos().catch(() => []),
      getSession(repoId).catch(() => null),
    ])
      .then(([meData, reposData, session]) => {
        if (cancelled) return;
        if (meData) setMe(meData);
        if (Array.isArray(reposData)) setRepos(reposData);
        if (session) {
          setRepo(session.repo || { id: repoId, name: repoId || "repository" });
          setMessages(Array.isArray(session.messages) ? session.messages : []);
          setReadme(session.readme || null);
        } else {
          setRepo({ id: repoId, name: repoId || "repository" });
        }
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
  }, [repoId, reloadKey]);

  const send = useCallback(
    async ({ text, files = [] }) => {
      const tempId = `temp-${Date.now()}`;
      const previews = files.map((f, i) => ({
        id: `${tempId}-${i}`,
        name: f.name,
        size: f.size,
        mimeType: f.type,
        type: f.type.startsWith("image/") ? "image" : "file",
        url: URL.createObjectURL(f),
      }));

      setMessages((m) => [
        ...m,
        {
          id: tempId,
          role: "user",
          content: text,
          attachments: previews,
          createdAt: new Date().toISOString(),
          pending: true,
        },
      ]);
      setSending(true);

      try {
        const { userMessage, assistantMessage, readme: newReadme } =
          await sendMessage(repoId, { text, files });

        setMessages((m) => [
          ...m.filter((x) => x.id !== tempId),
          ...(userMessage ? [userMessage] : []),
          ...(assistantMessage ? [assistantMessage] : []),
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
        previews.forEach((p) => URL.revokeObjectURL(p.url));
        setSending(false);
      }
    },
    [repoId]
  );

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { me, repos, repo, messages, readme, loading, error, sending, send, reload };
}