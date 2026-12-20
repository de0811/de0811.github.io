"use client";

import { useEffect, useState } from "react";
import type { BlogTocItem } from "@/types/content";
import styles from "./BlogToc.module.scss";

interface BlogTocProps {
  items: BlogTocItem[];
  variant: "desktop" | "mobile";
}

export function BlogToc({ items, variant }: BlogTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    setActiveId(items[0]?.id ?? "");

    if (items.length === 0) {
      return;
    }

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headings.length === 0) {
      return;
    }

    const syncActiveHeadingByScroll = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (nearBottom) {
        setActiveId(headings[headings.length - 1].id);
        return;
      }

      const threshold = 110;
      let currentId = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= threshold) {
          currentId = heading.id;
        } else {
          break;
        }
      }
      setActiveId(currentId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      {
        rootMargin: "-20% 0px -70% 0px",
        threshold: 0,
      }
    );

    for (const heading of headings) {
      observer.observe(heading);
    }

    window.addEventListener("scroll", syncActiveHeadingByScroll, { passive: true });
    syncActiveHeadingByScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", syncActiveHeadingByScroll);
    };
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  if (variant === "mobile") {
    return (
      <details className={`${styles.mobileToc} no-print`}>
        <summary className={styles.mobileSummary}>본문 목차 ({items.length})</summary>
        <nav aria-label="본문 목차">
          <ul className={styles.tocList}>
            {items.map((item) => (
              <li
                key={item.id}
                className={item.level === 3 ? styles.itemLevel3 : styles.itemLevel2}
              >
                <a
                  href={`#${item.id}`}
                  aria-current={activeId === item.id ? "location" : undefined}
                  className={`${styles.tocLink} ${activeId === item.id ? styles.active : ""}`}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    );
  }

  return (
    <aside className={`${styles.desktopToc} no-print`}>
      <nav className={styles.stickyNav} aria-label="본문 목차">
        <p className={styles.tocHeading}>본문 목차</p>
        <ul className={styles.tocList}>
          {items.map((item) => (
            <li
              key={item.id}
              className={item.level === 3 ? styles.itemLevel3 : styles.itemLevel2}
            >
              <a
                href={`#${item.id}`}
                aria-current={activeId === item.id ? "location" : undefined}
                className={`${styles.tocLink} ${activeId === item.id ? styles.active : ""}`}
                onClick={() => setActiveId(item.id)}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
