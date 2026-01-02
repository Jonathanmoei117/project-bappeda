import LayananPengajuanLandingPage from "@/app/landing/content/content";
import HeroSection from "@/app/landing/hero/HeroSection";
import Navbar from "@/app/landing/navbar/Navbar"
import Footer from "@/app/landing/footer/footer"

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
