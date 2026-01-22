'use client';

import React from "react";
import { useEffect, useState } from "react";
import PenilaianForm from "@/components/penilaian/penilaian-form";

export default function Page() {

    const [isLoading, setIsLoading] = useState(true);


    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 200);
        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-white text-blue-500 space-y-4">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-blue-500 text-lg font-medium">Memuat halaman...</p>
            </div>
        );
    }

    return (
        <div className="relative w-full min-h-screen overflow-hidden">
            <div className="relative z-10">
                <PenilaianForm />
            </div>
        </div>
    );
}