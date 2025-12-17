"use client";

import React from "react";
import { format } from "date-fns"; // Perlu install: npm install date-fns
import { id } from "date-fns/locale"; // Bahasa Indonesia
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Calendar } from "@/app/ui/calendar"; // Sesuaikan path calendar.tsx Anda
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/ui/popover"; // Pastikan punya komponen Popover (Shadcn UI)

interface DateFilterProps {
  selectedDate: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
}

export function DateFilter({ selectedDate, onDateChange }: DateFilterProps) {
  // Parsing date string kembali ke object Date jika dari localStorage (karena persist menyimpan string)
  const dateValue = selectedDate ? new Date(selectedDate) : undefined;
  const currentYear = new Date().getFullYear();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-[240px] justify-start text-left font-normal border-gray-200 shadow-sm hover:bg-gray-50",
            !dateValue && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-blue-600" />
          {dateValue ? (
            <span className="text-gray-900 font-medium">
              {format(dateValue, "dd MMMM yyyy", { locale: id })}
            </span>
          ) : (
            <span>Pilih Tanggal...</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar
          mode="single"
          selected={dateValue}
          onSelect={onDateChange}
          initialFocus
          locale={id}
          // Tambahkan navigasi tahun (dropdown) jika calendar.tsx mendukungnya
          captionLayout="dropdown" 
          fromYear={2020}
          toYear={currentYear + 5}
        />
      </PopoverContent>
    </Popover>
  );
}