import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  // Leemos del localStorage o usamos la preferencia del sistema por defecto
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const savedTheme = localStorage.getItem("mathkart_theme");
        if (savedTheme) return savedTheme;
      } catch (e) {
        console.warn("localStorage not accessible:", e);
      }
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    // Quitamos la clase anterior para evitar conflictos
    root.classList.remove("light", "dark");
    // Agregamos la clase actual
    root.classList.add(theme);
    // Guardamos en memoria local
    try {
      localStorage.setItem("mathkart_theme", theme);
    } catch (e) {
      console.warn("localStorage not accessible:", e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
