"use client";

import { startTransition, useEffect } from "react";
import { revealAdminPanel } from "@/app/actions";

const themeStorageKey = "dom-po-pravu-theme";
const adminPhrase = "оадминка";

export default function HomeControls() {
  useEffect(() => {
    let typed = "";
    let resetTimer = 0;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.isComposing
        || target instanceof HTMLElement && (
          target.isContentEditable
          || target.closest("input, textarea, select, [contenteditable='true']")
        )
      ) {
        typed = "";
        return;
      }

      if (event.key.length !== 1) return;
      typed = `${typed}${event.key.toLocaleLowerCase("ru-RU")}`.slice(-adminPhrase.length);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => { typed = ""; }, 1800);

      if (typed === adminPhrase) {
        typed = "";
        window.clearTimeout(resetTimer);
        startTransition(() => {
          void revealAdminPanel();
        });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(resetTimer);
    };
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;

    try {
      window.localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // Keep the selected theme for this page even if storage is unavailable.
    }
  }

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Переключить тему" title="Переключить тему">
      <svg className="theme-toggle-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.1 15.1A8.3 8.3 0 0 1 8.9 3.9 8.5 8.5 0 1 0 20.1 15.1Z" />
        <circle cx="17.5" cy="6.5" r="1" />
        <circle cx="20" cy="10" r=".65" />
      </svg>
      <span className="theme-toggle-label" aria-hidden="true">Тема</span>
    </button>
  );
}
