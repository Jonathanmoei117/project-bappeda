import LayananPengajuanLandingPage from "@/components/landing/content/content";
import HeroSection from "@/components/landing/hero/HeroSection";
import Navbar from "@/components/landing/navbar/Navbar"
import Footer from "@/components/landing/footer/footer"

export default function HomePage() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <LayananPengajuanLandingPage />
      <Footer />
    </>
  );
}
