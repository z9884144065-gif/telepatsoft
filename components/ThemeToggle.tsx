
"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const initialTheme = savedTheme === "light" ? "light" : "dark";

    setTheme(initialTheme);
    document.documentElement.classList.toggle(
      "dark",
      initialTheme === "dark"
    );
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    setTheme(nextTheme);

    document.documentElement.classList.toggle(
      "dark",
      nextTheme === "dark"
    );

    localStorage.setItem("theme", nextTheme);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Переключить тему оформления"
      className="rounded-xl border border-cyan-400/40 bg-slate-900/90 px-4 py-2 text-sm font-semibold text-cyan-300 shadow-lg backdrop-blur transition hover:scale-105 hover:bg-slate-800"
    >
      {theme === "dark" ? "☀️ Светлая тема" : "🌙 Тёмная тема"}
    </button>
  );
}
