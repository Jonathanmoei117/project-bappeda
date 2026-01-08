"use client";

import React from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Calendar } from "@/app/ui/calendar"; 
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/ui/popover";

interface DateFilterProps {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateFilter({ date, setDate }: DateFilterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="grid gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              // [UBAH DI SINI] 
              // Dari: "w-[300px] ..." -> Menjadi: "w-auto min-w-[240px] ..."
              // w-auto: Lebar ngikutin teks
              // min-w-[240px]: Supaya kalau kosong ("Pilih Rentang...") gak kekecilan
              "w-auto min-w-[240px] justify-start text-left font-normal border-gray-200 shadow-sm hover:bg-gray-50",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-blue-600" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "dd MMM yyyy", { locale: id })} -{" "}
                  {format(date.to, "dd MMM yyyy", { locale: id })}
                </>
              ) : (
                format(date.from, "dd MMM yyyy", { locale: id })
              )
            ) : (
              <span>Pilih Rentang Tanggal...</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
            locale={id}
            captionLayout="dropdown" // Navigasi Tahun
            fromYear={2020}
            toYear={currentYear + 5}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}