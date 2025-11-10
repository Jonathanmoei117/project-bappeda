"use client"
import { useState, useEffect } from "react"

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const textColor = isScrolled ? "text-gray-800" : "text-white"
  const hoverColor = "hover:text-indigo-500"

  const handleScrollTo = (id: string) => {
    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView({ behavior: "smooth" })
    }
  }

  const menuItems = [
    { name: "Home", id: "home" },
    { name: "Tentang", id: "tentang" },
    { name: "Layanan", id: "layanan" },
    { name: "Kontak", id: "kontak" },
  ]

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-white shadow-md"
          : "backdrop-blur-sm bg-white/20"
      }`}
    >
      <nav className="flex items-center justify-start px-8 py-4">
        {/* Logo */}
        <a href="#home" className={`text-2xl font-bold mr-10 ${textColor}`}>
          Hero Header
        </a>

        {/* Menu */}
        <div className="flex space-x-8">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScrollTo(item.id)}
              className={`${textColor} ${hoverColor} font-medium transition-colors duration-300`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </nav>
    </header>
  )
}
