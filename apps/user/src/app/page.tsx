import { Navbar } from "@/app/_components/navbar";
import HeroIllustration from "./_components/hero-illustration";
import HeroSection from "./_components/hero-section";

export default async function Home() {
  return (
    <div className="relative flex min-h-svh flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-4 px-4 pb-10 md:px-8 lg:flex-row lg:gap-8 lg:pb-0">
        <HeroSection />
        <HeroIllustration />
      </main>
    </div>
  );
}
