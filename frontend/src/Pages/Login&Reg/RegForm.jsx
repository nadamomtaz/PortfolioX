import SocialButtons from "./SocialButtons";
import OrDivider from "./OrDivider";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";

export default function RegForm() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: register API
  };

  return (
    <div>
      <h2 className="mb-6 font-serif text-4xl">Create your account.</h2>

      <SocialButtons variant="row" />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-[1fr_80px] gap-3">
          <FormField label="Full name" type="text" placeholder="Your name" />
          <FormField label="Age" type="number" placeholder="22" min="1" />
        </div>

        <FormField label="Email" type="email" placeholder="you@example.com" />

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Password" type="password" placeholder="8+ characters" minLength={8} />
          <FormField label="Confirm password" type="password" placeholder="Type it again" />
        </div>

        <SubmitButton>Create account</SubmitButton>
      </form>

      <p className="mt-5 text-center text-[11px] text-muted">
        By creating an account you agree to the{" "}
        <a href="/terms" className="text-content underline">Terms</a> and{" "}
        <a href="/privacy" className="text-content underline">Privacy Policy</a>.
      </p>
    </div>
  );
}