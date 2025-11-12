"use client";

import { LoginForm } from "@/components/login/login-form";
import GridMotion from "@/app/ui/GridMotion";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiNodedotjs,
  SiMongodb,
  SiPython,
  SiDjango,
  SiHtml5,
  SiCss3,
  SiGit,
} from "react-icons/si";

export default function LoginPage() {
  // total 10 ikon
  const items = [
    <SiReact key="react" className="text-sky-500 text-2xl" />,
    <SiNextdotjs key="next" className="text-white dark:text-white text-2xl" />,
    <SiTypescript key="ts" className="text-blue-600 text-2xl" />,
    <SiTailwindcss key="tw" className="text-cyan-400 text-2xl" />,
    <SiNodedotjs key="node" className="text-green-600 text-2xl" />,
    <SiMongodb key="mongo" className="text-green-500 text-2xl" />,
    <SiPython key="py" className="text-yellow-400 text-2xl" />,
    <SiDjango key="dj" className="text-emerald-700 text-2xl" />,
    <SiHtml5 key="html" className="text-orange-500 text-2xl" />,
    <SiCss3 key="css" className="text-blue-500 text-2xl" />,
    <SiGit key="git" className="text-gray-500 text-2xl" />,
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* === Background GridMotion === */}
      <div className="absolute inset-0 -z-10">
        <GridMotion items={items} />
      </div>

      {/* === Form login tetap di atas background === */}
      <div className="relative z-10 w-full max-w-sm md:max-w-4xl">
        <LoginForm />
      </div>
    </div>
  );
}
