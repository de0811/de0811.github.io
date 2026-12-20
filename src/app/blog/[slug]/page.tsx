import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAdjacentBlogPosts,
  getAllBlogPosts,
  getBlogPostBySlug,
  getProfile,
} from "@/lib/content";
import { getBlogCategoryLabel } from "@/lib/format";
import { ROUTES, SITE_CONFIG } from "@/lib/site";
import { BlogToc } from "@/components/BlogToc";
import { CodeCopyEnhancer } from "@/components/CodeCopyEnhancer";
import { MermaidEnhancer } from "@/components/MermaidEnhancer";
import styles from "./BlogPost.module.scss";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Not Found" };
  }

  const profile = getProfile();
  const title = `${post.title} — ${profile.name} ${SITE_CONFIG.blogTitleSuffix}`;
  const canonicalUrl = `${ROUTES.BLOG}${post.slug}/`;
  const siteName = `${profile.name} (${profile.englishName})`;

  return {
    title,
    description: post.summary,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      siteName,
      title,
      description: post.summary,
      url: canonicalUrl,
      publishedTime: post.date,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.summary,
      images: ["/og-image.png"],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const { olderPost, newerPost } = getAdjacentBlogPosts(post.slug);

  return (
    <article className={`container ${styles.article}`}>
      <div className={`${styles.topNav} no-print`}>
        <Link href={ROUTES.BLOG} className={styles.backLink}>
          ← 블로그 목록
        </Link>
      </div>

      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          <header className={styles.header}>
            <div className={styles.meta}>
              <span className={styles.category}>{getBlogCategoryLabel(post.category)}</span>
              <span className={styles.date}>{post.date}</span>
              <span className={styles.readingTime}>약 {post.readingMinutes}분 읽기</span>
            </div>
            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.summary}>{post.summary}</p>
            {post.tags.length > 0 && (
              <p className={styles.tagsLine}>{post.tags.join(" · ")}</p>
            )}
          </header>

          <BlogToc key={`${post.slug}-mobile`} items={post.toc} variant="mobile" />

          <div
            data-blog-body="true"
            className={`prose ${styles.body}`}
            dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
          />
          <CodeCopyEnhancer key={`copy-${post.slug}`} />
          <MermaidEnhancer key={`mermaid-${post.slug}`} />

          <nav className={`${styles.bottomNav} no-print`} aria-label="이전 및 다음 글 이동">
            <div className={styles.navSlot}>
              {olderPost && (
                <Link href={`${ROUTES.BLOG}${olderPost.slug}/`} className={styles.adjLink}>
                  <span className={styles.adjDir}>← 이전 글</span>
                  <span className={styles.adjTitle}>{olderPost.title}</span>
                </Link>
              )}
            </div>

            <div className={styles.navCenter}>
              <Link href={ROUTES.BLOG} className={styles.listLink}>
                블로그 목록
              </Link>
            </div>

            <div className={`${styles.navSlot} ${styles.navSlotRight}`}>
              {newerPost && (
                <Link href={`${ROUTES.BLOG}${newerPost.slug}/`} className={styles.adjLink}>
                  <span className={styles.adjDir}>다음 글 →</span>
                  <span className={styles.adjTitle}>{newerPost.title}</span>
                </Link>
              )}
            </div>
          </nav>
        </div>

        <BlogToc key={`${post.slug}-desktop`} items={post.toc} variant="desktop" />
      </div>
    </article>
  );
}
