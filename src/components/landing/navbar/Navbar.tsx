"use client"
import { useState, useEffect } from "react"
import { Menu, X, LogIn } from "lucide-react"

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false) 

  // Efek untuk mendeteksi scroll
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Menggunakan warna dari skema desain
  const COLOR_NAVY = "#24364B"
  const COLOR_ACCENT = "#67A1CA"
  const COLOR_BLACK = "#000000" // Menambah warna hitam

  // Kelas warna dinamis
  const textColor = isScrolled ? `text-[${COLOR_NAVY}]` : "text-white" 
  const hoverColor = `hover:text-[${COLOR_ACCENT}]` 

  const handleScrollTo = (id: string) => {
    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView({ behavior: "smooth" })
      setIsMenuOpen(false) 
    }
  }

  const menuItems = [
    { name: "Beranda", id: "home" },
    { name: "Tentang", id: "tentang" },
    { name: "Layanan", id: "layanan" },
    { name: "Kontak", id: "kontak" },
  ]
  
  // Custom button untuk LOGIN/MASUK - DESAIN BARU
  const CtaButton = (
    <a 
      href="/login" 
      className={`relative inline-flex items-center justify-center 
                  px-6 py-2 text-sm font-semibold rounded-full 
                  overflow-hidden group transition-all duration-300 ease-out 
                  ${isScrolled 
                    ? `text-white bg-[${COLOR_ACCENT}] hover:text-white shadow-lg` // Solid background when scrolled
                    : `text-white border-2 border-white` // Bordered, transparent on hero
                  }
                  ${!isScrolled && 'hover:bg-transparent hover:text-white'} // Hover effect for hero
                  ${isScrolled && 'hover:bg-[#5a93bb]'} // Darker hover for scrolled
                  `}
    >
        {/* Layer gradien untuk saat tidak di-scroll */}
        {!isScrolled && (
            <span 
                className="absolute inset-0 bg-gradient-to-r from-[${COLOR_NAVY}] to-[${COLOR_ACCENT}] 
                           opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out"
            ></span>
        )}
        
        {/* Konten tombol */}
        <span className="relative z-10 flex items-center">
            Masuk
            <LogIn className="w-4 h-4 ml-2" />
        </span>
    </a>
  )


  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b border-white/10 ${
        isScrolled
          ? `bg-white shadow-xl border-b-[${COLOR_ACCENT}]/30` 
          : "backdrop-blur-md bg-transparent"
      }`}
    >
      <nav className="flex items-center justify-between px-6 md:px-12 py-4 max-w-7xl mx-auto">
        
        {/* Logo/Branding dengan GRADIENT 3 WARNA dan TEXT SHADOW */}
        <a 
          href="#home" 
          className="text-2xl font-extrabold transition-colors duration-300"
        >
          <span 
            className="text-transparent bg-clip-text bg-gradient-to-r"
            style={{ 
                // Gradien 3 warna: Hitam -> Navy -> Accent Blue
                backgroundImage: `linear-gradient(to right, ${COLOR_BLACK} 0%, ${COLOR_NAVY} 50%, ${COLOR_ACCENT} 100%)`,
                textShadow: isScrolled 
                            ? '1px 1px 2px rgba(0, 0, 0, 0.2)' 
                            : '2px 2px 4px rgba(0, 0, 0, 0.7)' 
            }}
          >
            KOTA MADIUN
          </span>
        </a>

        {/* Menu Desktop */}
        <div className="hidden md:flex items-center space-x-8">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScrollTo(item.id)}
              className={`${textColor} ${hoverColor} font-medium text-base transition-colors duration-300 tracking-wide`}
            >
              {item.name}
            </button>
          ))}
          <div className="ml-4">{CtaButton}</div>
        </div>
        
        {/* Tombol Menu Mobile */}
        <div className="md:hidden">
            <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)} 
                className={`${textColor} p-2 rounded-lg`}
            >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
        </div>
      </nav>

      {/* Menu Mobile Dropdown */}
      <div 
        className={`md:hidden absolute w-full transition-all duration-300 overflow-hidden 
                   ${isMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"} 
                   bg-[${COLOR_NAVY}] shadow-lg`}
      >
        <div className="flex flex-col p-4 space-y-2">
            {menuItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => handleScrollTo(item.id)}
                    className="text-white hover:bg-[${COLOR_ACCENT}]/20 p-2 text-left rounded-md transition-colors"
                >
                    {item.name}
                </button>
            ))}
            <div className="pt-2">
                {/* CTA Mobile (Login) - Disimpan lebih sederhana untuk mobile */}
                <a 
                  href="/login"
                  className={`w-full py-2 text-sm font-semibold rounded-lg bg-[${COLOR_ACCENT}] text-white hover:bg-[#5a93bb] transition-all flex items-center justify-center`}
                >
                    Masuk
                    <LogIn className="w-4 h-4 ml-2" />
                </a>
            </div>
        </div>
      </div>
    </header>
  )
}