"use client";
import { useState, useEffect } from "react";
import { Menu, X, LogIn } from "lucide-react";
import Link from "next/link";

const COLOR_NAVY = "#182848";
const COLOR_ACCENT = "#4b79a1";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Efek untuk mendeteksi scroll
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollTo = (id: string) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
      setIsMenuOpen(false);
    }
  };

  const menuItems = [
    { name: "Beranda", id: "home" },
    { name: "Tentang", id: "tentang" },
    { name: "Kontak", id: "kontak" },
  ];

  // Custom button untuk LOGIN/MASUK - DESAIN BARU
  const CtaButton = (
    <a
      href="/login"
      className={`relative inline-flex items-center justify-center 
                  px-6 py-2 text-sm font-semibold rounded-full 
                  overflow-hidden group transition-all duration-300 ease-out 
                  ${
                    isScrolled
                      ? `text-white bg-[${COLOR_ACCENT}] hover:text-white shadow-lg` // Solid background when scrolled
                      : `text-white border-2 border-white` // Bordered, transparent on hero
                  }
                  ${!isScrolled && "hover:bg-transparent hover:text-white"} // Hover effect for hero
                  ${isScrolled && "hover:bg-[#5a93bb]"} // Darker hover for scrolled
                  `}
    >
      {/* Layer gradien untuk saat tidak di-scroll */}
      {!isScrolled && (
        <span
          className={`absolute inset-0 bg-gradient-to-r from-[${COLOR_NAVY}] to-[${COLOR_ACCENT}] 
                           opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out`}
        ></span>
      )}

      {/* Konten tombol */}
      <span className="relative z-10 flex items-center">
        Masuk
        <LogIn className="w-4 h-4 ml-2" />
      </span>
    </a>
  );

  return (
    <header
      className={`fixed top-0 left-0 md:right-[30px] right-0 w-full z-50 transition-all duration-500 border-b border-white/10 ${
        isScrolled ? "bg-white shadow-xl" : "backdrop-blur-md bg-transparent"
      }`}
    >
      <nav className="flex items-center justify-start px-6 md:px-12 py-4 max-w-7xl mx-auto md:pr-40 ml-1">
        {/* LOGO */}
        <a href="#home" className="text-2xl font-extrabold mr-0 md:mr-4">
          <span
            className="text-transparent bg-clip-text bg-gradient-to-r from-[#182848] via-[#4b79a1] to-[#88c6ff]"
            style={{
              textShadow: isScrolled
                ? "1px 1px 2px rgba(0,0,0,0.15)"
                : "2px 2px 4px rgba(0,0,0,0.4)",
            }}
          >
            KOTA MADIUN
          </span>
        </a>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center space-x-8 ml-10">
          {/* LAYANAN – gunakan Link */}
          <Link
            href="/layanan"
            className={`font-medium text-base tracking-wide transition-all 
              ${isScrolled ? "text-[#1b2a3d]" : "text-white"}
              hover:text-transparent hover:bg-clip-text 
              hover:bg-gradient-to-r hover:from-[#4b79a1] hover:to-[#88c6ff]
            `}
          >
            Layanan
          </Link>

          {/* menu lain scroll */}
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScrollTo(item.id)}
              className={`font-medium text-base tracking-wide transition-all 
                ${isScrolled ? "text-[#1b2a3d]" : "text-white"}
                hover:text-transparent hover:bg-clip-text 
                hover:bg-gradient-to-r hover:from-[#4b79a1] hover:to-[#88c6ff]
              `}
            >
              {item.name}
            </button>
          ))}
          <div className="ml-4">{CtaButton}</div>
        </div>

        {/* MOBILE HAMBURGER */}
        <div className="md:hidden ml-auto">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`p-2 rounded-lg ${
              isScrolled ? "text-[#1b2a3d]" : "text-white"
            }`}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <div
        className={`md:hidden w-full transition-all duration-300 overflow-hidden 
          ${isMenuOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"}
          bg-[#1b2a3d] shadow-lg`}
      >
        <div className="flex flex-col p-4 space-y-2">
          {/* Layanan → Link */}
          <Link
            href="/layanan"
            onClick={() => setIsMenuOpen(false)}
            className="text-white hover:bg-white/10 p-3 rounded-md transition-colors"
          >
            Layanan
          </Link>

          {/* Menu lain scroll */}
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScrollTo(item.id)}
              className="text-white hover:bg-white/10 p-3 text-left rounded-md transition-colors"
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}