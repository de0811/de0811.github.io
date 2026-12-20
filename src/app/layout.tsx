import type { Metadata } from "next";
import { getAllBlogPosts, getProfile } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { SiteHeader } from "@/components/SiteHeader";
import "@/styles/globals.scss";
import "@/styles/print.scss";

const THEME_INIT_SCRIPT = `(function(){try{var k="theme";var v=window.localStorage.getItem(k);var valid=v==="light"||v==="dark"||v==="system";if(v!==null&&!valid){window.localStorage.removeItem(k);v="system";}var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;var resolved=v==="light"||v==="dark"?v:(prefersDark?"dark":"light");document.documentElement.setAttribute("data-theme",resolved);}catch(e){var fallbackDark=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-theme",fallbackDark?"dark":"light");}})();`;

export function generateMetadata(): Metadata {
  const profile = getProfile();
  const title = `${profile.name} (${profile.englishName}) — ${profile.role}`;

  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    title,
    description: profile.headline,
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: `${profile.name} (${profile.englishName})`,
      title,
      description: profile.headline,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${profile.name} — ${profile.role}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: profile.headline,
      images: ["/og-image.png"],
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "32x32" },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = getProfile();
  const validBlogSlugs = getAllBlogPosts().map((post) => post.slug);

  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link no-print">
          본문으로 건너뛰기
        </a>
        <SiteHeader
          name={profile.name}
          role={profile.role}
          githubUrl={profile.contacts.github}
          pdfPath={profile.pdfDownloadPath}
          validBlogSlugs={validBlogSlugs}
        />
        <main id="main-content">{children}</main>
        <footer className="site-footer no-print">
          <div className="container footer-inner">
            <span>
              © {SITE_CONFIG.copyrightYear} {profile.englishName}
            </span>
            <div className="footer-links">
              <a href={profile.pdfDownloadPath} download={SITE_CONFIG.pdfDownloadFilename}>
                resume.pdf
              </a>
              <a href={profile.llmsTxtPath}>llms.txt</a>
              <a href={profile.contacts.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
