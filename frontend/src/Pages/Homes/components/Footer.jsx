export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-muted">
        <p>
          <span className="font-semibold text-content">PortfolioX</span>
          <span className="ml-3">Portfolios for developers</span>
        </p>

        <div className="flex items-center gap-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-content"
          >
            GitHub ↗
          </a>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}