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

  // Efek mengetik dengan transisi antar kalimat
  const messages = [
    "Selamat datang di Laman Resmi Pemerintah Kota Madiun",
    "Bersama Membangun Kota Pendekar yang Maju dan Sejahtera",
    "Transparan, Inovatif, dan Melayani Masyarakat",
  ];

  const [text, setText] = useState("");
  const [msgIndex, setMsgIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const currentMessage = messages[msgIndex];

    if (charIndex < currentMessage.length) {
      const typingTimeout = setTimeout(() => {
        setText((prev) => prev + currentMessage.charAt(charIndex));
        setCharIndex(charIndex + 1);
      }, 80);
      return () => clearTimeout(typingTimeout);
    } else {
      const pauseTimeout = setTimeout(() => {
        setIsVisible(false); // hilang sebentar
        setTimeout(() => {
          setText("");
          setCharIndex(0);
          setMsgIndex((prev) => (prev + 1) % messages.length);
          setIsVisible(true);
        }, 500); // jeda sebelum mulai mengetik lagi
      }, 2000); // jeda setelah selesai mengetik
      return () => clearTimeout(pauseTimeout);
    }
  }, [charIndex, msgIndex, messages]);

  return (
    <section className="relative w-full overflow-hidden">
      {/* Gambar slider */}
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
          <h1
            className={`text-3xl md:text-5xl font-bold text-white uppercase transition-opacity duration-500 ${
              isVisible ? "opacity-100" : "opacity-0"
            }`}
          >
            {text}
          </h1>
          <p className="mt-4 text-lg text-white">
            Pemerintah Kota Madiun — Kota Pendekar yang Berdaya dan Berkarya.
          </p>
        </div>
      </div>
    </section>
  );
}
