import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = process.cwd();
const SITE_CONFIG_PATH = path.join(ROOT, "config", "site.json");
const BLOG_POSTS_DIR = path.join(ROOT, "content", "blog", "posts");
const PUBLIC_DIR = path.join(ROOT, "public");
const SITEMAP_OUT_PATH = path.join(PUBLIC_DIR, "sitemap.xml");

function loadSiteConfig() {
  const raw = fs.readFileSync(SITE_CONFIG_PATH, "utf-8");
  return JSON.parse(raw);
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function ensureTrailingSlash(routePath) {
  if (!routePath.startsWith("/")) {
    return ensureTrailingSlash(`/${routePath}`);
  }
  return routePath.endsWith("/") ? routePath : `${routePath}/`;
}

function collectBlogFilesRecursive(dir, out = []) {
  if (!fs.existsSync(dir)) {
    return out;
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectBlogFilesRecursive(fullPath, out);
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }
    const lower = entry.name.toLowerCase();
    if (lower === "readme.md") {
      continue;
    }
    if (lower.endsWith(".mdx") || lower.endsWith(".md")) {
      out.push(fullPath);
    }
  }
  return out;
}

function readBlogEntries(blogRoute) {
  if (!fs.existsSync(BLOG_POSTS_DIR)) {
    return [];
  }

  const normalizedBlogRoute = ensureTrailingSlash(blogRoute);
  const files = collectBlogFilesRecursive(BLOG_POSTS_DIR).sort();
  const seenSlugs = new Map();

  const entries = files.map((filePath) => {
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data } = matter(raw);
    const relativePath = path.relative(BLOG_POSTS_DIR, filePath);
    const fallbackSlug = path.basename(filePath).replace(/\.(mdx|md)$/i, "");
    const rawSlug = typeof data.slug === "string" ? data.slug.trim() : "";
    const slug = rawSlug || fallbackSlug;
    if (seenSlugs.has(slug)) {
      throw new Error(
        `Duplicate blog post slug "${slug}" found in "${seenSlugs.get(slug)}" and "${relativePath}".`
      );
    }
    seenSlugs.set(slug, relativePath);
    const date = data.date ? String(data.date).trim() : null;

    return {
      path: ensureTrailingSlash(`${normalizedBlogRoute}${slug}`),
      lastmod: date,
    };
  });

  return entries.sort((a, b) => {
    const dateA = a.lastmod ?? "";
    const dateB = b.lastmod ?? "";
    if (dateA === dateB) {
      return a.path.localeCompare(b.path);
    }
    return dateA < dateB ? 1 : -1;
  });
}

function buildSitemapXml(siteUrl, urlEntries) {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const entry of urlEntries) {
    const loc = `${baseUrl}${ensureTrailingSlash(entry.path)}`;
    lines.push("  <url>");
    lines.push(`    <loc>${escapeXml(loc)}</loc>`);
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    lines.push("  </url>");
  }

  lines.push("</urlset>");
  lines.push("");
  return lines.join("\n");
}

function main() {
  const siteConfig = loadSiteConfig();
  const siteUrl = String(siteConfig.siteUrl ?? "").trim();
  if (!siteUrl) {
    throw new Error("`siteUrl` is missing in `config/site.json`.");
  }

  const routes = siteConfig.routes ?? {};
  const homeRoute = ensureTrailingSlash(String(routes.home ?? "/"));
  const resumeRoute = ensureTrailingSlash(String(routes.resume ?? "/resume/"));
  const blogRoute = ensureTrailingSlash(String(routes.blog ?? "/blog/"));

  const staticEntries = [
    { path: homeRoute, lastmod: null },
    { path: resumeRoute, lastmod: null },
    { path: blogRoute, lastmod: null },
  ];

  const blogEntries = readBlogEntries(blogRoute);
  const xml = buildSitemapXml(siteUrl, [...staticEntries, ...blogEntries]);

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.writeFileSync(SITEMAP_OUT_PATH, xml, "utf-8");
  console.log(
    `[sitemap] Generated ${SITEMAP_OUT_PATH} (${staticEntries.length + blogEntries.length} URLs)`
  );
}

try {
  main();
} catch (err) {
  console.error("[sitemap] Generation failed:", err);
  process.exit(1);
}
