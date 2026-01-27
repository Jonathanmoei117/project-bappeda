"use client";
import { Search as SearchIcon } from "lucide-react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

interface SearchProps {
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // [TAMBAHAN] Properti disabled bersifat opsional (?)
  disabled?: boolean; 
}

export default function Search({ placeholder, value, onChange, disabled }: SearchProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSearch = useDebouncedCallback((term: string) => {
    // Jika disabled, jangan jalankan pencarian url
    if (disabled) return;

    const params = new URLSearchParams(searchParams || "");
    params.set("page", "1");
    if (term) {
      params.set("query", term);
    } else {
      params.delete("query");
    }
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    <div className="relative flex flex-1 flex-shrink-0">
      <SearchIcon className={`absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 ${disabled ? "text-gray-300" : "text-gray-400"}`} />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        disabled={disabled} // Pasang properti disabled ke input HTML
        onChange={(e) => {
          onChange(e); 
          handleSearch(e.target.value); 
        }}
        // Tambahkan styling disabled:bg-gray-100 disabled:cursor-not-allowed
        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
        suppressHydrationWarning={true}
      />
    </div>
  );
}