import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllBlogPosts, getProfile } from "@/lib/content";
import { ROUTES, SITE_CONFIG } from "@/lib/site";
import { BlogList } from "@/components/BlogList";

export function generateMetadata(): Metadata {
  const profile = getProfile();
  const title = `${SITE_CONFIG.blogTitleSuffix} — ${profile.name} (${profile.englishName})`;
  const description =
    "Java/Spring Boot 백엔드 아키텍처, 대용량·동시성 트러블슈팅, 결정론적 AI 엔지니어링 하니스 기록";
  const siteName = `${profile.name} (${profile.englishName})`;

  return {
    title,
    description,
    alternates: {
      canonical: ROUTES.BLOG,
    },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName,
      title,
      description,
      url: ROUTES.BLOG,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  return (
    <Suspense fallback={<div className="container">기술 글 목록을 불러오는 중입니다...</div>}>
      <BlogList posts={posts} />
    </Suspense>
  );
}
