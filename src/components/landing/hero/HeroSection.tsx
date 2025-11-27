"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// [FIX] Pindahkan data ke LUAR komponen agar useEffect tidak warning
const images = [
  "/bpd/BG1.png",      
  "/bpd/blabla.png", 
  "/bpd/blibli.png",  
];

const MESSAGES = [
    "Selamat datang di Laman Resmi Pemerintah Kota Madiun",
    "Bersama Membangun Kota Pendekar yang Maju dan Sejahtera", 
    "Transparan, Inovatif, dan Melayani Masyarakat",
]

export default function HeroSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [text, setText] = useState("");
  const [msgIndex, setMsgIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  // Auto Slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000); 
    return () => clearInterval(timer);
  }, []);

  // Typing Effect
  useEffect(() => {
    const currentMessage = MESSAGES[msgIndex]; // Gunakan MESSAGES konstan

    if (charIndex < currentMessage.length) {
      const typingTimeout = setTimeout(() => {
        setText((prev) => prev + currentMessage.charAt(charIndex));
        setCharIndex(charIndex + 1);
      }, 80); 
      return () => clearTimeout(typingTimeout);
    } else {
      const pauseTimeout = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => {
          setText("");
          setCharIndex(0);
          setMsgIndex((prev) => (prev + 1) % MESSAGES.length);
          setIsVisible(true);
        }, 500); 
      }, 3000); 
      return () => clearTimeout(pauseTimeout);
    }
  }, [charIndex, msgIndex]);

  return (
    <section id="home" className="relative w-full overflow-hidden">
      <div className="relative w-full h-[36rem] lg:h-[45rem]">
        {images.map((src, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={src || "/placeholder.svg"}
              alt={`Slide ${index + 1}`}
              fill
              className="object-cover"
              priority={index === 0}
              unoptimized 
            />
          </div>
        ))}
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#24364B]/90 via-[#24364B]/50 to-transparent"></div>
        
        {/* Konten Teks */}
        <div className="absolute inset-0 flex flex-col justify-center p-8 lg:p-16">
          <div className="max-w-2xl text-left">
            
            {/* Badge */}
            <div className="mb-4">
                <span className="text-xs sm:text-sm font-bold text-[#67A1CA] uppercase tracking-[0.2em] bg-[#0f172a]/60 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-[#67A1CA]/30">
                PEMERINTAH KOTA MADIUN
                </span>
            </div>

            {/* Typing Text */}
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold text-white mb-6 leading-tight drop-shadow-lg min-h-[120px] sm:min-h-[160px]">
              {text}
              <span className={`inline-block w-1 h-8 sm:h-10 lg:h-14 bg-[#67A1CA] ml-1 align-middle animate-pulse ${isVisible ? "opacity-100" : "opacity-0"}`}></span>
            </h1>

            {/* Description */}
            <p className="mt-2 text-base sm:text-lg text-gray-200 font-light leading-relaxed max-w-lg drop-shadow-md">
              Bersama kita wujudkan Kota Pendekar yang Berdaya dan Berkarya,
              melayani masyarakat dengan Transparansi dan Inovasi.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}