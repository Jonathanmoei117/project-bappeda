"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { ArrowRight } from "lucide-react"

export default function HeroSection() {
    const images = ["/bpd/BG1.png", "/bpd/blabla.png", "/bpd/blibli.png"]
    const [currentIndex, setCurrentIndex] = useState(0)

    // Logika Slider (TETAP SAMA)
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1))
        }, 4000)
        return () => clearInterval(interval)
    }, [images.length])

    // Logika Typing Effect (TETAP SAMA)
    const messages = [
        "Selamat datang di Laman Resmi Pemerintah Kota Madiun",
        "Bersama Membangun Kota Pendekar yang Maju dan Sejahtera",
        "Transparan, Inovatif, dan Melayani Masyarakat",
    ]

    const [text, setText] = useState("")
    const [msgIndex, setMsgIndex] = useState(0)
    const [charIndex, setCharIndex] = useState(0)
    const [isVisible, setIsVisible] = useState(true)

    useEffect(() => {
        const currentMessage = messages[msgIndex]

        if (charIndex < currentMessage.length) {
            const typingTimeout = setTimeout(() => {
                setText((prev) => prev + currentMessage.charAt(charIndex))
                setCharIndex(charIndex + 1)
            }, 80)
            return () => clearTimeout(typingTimeout)
        } else {
            const pauseTimeout = setTimeout(() => {
                setIsVisible(false)
                setTimeout(() => {
                    setText("")
                    setCharIndex(0)
                    setMsgIndex((prev) => (prev + 1) % messages.length)
                    setIsVisible(true)
                }, 500)
            }, 2000)
            return () => clearTimeout(pauseTimeout)
        }
    }, [charIndex, msgIndex, messages])

    return (
        <section id="home" className="relative w-full overflow-hidden">
            {/* Gambar slider */}
            <div className="relative w-full h-[36rem] lg:h-[45rem]">
                {images.map((src, index) => (
                    <div
                        key={index}
                        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentIndex ? "opacity-100" : "opacity-0"
                            }`}
                    >
                        <Image
                            src={src || "/placeholder.svg"}
                            alt={`Slide ${index + 1}`}
                            fill
                            className="object-cover"
                            priority={index === 0}
                        />
                    </div>
                ))}

                {/* OVERLAY TEBAL RATA KIRI: Gradien diagonal dari Navy ke Transparan */}
                {/* Ini menciptakan zona aman yang sangat jelas untuk teks */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#24364B]/80 via-[#24364B]/40 to-transparent"></div> 
                
                {/* KONTEN TEKS HERO */}
                {/* Perubahan: flex-col, items-start (rata kiri), dan padding kontainer */}
                <div className="absolute inset-0 flex flex-col justify-center p-8 lg:p-16">
                    
                    <div className="max-w-xl text-left"> {/* Wrapper untuk kontrol lebar teks */}
                        
                        {/* SUB-HEADER (dinaikkan ke atas headline) */}
                        <p className="text-md sm:text-lg text-[#67A1CA] font-bold mb-2 uppercase tracking-widest bg-[#24364B]/60 w-fit px-3 py-1 rounded-full shadow-lg">
                            PEMERINTAH KOTA MADIUN
                        </p>

                        {/* TYPING TEXT (HEADLINE) */}
                        <h1
                            className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white 
                                       mb-4 transition-opacity duration-500`}
                            style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.8)' }} // Shadow lebih kuat karena latar belakang gradien
                        >
                            {text}
                            {/* Cursor Mengetik */}
                            <span className={`inline-block w-0.5 h-6 bg-[#67A1CA] ml-1 align-bottom animate-pulse ${isVisible && charIndex < messages[msgIndex].length ? 'opacity-100' : 'opacity-0'}`}></span>
                        </h1>

                        {/* DESKRIPSI (Ganti Sub-Header sebelumnya) */}
                        <p className="mt-4 text-base sm:text-lg text-gray-200 font-normal">
                            Bersama kita wujudkan Kota Pendekar yang Berdaya dan Berkarya, melayani masyarakat dengan Transparansi dan Inovasi.
                        </p>
                        
                    </div>
                </div>
            </div>
        </section>
    )
}