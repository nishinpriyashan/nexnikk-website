import React from "react";
import {
  siFlutter,
  siKotlin,
  siNextdotjs,
  siReact,
  siTypescript,
  siFirebase,
  siThreedotjs,
  siTailwindcss,
  siGreensock,
  siFramer,
  siGooglegemini,
  siAndroid,
  siNodedotjs,
  siPython,
  siInstagram,
} from "simple-icons";
import { cn } from "@/lib/utils";

export type TechBrandKey =
  | "flutter"
  | "kotlin"
  | "nextjs"
  | "react"
  | "typescript"
  | "firebase"
  | "threejs"
  | "tailwind"
  | "gsap"
  | "framer"
  | "gemini"
  | "android"
  | "nodejs"
  | "python"
  | "instagram";

const iconRegistry: Record<
  TechBrandKey,
  { title: string; path: string; hex: string; lightAdapt?: boolean }
> = {
  flutter: { title: siFlutter.title, path: siFlutter.path, hex: "02569B" },
  kotlin: { title: siKotlin.title, path: siKotlin.path, hex: "7F52FF" },
  nextjs: { title: siNextdotjs.title, path: siNextdotjs.path, hex: "F5F7FF", lightAdapt: true },
  react: { title: siReact.title, path: siReact.path, hex: "61DAFB" },
  typescript: { title: siTypescript.title, path: siTypescript.path, hex: "3178C6" },
  firebase: { title: siFirebase.title, path: siFirebase.path, hex: "FFCA28" },
  threejs: { title: siThreedotjs.title, path: siThreedotjs.path, hex: "F5F7FF", lightAdapt: true },
  tailwind: { title: siTailwindcss.title, path: siTailwindcss.path, hex: "06B6D4" },
  gsap: { title: siGreensock.title, path: siGreensock.path, hex: "88CE02" },
  framer: { title: siFramer.title, path: siFramer.path, hex: "0055FF" },
  gemini: { title: siGooglegemini.title, path: siGooglegemini.path, hex: "8E75B2" },
  android: { title: siAndroid.title, path: siAndroid.path, hex: "3DDC84" },
  nodejs: { title: siNodedotjs.title, path: siNodedotjs.path, hex: "5FA04E" },
  python: { title: siPython.title, path: siPython.path, hex: "3776AB" },
  instagram: { title: siInstagram.title, path: siInstagram.path, hex: "E4405F" },
};

export function TechLogo({
  brand,
  className = "h-5 w-5",
  monochrome = false,
}: {
  brand: TechBrandKey;
  className?: string;
  monochrome?: boolean;
}) {
  const icon = iconRegistry[brand];
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      aria-label={icon.title}
      className={cn(
        className,
        "shrink-0",
        icon.lightAdapt && !monochrome && "text-[#F5F7FF] fill-current"
      )}
      fill={
        monochrome || icon.lightAdapt
          ? "currentColor"
          : `#${icon.hex}`
      }
    >
      <path d={icon.path} />
    </svg>
  );
}

/**
 * Official 4-color Google "G" mark for authentication buttons.
 */
export function GoogleIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(className, "shrink-0")}
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.15 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.03 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.03 6.24l4 3.14c.98-2.94 3.73-5.13 6.97-5.13Z"
      />
    </svg>
  );
}
