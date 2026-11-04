import AuthNavbar from "./AuthNavbar";
import { LockIcon } from "./icons";

export default function AuthLayout({ navbar, hero, children }) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-main text-content lg:grid-cols-2">
      {/* الشمال */}
      <section className="flex flex-col border-line lg:border-r">
        <AuthNavbar {...navbar} />

        <div className="flex flex-1 items-center px-8 pb-16 lg:px-12">{hero}</div>

        <p className="flex items-center gap-2 px-8 pb-8 text-xs text-muted lg:px-12">
          <LockIcon />
          Public data only. We never change your GitHub.
        </p>
      </section>

      {/* اليمين */}
      <section className="flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </div>
  );
}