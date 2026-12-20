import type { Metadata } from "next";
import {
  getAiEngineering,
  getAllBlogPosts,
  getCareers,
  getExtras,
  getProfile,
  getSkillTree,
} from "@/lib/content";
import { ROUTES } from "@/lib/site";
import { ResumeView } from "@/components/ResumeView";

export function generateMetadata(): Metadata {
  return {
    alternates: {
      canonical: ROUTES.HOME,
    },
  };
}

export default function HomePage() {
  const profile = getProfile();
  const careers = getCareers();
  const aiEngineering = getAiEngineering();
  const skillTree = getSkillTree();
  const extras = getExtras();
  const allPosts = getAllBlogPosts();
  const featuredPosts = allPosts.filter((post) => post.featuredInResume);

  return (
    <ResumeView
      profile={profile}
      careers={careers}
      aiEngineering={aiEngineering}
      skillTree={skillTree}
      extras={extras}
      featuredPosts={featuredPosts}
      totalPostCount={allPosts.length}
    />
  );
}
