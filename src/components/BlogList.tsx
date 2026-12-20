"use client";

import { useMemo, useRef } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { BlogPostSummary } from "@/types/content";
import { getBlogCategoryLabel } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import styles from "./BlogList.module.scss";

interface BlogListProps {
  posts: BlogPostSummary[];
}

export function BlogList({ posts }: BlogListProps) {
  const router = useRouter();
  const pathname = usePathname() ?? ROUTES.BLOG;
  const searchParams = useSearchParams();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      set.add(post.category);
    }
    return ["all", ...Array.from(set)];
  }, [posts]);

  const rawCategory = searchParams.get("category");
  const selectedCategory =
    rawCategory && categories.includes(rawCategory) ? rawCategory : "all";

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "all") {
      return posts;
    }
    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory]);

  function handleSelectCategory(category: string): void {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (category === "all") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", category);
    }
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number): void {
    const total = categories.length;
    if (total === 0) return;

    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % total;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    const targetCategory = categories[nextIndex];
    if (targetCategory) {
      handleSelectCategory(targetCategory);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <section className={`container ${styles.wrapper}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>Engineering Blog</h1>
        <p className={styles.subtitle}>
          실무 백엔드 아키텍처, 대용량·동시성 문제 해결, AI 활용과 검증 체계 구축 기록을
          정리합니다.
        </p>

        <div className={styles.filterBar} role="tablist" aria-label="글 카테고리">
          {categories.map((category, index) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`blog-tab-${category}`}
                aria-selected={isActive}
                aria-controls="blog-post-panel"
                tabIndex={isActive ? 0 : -1}
                className={`${styles.filterBtn} ${isActive ? styles.filterActive : ""}`}
                onClick={() => handleSelectCategory(category)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {getBlogCategoryLabel(category)}
              </button>
            );
          })}
        </div>
      </header>

      <div
        id="blog-post-panel"
        role="tabpanel"
        aria-labelledby={`blog-tab-${selectedCategory}`}
        className={styles.list}
      >
        {filteredPosts.map((post) => (
          <Link key={post.slug} href={`${ROUTES.BLOG}${post.slug}/`} className={styles.row}>
            <div className={styles.meta}>
              <span className={styles.category}>
                {getBlogCategoryLabel(post.category)}
              </span>
              <span className={styles.date}>{post.date}</span>
              <span className={styles.readingTime}>약 {post.readingMinutes}분 읽기</span>
            </div>

            <div className={styles.titleRow}>
              <h2 className={styles.postTitle}>{post.title}</h2>
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
            </div>

            <p className={styles.summary}>{post.summary}</p>

            {post.tags.length > 0 && (
              <p className={styles.tagsLine}>{post.tags.join(" · ")}</p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
