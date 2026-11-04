import { ArrowIcon } from "./icons";

export default function SubmitButton({ children, ...props }) {
  return (
    <button
      type="submit"
      {...props}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-medium text-white shadow-lg shadow-primary/30 transition hover:brightness-110"
    >
      {children} <ArrowIcon />
    </button>
  );
}