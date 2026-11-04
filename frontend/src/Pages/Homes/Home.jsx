import PublicNavbar from "./components/PublicNavbar";
import Hero from "./components/Hero";
import BeforeAfter from "./components/BeforeAfter";
import Features from "./components/Features";
import Footer from "./components/Footer";



export default function Home() {
  return (
    <div className="min-h-screen bg-main text-content">
      <PublicNavbar />

      <main>
       <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2">
  <Hero />
  <BeforeAfter />
</section>
        <Features />
      </main>

      <Footer />
    </div>
  );
}