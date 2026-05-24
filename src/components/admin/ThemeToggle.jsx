"use client";

import { useEffect, useState } from "react";
import { IconSun, IconMoon } from "./Icons";

export default function ThemeToggle() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const root = document.documentElement;
    const wrap = document.querySelector("[data-admin]");
    const initial = wrap?.getAttribute("data-theme") || "light";
    setTheme(initial);
    root.setAttribute("data-theme", initial);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const wrap = document.querySelector("[data-admin]");
    if (wrap) wrap.setAttribute("data-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    document.cookie = `lemne_theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    try {
      localStorage.setItem("lemne_theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <button
      onClick={toggle}
      className="admin-theme-toggle"
      aria-label={theme === "dark" ? "Schimbă la temă deschisă" : "Schimbă la temă întunecată"}
      title={theme === "dark" ? "Temă deschisă" : "Temă întunecată"}
    >
      {theme === "dark" ? <IconSun /> : <IconMoon />}
    </button>
  );
}
