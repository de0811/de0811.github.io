"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES, SITE_CONFIG } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./SiteHeader.module.scss";

interface SiteHeaderProps {
  name: string;
  role: string;
  githubUrl: string;
  pdfPath: string;
  validBlogSlugs: string[];
}

export function SiteHeader({ name, role, githubUrl, pdfPath, validBlogSlugs }: SiteHeaderProps) {
  const pathname = usePathname() ?? "";
  const isResume =
    pathname === ROUTES.HOME || pathname === ROUTES.RESUME || pathname === "/resume";
  const isBlog =
    pathname === ROUTES.BLOG ||
    pathname === "/blog" ||
    validBlogSlugs.some(
      (slug) => pathname === `${ROUTES.BLOG}${slug}/` || pathname === `${ROUTES.BLOG}${slug}`
    );

  return (
    <header className={`${styles.header} no-print`}>
      <div className={`container ${styles.inner}`}>
        <Link href={ROUTES.HOME} className={styles.brand}>
          <span className={styles.brandName}>{name}</span>
          <span className={styles.brandRole}>{role}</span>
        </Link>

        <div className={styles.rightCluster}>
          <nav className={styles.nav} aria-label="주 메뉴">
            <Link
              href={ROUTES.HOME}
              className={`${styles.navLink} ${isResume ? styles.active : ""}`}
              aria-current={isResume ? "page" : undefined}
            >
              이력서
            </Link>
            <Link
              href={ROUTES.BLOG}
              className={`${styles.navLink} ${isBlog ? styles.active : ""}`}
              aria-current={isBlog ? "page" : undefined}
            >
              블로그
            </Link>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.navLink} ${styles.githubLink}`}
            >
              GitHub
            </a>
            <a
              href={pdfPath}
              download={SITE_CONFIG.pdfDownloadFilename}
              className={styles.pdfLink}
            >
              PDF
            </a>
          </nav>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
