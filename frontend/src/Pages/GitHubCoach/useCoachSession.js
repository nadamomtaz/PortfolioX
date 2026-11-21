import { useCallback, useEffect, useState } from "react";
import { getMe, getRepos, getSession, sendMessage } from "./api";


export default function useCoachSession(repoId) {
  const [me, setMe] = useState(null); // { name, handle, avatar, credits: { left, total } }
  const [repos, setRepos] = useState([]);
  const [repo, setRepo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [readme, setReadme] = useState(null); // { suggested, diff }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([getMe(), getRepos(), getSession(repoId)])
      .then(([meData, reposData, session]) => {
        if (cancelled) return;
        setMe(meData);
        setRepos(reposData);
        setRepo(session.repo);
        setMessages(session.messages);
        setReadme(session.readme);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [repoId, reloadKey]);

  const send = useCallback(
    async ({ text, files }) => {
      // 1) نظهر رسالة اليوزر فوراً (optimistic) بملفاتها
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
        // 2) نبعت للباك ونستبدل الرسالة المؤقتة بالحقيقية
        const { userMessage, assistantMessage, readme: newReadme } =
          await sendMessage(repoId, { text, files });

        setMessages((m) => [
          ...m.filter((x) => x.id !== tempId),
          userMessage,
          assistantMessage,
        ]);
        // لو الباك عدّل اقتراح الـ README بعد الرد، بيبعته هنا (وإلا null)
        if (newReadme) setReadme(newReadme);
      } catch (e) {
        setMessages((m) =>
          m.map((x) =>
            x.id === tempId ? { ...x, pending: false, failed: true, error: e.message } : x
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