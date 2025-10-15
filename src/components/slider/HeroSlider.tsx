"use client"

import Image from "next/image"
import { useState, useEffect } from "react"

const slides = [
  { src: "/bpd/BG1.png" },
  { src: "/bpd/blabla.png"},
  { src: "/bpd/blublu.png"},
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative w-full h-screen overflow-hidden">
      {slides.map((slide, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${idx === current ? "opacity-100" : "opacity-0"}`}
        >
          <Image
            src={slide.src}
            alt={""}
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0  flex flex-col justify-center items-center">
          </div>
        </div>
      ))}
    </section>
  )
}
