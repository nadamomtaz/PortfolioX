import { Link } from "react-router-dom";
import CreditRing from "./CreditRing";
import { ArrowUpRightIcon } from "./icons";

export default function PlanQuotaCard({ credits }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-8">
      <div className="flex items-center justify-between">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted">
          Plan Quota
        </h3>
        <span className="text-sm text-accent">{credits.plan}</span>
      </div>

      <div className="mt-8 flex items-center gap-5">
        <CreditRing left={credits.left} total={credits.total} />
        <div>
          <p className="text-lg font-medium">
            {credits.left} of {credits.total} Credits Left
          </p>
          <p className="mt-1 text-sm text-muted">
            Refreshes {credits.resetsIn}. Generates instant README feedback and multi-page layouts.
          </p>
        </div>
      </div>

      {credits.canUpgrade && (
        <Link
          to="/pricing"
          className="mt-8 inline-flex items-center gap-2 text-sm text-primary transition hover:underline"
        >
          Upgrade to Pro for unlimited scans <ArrowUpRightIcon width={14} height={14} />
        </Link>
      )}
    </section>
  );
}