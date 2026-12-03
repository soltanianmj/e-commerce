// app/components/ThemeToggle/ThemeToggle.jsx
"use client";
import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import styles from "./ThemeToggle.module.css";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={styles.themeToggle}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
      <span className={styles.themeToggleInner}>
        <span className={`${styles.icon} ${styles.sunIcon}`}>
          <Sun size={18} />
        </span>
        <span className={`${styles.icon} ${styles.moonIcon}`}>
          <Moon size={18} />
        </span>
      </span>
    </button>
  );
};

export default ThemeToggle;
