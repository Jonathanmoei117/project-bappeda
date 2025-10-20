"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function HeroSection() {
  const images = ["/bpd/BG1.png", "/bpd/blabla.png", "/bpd/blibli.png"];
  const [currentIndex, setCurrentIndex] = useState(0);

  // Efek untuk perputaran gambar otomatis
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 4000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="relative w-full overflow-hidden">
      {/* Gambar slider - TINGGI DISESUAIKAN */}
      <div className="relative w-full h-[40rem] lg:h-[50rem]"> 
        {images.map((src, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={src}
              alt={`Slide ${index + 1}`}
              fill
              className="object-cover"
              priority={index === 0}
            />
          </div>
        ))}

        {/* Overlay teks */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-black/40">
          <h1 className="text-4xl font-bold text-white uppercase md:text-6xl">
            HERO HEADER
          </h1>
          <p className="mt-4 text-lg text-white">The best in town.</p>
        </div>
      </div>
    </section>
  );
}