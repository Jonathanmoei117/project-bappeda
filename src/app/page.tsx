import FormPemohonComponent from "@/components/content/content";
import HeroSection from "@/components/hero/HeroSection";
import Navbar from "@/components/navbar/Navbar"
import Footer from "@/components/footer/footer"

export default function HomePage() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <FormPemohonComponent />
      <Footer />
    </>
  );
}
