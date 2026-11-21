import { useEffect, useMemo, useRef, useState } from "react";

const buildDoc = (code) => {
  const clean = code
    .replace(/^\s*import[^;]+;?\s*$/gm, "") // نشيل أي imports
    .replace(/export\s+default\s+function\s+App/, "function App")
    .replace(/export\s+default\s+App\s*;?/, "")
    .replace(/<\/script/gi, "<\\/script");

  return `<!doctype html>
<html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
<style>body{margin:0;background:#fff}</style></head>
<body><div id="root"></div>
<script>
  const send = (m) => parent.postMessage(m, "*");
  window.onerror = (msg) => send({ type: "canvas-error", message: String(msg) });
</script>
<script type="text/babel" data-presets="react">
const { useState, useEffect, useRef, useMemo } = React;
${clean}
try {
  ReactDOM.createRoot(document.getElementById("root")).render(<App />);
  new ResizeObserver(() =>
    send({ type: "canvas-height", height: document.documentElement.scrollHeight })
  ).observe(document.body);
} catch (e) { send({ type: "canvas-error", message: String(e) }); }
</script></body></html>`;
};

export default function LiveCanvas({ code, zoom, device }) {
  const frameRef = useRef(null);
  const [height, setHeight] = useState(800);
  const [error, setError] = useState("");
  const doc = useMemo(() => (code ? buildDoc(code) : ""), [code]);

  useEffect(() => {
    setError("");
    const onMessage = (e) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === "canvas-height") setHeight(e.data.height);
      if (e.data?.type === "canvas-error") setError(e.data.message);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [doc]);

  if (!code) {
    return (
      <div className="mx-auto mt-24 max-w-sm text-center text-muted">
        Your portfolio will appear here once the AI generates it.
      </div>
    );
  }

  return (
    <div
      style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}
      className={`mx-auto transition-all ${device === "mobile" ? "w-[390px]" : "w-full max-w-5xl"}`}
    >
      {error && (
        <div className="mb-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          Canvas error: {error}
        </div>
      )}
      <div className="overflow-hidden rounded-3xl shadow-2xl shadow-black/40">
        <iframe
          ref={frameRef}
          title="Portfolio canvas"
          srcDoc={doc}
          sandbox="allow-scripts"
          className="block w-full bg-white"
          style={{ height }}
        />
      </div>
    </div>
  );
}