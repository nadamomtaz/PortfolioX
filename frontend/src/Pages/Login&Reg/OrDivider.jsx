export default function OrDivider({ label = "OR WITH EMAIL" }) {
  return (
    <div className="my-6 flex items-center gap-3">
      <span className="h-px flex-1 bg-line" />
      <span className="font-mono text-[10px] tracking-widest text-muted">{label}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}