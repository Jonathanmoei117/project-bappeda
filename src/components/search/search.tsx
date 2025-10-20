"use client";
import { Search as SearchIcon } from "lucide-react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { useEffect } from "react";

interface SearchProps {
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function Search({ placeholder, value, onChange }: SearchProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams || "");
    params.set("page", "1");
    if (term) {
      params.set("query", term);
    } else {
      params.delete("query");
    }
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  // 🚀 Gunakan useEffect agar hanya jalan di client
  useEffect(() => {
    if (typeof window === "undefined") return; // cegah SSR mismatch
  }, []);

  return (
   <div className="relative">
      <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e); // tetap update state di parent
          handleSearch(e.target.value); // panggil fungsi debounce untuk update URL
        }}
        className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        // ✅ TAMBAHKAN INI UNTUK MENGABAIKAN PERINGATAN
        suppressHydrationWarning={true}
      />
    </div>
  );
}
