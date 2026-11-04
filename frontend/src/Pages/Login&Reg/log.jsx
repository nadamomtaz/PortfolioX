import AuthLayout from "./AuthLayout";
import LogHero from "./LogHero";
import LogForm from "./LogForm";

export default function Log() {
  return (
    <AuthLayout
      navbar={{ text: "New here?", linkLabel: "Sign up", to: "/register" }}
      hero={<LogHero />}
    >
      <LogForm />
    </AuthLayout>
  );
}