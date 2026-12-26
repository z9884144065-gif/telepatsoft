
"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let savedTheme: Theme = "dark";

    try {
      const stored = localStorage.getItem("theme");

      if (stored === "light" || stored === "dark") {
        savedTheme = stored;
      }
    } catch {
      // Если хранилище недоступно, используем тёмную тему.
    }

    document.documentElement.classList.toggle(
      "dark",
      savedTheme === "dark"
    );

    document.documentElement.style.colorScheme = savedTheme;

    setTheme(savedTheme);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const nextTheme: Theme =
      theme === "dark" ? "light" : "dark";

    document.documentElement.classList.toggle(
      "dark",
      nextTheme === "dark"
    );

    document.documentElement.style.colorScheme = nextTheme;

    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Тема продолжит работать до перезагрузки страницы.
    }

    setTheme(nextTheme);
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={!mounted}
      aria-label={
        isDark
          ? "Включить светлую тему"
          : "Включить тёмную тему"
      }
      aria-pressed={!isDark}
      title={
        isDark
          ? "Переключить на светлую тему"
          : "Переключить на тёмную тему"
      }
      className="flex h-11 w-11 items-center justify-center rounded-full border shadow-lg backdrop-blur-xl transition-all duration-300 hover:scale-110 active:scale-95 disabled:opacity-70"
      style={{
        background: isDark
          ? "rgba(15, 23, 42, 0.92)"
          : "rgba(255, 255, 255, 0.95)",
        borderColor: isDark
          ? "rgba(0, 240, 255, 0.45)"
          : "rgba(8, 126, 170, 0.3)",
        color: isDark ? "#67e8f9" : "#2456a6",
        boxShadow: isDark
          ? "0 0 18px rgba(0, 240, 255, 0.18)"
          : "0 4px 18px rgba(30, 90, 160, 0.14)",
      }}
    >
      <span
        aria-hidden="true"
        className="text-xl leading-none"
      >
        {isDark ? "☀️" : "🌙"}
      </span>
    </button>
  );
}
