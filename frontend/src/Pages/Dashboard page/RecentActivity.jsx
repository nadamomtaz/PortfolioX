import { Link } from "react-router-dom";
import { HistoryIcon, LayoutIcon, TerminalIcon } from "./icons";

const typeIcon = { portfolio: LayoutIcon, readme: TerminalIcon };

export default function RecentActivity({ items, system }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-8">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest">
          <HistoryIcon className="text-primary" /> Recent Activity & Drafts
        </h3>
        <Link to="/activity" className="text-sm text-muted transition hover:text-content">
          View all logs
        </Link>
      </div>

      {items.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const Icon = typeIcon[item.type] ?? LayoutIcon;
            return (
              <Link
                key={item.id}
                to={item.to}
                className="flex items-start justify-between gap-3 rounded-2xl bg-main p-5 transition hover:ring-1 hover:ring-primary/50"
              >
                <div className="flex items-start gap-3">
                  <Icon className="mt-0.5 text-accent" width={20} height={20} />
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">{item.subtitle}</p>
                  </div>
                </div>
                <span className="whitespace-nowrap text-xs text-muted">{item.time}</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="mt-6 rounded-2xl bg-main p-6 text-center text-sm text-muted">
          No activity yet.
        </p>
      )}

      {system && (
        <div className="mt-6 flex items-center justify-between gap-4 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${system.online ? "bg-accent" : "bg-red-500"}`} />
            {system.message}
          </span>
          <span className="whitespace-nowrap">Sync ID: {system.syncId}</span>
        </div>
      )}
    </section>
  );
}