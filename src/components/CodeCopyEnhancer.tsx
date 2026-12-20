"use client";

import { useEffect } from "react";

const RESET_DELAY_MS = 2000;

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator.clipboard?.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 클립보드 권한 거부·비보안 맥락 폴백 진입
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);

  try {
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export function CodeCopyEnhancer() {
  useEffect(() => {
    const body = document.querySelector<HTMLElement>("[data-blog-body]");
    if (!body) {
      return;
    }

    let disposed = false;
    const activeTimers = new Map<HTMLButtonElement, number>();

    const handleBodyClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const button = target.closest<HTMLButtonElement>("button[data-copy-btn]");
      if (!button || !body.contains(button)) {
        return;
      }

      const figure = button.closest<HTMLElement>("div[data-code-figure]");
      const codeElement = figure?.querySelector("pre code");
      const text = codeElement?.textContent ?? "";

      void copyTextToClipboard(text).then((copied) => {
        if (disposed) {
          return;
        }

        const previousTimer = activeTimers.get(button);
        if (previousTimer !== undefined) {
          window.clearTimeout(previousTimer);
        }

        button.textContent = copied ? "복사됨" : "복사 실패";
        button.setAttribute("aria-label", copied ? "코드 복사됨" : "코드 복사 실패");
        button.setAttribute("data-copy-state", copied ? "copied" : "failed");

        const resetTimer = window.setTimeout(() => {
          if (disposed) {
            return;
          }
          button.textContent = "복사";
          button.setAttribute("aria-label", "코드 복사");
          button.removeAttribute("data-copy-state");
          activeTimers.delete(button);
        }, RESET_DELAY_MS);

        activeTimers.set(button, resetTimer);
      });
    };

    body.addEventListener("click", handleBodyClick);

    return () => {
      disposed = true;
      body.removeEventListener("click", handleBodyClick);
      activeTimers.forEach((timerId) => window.clearTimeout(timerId));
      activeTimers.clear();
    };
  }, []);

  return null;
}
