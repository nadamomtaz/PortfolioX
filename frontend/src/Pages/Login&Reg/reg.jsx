import AuthLayout from "./AuthLayout";
import RegHero from "./RegHero";
import RegForm from "./RegForm";


export default function Reg() {
  return (
    <AuthLayout
      navbar={{ text: "Already have an account?", linkLabel: "Log in", to: "/login" }}
      hero={<RegHero />}
    >
      <RegForm />
    </AuthLayout>
  );
}