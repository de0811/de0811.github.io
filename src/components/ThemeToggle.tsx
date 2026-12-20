"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ThemeToggle.module.scss";

interface ThemeOption {
  value: "system" | "light" | "dark";
  label: string;
  ariaLabel: string;
}

const STORAGE_KEY = "theme";

const THEME_OPTIONS: ThemeOption[] = [
  { value: "system", label: "시스템", ariaLabel: "시스템 테마 자동 따르기" },
  { value: "light", label: "라이트", ariaLabel: "라이트 테마로 전환" },
  { value: "dark", label: "다크", ariaLabel: "다크 테마로 전환" },
];

function isValidThemeMode(value: string | null): value is ThemeOption["value"] {
  return value === "system" || value === "light" || value === "dark";
}

function readStoredThemeMode(): ThemeOption["value"] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return "system";
    }
    if (isValidThemeMode(raw)) {
      return raw;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    return "system";
  } catch {
    return "system";
  }
}

function applyDocumentTheme(mode: ThemeOption["value"]): void {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
  document.documentElement.setAttribute("data-theme", resolved);
}

function renderThemeIcon(value: ThemeOption["value"]) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (value === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }

  if (value === "dark") {
    return (
      <svg {...common}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<ThemeOption["value"]>("system");
  const modeRef = useRef<ThemeOption["value"]>("system");

  useEffect(() => {
    const initialMode = readStoredThemeMode();
    modeRef.current = initialMode;
    setMode(initialMode);
    applyDocumentTheme(initialMode);
    setMounted(true);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      if (modeRef.current === "system") {
        applyDocumentTheme("system");
      }
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) {
        return;
      }
      const syncedMode = readStoredThemeMode();
      modeRef.current = syncedMode;
      setMode(syncedMode);
      applyDocumentTheme(syncedMode);
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  function handleSelectTheme(nextMode: ThemeOption["value"]): void {
    modeRef.current = nextMode;
    setMode(nextMode);
    applyDocumentTheme(nextMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // 저장소 접근 차단 환경 — 메모리와 문서 속성만 유지
    }
  }

  if (!mounted) {
    return (
      <div className={styles.group} aria-hidden="true">
        {THEME_OPTIONS.map((option) => (
          <span key={option.value} className={styles.placeholder} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.group} role="group" aria-label="화면 테마 선택">
      {THEME_OPTIONS.map((option) => {
        const isActive = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className={`${styles.button} ${isActive ? styles.active : ""}`}
            aria-pressed={isActive}
            aria-label={option.ariaLabel}
            title={option.label}
            onClick={() => handleSelectTheme(option.value)}
          >
            {renderThemeIcon(option.value)}
          </button>
        );
      })}
    </div>
  );
}
