import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);
  }, []);

  function toggle() {
    document.documentElement.classList.toggle("dark");
    setIsDark(!isDark);
  }

  return (
    <button
      onClick={toggle}
      className="rounded-full p-2 text-ink hover:bg-surface transition-colors"
      aria-label="Tema Değiştir"
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
