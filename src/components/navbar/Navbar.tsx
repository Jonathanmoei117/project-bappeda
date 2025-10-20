"use client"
import { useState, useEffect } from "react"

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Tentukan warna teks berdasarkan status scroll
  const textColor = isScrolled ? "text-black" : "text-white";
  const hoverColor = isScrolled ? "hover:text-gray-600" : "hover:text-indigo-300";

  const menuItems = ["Home", "About", "Portfolio", "Blogs", "Contact", "Layanan"]; // Menambah satu item agar genap 6

  // Membagi menu: 3 kiri, 3 kanan
  const leftMenu = menuItems.slice(0, 3); // Home, About, Portfolio
  const rightMenu = menuItems.slice(3, 6); // Blogs, Contact, Layanan

  return (
    <header className={`fixed w-full z-50 transition-all duration-500 ${isScrolled ? "bg-white shadow-lg" : "bg-transparent"}`}>
      {/* Navigasi diubah untuk menggunakan grid/flex yang lebih kompleks 
        untuk menempatkan logo di tengah dengan item di kiri dan kanan.
      */}
      <nav className="container relative flex items-center justify-between px-6 py-6 mx-auto">
        
        {/* Kontainer Kiri (Menu Kiri + Logo untuk Desktop) */}
        <div className="flex justify-start w-1/3 md:w-auto">
          {/* Menu Kiri Desktop */}
          <div className="hidden md:flex md:space-x-8 items-center">
            {leftMenu.map((item) => (
              <a
                key={item}
                href="#"
                className={`${textColor} transition-colors duration-300 ${hoverColor} md:px-2`}
              >
                {item}
              </a>
            ))}
          </div>
        </div>

        {/* Logo (Selalu di tengah) */}
        <a href="#" className={`text-2xl font-bold ${textColor} absolute left-1/2 transform -translate-x-1/2`}>
          Hero Header
        </a>

        {/* Kontainer Kanan (Menu Kanan + Hamburger) */}
        <div className="flex justify-end w-1/3 md:w-auto space-x-4">
          
          {/* Menu Kanan Desktop */}
          <div className="hidden md:flex md:space-x-8 items-center">
            {rightMenu.map((item) => (
              <a
                key={item}
                href="#"
                className={`${textColor} transition-colors duration-300 ${hoverColor} md:px-2`}
              >
                {item}
              </a>
            ))}
          </div>

          {/* Hamburger (Tetap di kanan) */}
          <button onClick={() => setOpen(!open)} className={`md:hidden ${textColor}`}>
            {!open ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </button>
        </div>

        {/* Menu Mobile (Disesuaikan agar tetap bekerja) */}
        <div
          className={`absolute md:static top-20 left-0 w-full bg-indigo-600 md:bg-transparent transition-all duration-300 md:hidden ${
            open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-6"
          }`}
        >
          <div className="flex flex-col md:flex-row items-center py-4 md:py-0">
            {/* Menggabungkan semua item menu untuk tampilan mobile */}
            {menuItems.map((item) => (
              <a
                key={item}
                href="#"
                // Warna mobile tetap putih karena latar belakangnya indigo-600
                className="text-white transition-colors duration-300 hover:text-indigo-300 px-6 py-2 w-full text-center"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}