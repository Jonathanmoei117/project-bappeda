"use client"

import { useEffect, useState } from "react"

/**
 * Custom hook untuk mendeteksi media query (misalnya ukuran layar).
 * @param query string CSS media query, contoh: "(min-width: 768px)"
 * @returns boolean -> true jika match, false jika tidak
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    const media = window.matchMedia(query)
    const updateMatches = () => setMatches(media.matches)

    updateMatches() // cek pertama kali
    media.addEventListener("change", updateMatches)

    return () => {
      media.removeEventListener("change", updateMatches)
    }
  }, [query])

  return matches
}
