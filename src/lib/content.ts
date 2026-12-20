import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";
import sanitizeHtml from "sanitize-html";
import { bundledLanguages, createHighlighter, type BundledLanguage, type Highlighter } from "shiki";
import type {
  AiBeforeAfter,
  AiEngineeringData,
  AiMetric,
  AiPillar,
  BlogPost,
  BlogPostSummary,
  BlogTocItem,
  CareerData,
  CareerPhase,
  CareerProject,
  CareerProjectItem,
  ExtrasData,
  ProfileData,
  ProfileHighlight,
  ProfileSummaryPoint,
  SkillTreeData,
} from "@/types/content";
import { renderShikiCodeFigure, resolveBlockPlugin } from "./block-plugins";

export { formatPeriodLabel } from "./format";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const RESUME_ROOT = path.join(CONTENT_ROOT, "resume");
const BLOG_POSTS_ROOT = path.join(CONTENT_ROOT, "blog", "posts");

const CHARS_PER_MINUTE = 500;
const FENCED_CODE_SEGMENT_RE = /(```[\s\S]*?```)/g;
const KOREAN_BOLD_ADJACENT_RE = /(?<!\*)\*\*([^\n*]+?[)\]}"'”’])\*\*(?=[가-힣])/g;
const INLINE_CODE_OR_MARK_RE = /(`[^`\n]+`|(?<!=)==(?:`[^`\n]+`|[^=\n])+?==(?!=))/g;

const SHIKI_THEMES = {
  light: "github-light",
  dark: "github-dark-dimmed",
} as const;

const SHIKI_STYLE_RULES: Record<string, RegExp[]> = {
  "--shiki-light": [/^#[0-9a-fA-F]{3,8}$/],
  "--shiki-dark": [/^#[0-9a-fA-F]{3,8}$/],
  "--shiki-light-bg": [/^#[0-9a-fA-F]{3,8}$/],
  "--shiki-dark-bg": [/^#[0-9a-fA-F]{3,8}$/],
  "--shiki-light-font-style": [/^(normal|italic)$/],
  "--shiki-dark-font-style": [/^(normal|italic)$/],
  "--shiki-light-font-weight": [/^(normal|bold|[1-9]00)$/],
  "--shiki-dark-font-weight": [/^(normal|bold|[1-9]00)$/],
  "--shiki-light-text-decoration": [/^(none|underline|line-through)$/],
  "--shiki-dark-text-decoration": [/^(none|underline|line-through)$/],
};

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "div",
    "h2",
    "h3",
    "h4",
    "p",
    "ul",
    "ol",
    "li",
    "blockquote",
    "pre",
    "code",
    "span",
    "strong",
    "em",
    "mark",
    "a",
    "hr",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "figure",
    "figcaption",
    "button",
    "br",
  ],
  allowedAttributes: {
    div: [
      "class",
      "data-code-figure",
      "data-lang",
      "data-mermaid-stage",
      "role",
      "aria-label",
    ],
    figure: [
      "class",
      "role",
      "aria-label",
      "data-block-plugin",
      "data-mermaid-diagram",
      "data-mermaid-state",
    ],
    button: [
      "type",
      "class",
      "data-copy-btn",
      "data-mermaid-toggle",
      "aria-label",
      "aria-expanded",
    ],
    h2: ["id", "class"],
    h3: ["id", "class"],
    h4: ["id", "class"],
    a: ["href", "target", "rel", "class"],
    pre: ["class", "style", "aria-hidden", "tabindex", "data-mermaid-source"],
    code: ["class"],
    span: ["class", "style"],
    th: ["align", "class"],
    td: ["align", "class"],
  },
  allowedStyles: {
    pre: SHIKI_STYLE_RULES,
    span: SHIKI_STYLE_RULES,
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (tagName, attribs) =>
      attribs.target === "_blank"
        ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } }
        : { tagName, attribs },
  },
};

let highlighterPromise: Promise<Highlighter> | null = null;

function getShikiHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [SHIKI_THEMES.light, SHIKI_THEMES.dark],
      langs: [],
    });
  }
  return highlighterPromise;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isBundledLanguage(lang: string): lang is BundledLanguage {
  return Object.prototype.hasOwnProperty.call(bundledLanguages, lang);
}

function stripInlineHtmlAndMarkdown(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, "")
    .replace(/[`*_~]/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function calculateReadingMinutes(markdownBody: string): number {
  const withoutCode = markdownBody.replace(FENCED_CODE_SEGMENT_RE, "");
  const plainText = withoutCode.replace(/[#*`|\[\]()>-]/g, "").replace(/\s+/g, "");
  return Math.max(1, Math.ceil(plainText.length / CHARS_PER_MINUTE));
}

function replaceInlineHighlightMarks(segment: string): string {
  return segment.replace(INLINE_CODE_OR_MARK_RE, (match) => {
    if (match.startsWith("`")) {
      return match;
    }
    return `<mark>${match.slice(2, -2)}</mark>`;
  });
}

export function preprocessKoreanBold(markdown: string): string {
  return markdown
    .split(FENCED_CODE_SEGMENT_RE)
    .map((segment) => {
      if (segment.startsWith("```")) {
        return segment;
      }
      const boldFixed = segment.replace(KOREAN_BOLD_ADJACENT_RE, "<strong>$1</strong>");
      return replaceInlineHighlightMarks(boldFixed);
    })
    .join("");
}

export function slugifyHeading(text: string): string {
  const normalized = stripInlineHtmlAndMarkdown(text)
    .toLowerCase()
    .replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return normalized || "section";
}

interface RenderedMarkdownResult {
  html: string;
  toc: BlogTocItem[];
}

async function renderMarkdown(md: string): Promise<RenderedMarkdownResult> {
  const preprocessed = preprocessKoreanBold(md);
  const toc: BlogTocItem[] = [];
  const slugCounts = new Map<string, number>();
  const highlightedBlocks = new Map<Tokens.Code, string>();

  const markedInstance = new Marked({
    gfm: true,
    breaks: false,
  });

  markedInstance.use({
    async: true,
    async walkTokens(token) {
      if (token.type !== "code") {
        return;
      }
      const codeToken = token as Tokens.Code;
      const rawLang = (codeToken.lang ?? "").trim().split(/\s+/)[0]?.toLowerCase() ?? "";
      if (resolveBlockPlugin(rawLang)) {
        return;
      }

      const highlighter = await getShikiHighlighter();
      const targetLang: BundledLanguage | "text" = isBundledLanguage(rawLang) ? rawLang : "text";
      if (targetLang !== "text" && !highlighter.getLoadedLanguages().includes(targetLang)) {
        await highlighter.loadLanguage(targetLang);
      }

      const shikiHtml = highlighter.codeToHtml(codeToken.text, {
        lang: targetLang,
        themes: {
          light: SHIKI_THEMES.light,
          dark: SHIKI_THEMES.dark,
        },
        defaultColor: false,
      });
      highlightedBlocks.set(codeToken, shikiHtml);
    },
    renderer: {
      heading(token: Tokens.Heading): string {
        const inlineHtml = this.parser.parseInline(token.tokens);
        const plainText = stripInlineHtmlAndMarkdown(inlineHtml);
        const baseSlug = slugifyHeading(plainText);
        const count = (slugCounts.get(baseSlug) ?? 0) + 1;
        slugCounts.set(baseSlug, count);
        const id = count === 1 ? baseSlug : `${baseSlug}-${count}`;

        if (token.depth === 2 || token.depth === 3) {
          toc.push({
            id,
            text: plainText,
            level: token.depth,
          });
        }

        return `<h${token.depth} id="${escapeHtml(id)}">${inlineHtml}</h${token.depth}>\n`;
      },
      code(token: Tokens.Code): string {
        const rawLang = (token.lang ?? "").trim().split(/\s+/)[0]?.toLowerCase() ?? "";
        const plugin = resolveBlockPlugin(rawLang);
        if (plugin) {
          return plugin.render({ lang: rawLang, code: token.text });
        }
        return renderShikiCodeFigure(rawLang, token.text, highlightedBlocks.get(token));
      },
    },
  });

  const rawHtml = await markedInstance.parse(preprocessed);
  const sanitized = sanitizeHtml(rawHtml, SANITIZE_OPTIONS);
  return { html: sanitized, toc };
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

function parseProfileHighlights(value: unknown): ProfileHighlight[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = (item ?? {}) as Record<string, unknown>;
    return {
      label: String(record.label ?? ""),
      value: String(record.value ?? ""),
      detail: String(record.detail ?? ""),
    };
  });
}

function parseProfileSummaryPoints(value: unknown): ProfileSummaryPoint[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = (item ?? {}) as Record<string, unknown>;
    return {
      title: String(record.title ?? ""),
      body: String(record.body ?? ""),
    };
  });
}

function parseCareerProjectItems(value: unknown): CareerProjectItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = (item ?? {}) as Record<string, unknown>;
    return {
      title: String(record.title ?? ""),
      metric: String(record.metric ?? ""),
      problem: String(record.problem ?? ""),
      solution: String(record.solution ?? ""),
      result: String(record.result ?? ""),
      tags: toStringArray(record.tags),
      blogSlug: record.blogSlug ? String(record.blogSlug) : undefined,
    };
  });
}

function parseCareerProjects(value: unknown): CareerProject[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.map((project) => {
    const record = (project ?? {}) as Record<string, unknown>;
    return {
      id: String(record.id ?? ""),
      title: String(record.title ?? ""),
      period: String(record.period ?? ""),
      ownership: record.ownership ? String(record.ownership) : undefined,
      scale: record.scale ? String(record.scale) : undefined,
      items: parseCareerProjectItems(record.items),
    };
  });
}

function parseCareerPhases(value: unknown): CareerPhase[] {
  if (!Array.isArray(value)) return [];
  return value.map((phase) => {
    const record = (phase ?? {}) as Record<string, unknown>;
    return {
      id: String(record.id ?? ""),
      role: String(record.role ?? ""),
      period: String(record.period ?? ""),
      weight: record.weight === "primary" ? "primary" : "supporting",
      summary: String(record.summary ?? ""),
      backendValue: record.backendValue ? String(record.backendValue) : undefined,
      techStack: toStringArray(record.techStack),
      projects: parseCareerProjects(record.projects),
      highlights: Array.isArray(record.highlights) ? toStringArray(record.highlights) : undefined,
    };
  });
}

function parseAiMetrics(value: unknown): AiMetric[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = (item ?? {}) as Record<string, unknown>;
    return {
      label: String(record.label ?? ""),
      value: String(record.value ?? ""),
      note: String(record.note ?? ""),
    };
  });
}

function parseAiPillars(value: unknown): AiPillar[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = (item ?? {}) as Record<string, unknown>;
    const rawSlug = record.blogSlug;
    return {
      id: String(record.id ?? ""),
      title: String(record.title ?? ""),
      blogSlug: typeof rawSlug === "string" && rawSlug.trim().length > 0 ? rawSlug.trim() : null,
      points: toStringArray(record.points),
    };
  });
}

function parseAiBeforeAfter(value: unknown): AiBeforeAfter[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = (item ?? {}) as Record<string, unknown>;
    return {
      area: String(record.area ?? ""),
      before: String(record.before ?? ""),
      after: String(record.after ?? ""),
    };
  });
}

export function getProfile(): ProfileData {
  const filePath = path.join(RESUME_ROOT, "profile.md");
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const contacts = (data.contacts ?? {}) as Record<string, unknown>;

  return {
    name: String(data.name ?? ""),
    englishName: String(data.englishName ?? ""),
    role: String(data.role ?? ""),
    headline: String(data.headline ?? ""),
    careerStart: String(data.careerStart ?? ""),
    backendStart: String(data.backendStart ?? ""),
    location: String(data.location ?? ""),
    contacts: {
      email: String(contacts.email ?? ""),
      github: String(contacts.github ?? ""),
      blog: String(contacts.blog ?? ""),
      linkedin: contacts.linkedin ? String(contacts.linkedin) : undefined,
    },
    pdfDownloadPath: String(data.pdfDownloadPath ?? "/resume.pdf"),
    llmsTxtPath: String(data.llmsTxtPath ?? "/llms.txt"),
    highlights: parseProfileHighlights(data.highlights),
    summaryPoints: parseProfileSummaryPoints(data.summaryPoints),
    summaryRaw: content.trim(),
  };
}

export function getCareers(): CareerData[] {
  const careersDir = path.join(RESUME_ROOT, "careers");
  const files = fs
    .readdirSync(careersDir)
    .filter((file) => file.endsWith(".md"))
    .sort();

  const items: CareerData[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(careersDir, file), "utf-8");
    const { data, content } = matter(raw);
    const totalPeriod = (data.totalPeriod ?? {}) as Record<string, unknown>;

    return {
      id: String(data.id ?? file.replace(/\.md$/, "")),
      company: String(data.company ?? ""),
      department: String(data.department ?? ""),
      totalPeriod: {
        start: String(totalPeriod.start ?? ""),
        end: totalPeriod.end ? String(totalPeriod.end) : null,
        current: Boolean(totalPeriod.current),
      },
      order: Number(data.order ?? 99),
      phases: parseCareerPhases(data.phases),
      bodyRaw: content.trim(),
    };
  });

  return items.sort((a, b) => a.order - b.order);
}

export function getAiEngineering(): AiEngineeringData {
  const filePath = path.join(RESUME_ROOT, "ai-engineering.md");
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  return {
    title: String(data.title ?? "AI 활용 및 검증 체계"),
    scope: String(data.scope ?? ""),
    headline: String(data.headline ?? ""),
    period: String(data.period ?? ""),
    blogCategory: data.blogCategory ? String(data.blogCategory) : undefined,
    tools: toStringArray(data.tools),
    relatedPosts: toStringArray(data.relatedPosts),
    metrics: parseAiMetrics(data.metrics),
    pillars: parseAiPillars(data.pillars),
    beforeAfter: parseAiBeforeAfter(data.beforeAfter),
    bodyRaw: content.trim(),
  };
}

export function getSkillTree(): SkillTreeData {
  const filePath = path.join(RESUME_ROOT, "skill-tree.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as SkillTreeData;
}

export function getExtras(): ExtrasData {
  const filePath = path.join(RESUME_ROOT, "extras.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as ExtrasData;
}

interface ParsedBlogFile {
  filePath: string;
  relativePath: string;
  folderCategory: string | null;
  data: Record<string, unknown>;
  bodyRaw: string;
  slug: string;
  category: string;
}

function collectBlogFilePaths(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) {
    return out;
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectBlogFilePaths(fullPath, out);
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

function readParsedBlogFiles(): ParsedBlogFile[] {
  const filePaths = collectBlogFilePaths(BLOG_POSTS_ROOT).sort();
  const seenSlugs = new Map<string, string>();
  const parsed: ParsedBlogFile[] = [];

  for (const filePath of filePaths) {
    const relativePath = path.relative(BLOG_POSTS_ROOT, filePath);
    const segments = relativePath.split(/[/\\]/);
    const folderCategory = segments.length > 1 ? segments[0] : null;
    const baseName = path.basename(filePath);
    const fallbackSlug = baseName.replace(/\.(mdx|md)$/i, "");

    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);
    const record = (data ?? {}) as Record<string, unknown>;
    const rawSlug = typeof record.slug === "string" ? record.slug.trim() : "";
    const slug = rawSlug || fallbackSlug;

    const previousPath = seenSlugs.get(slug);
    if (previousPath) {
      throw new Error(
        `Duplicate blog post slug "${slug}" found in "${previousPath}" and "${relativePath}".`
      );
    }
    seenSlugs.set(slug, relativePath);

    const rawCategory = typeof record.category === "string" ? record.category.trim() : "";
    const category = rawCategory || folderCategory || "engineering";

    parsed.push({
      filePath,
      relativePath,
      folderCategory,
      data: record,
      bodyRaw: content.trim(),
      slug,
      category,
    });
  }

  return parsed;
}

export function getAllBlogPosts(): BlogPostSummary[] {
  const files = readParsedBlogFiles();

  const posts: BlogPostSummary[] = files.map((entry) => ({
    title: String(entry.data.title ?? entry.slug),
    slug: entry.slug,
    date: String(entry.data.date ?? ""),
    summary: String(entry.data.summary ?? ""),
    category: entry.category,
    tags: toStringArray(entry.data.tags),
    readingMinutes: calculateReadingMinutes(entry.bodyRaw),
    relatedCareerId: entry.data.relatedCareerId ? String(entry.data.relatedCareerId) : undefined,
    featuredInResume: Boolean(entry.data.featuredInResume),
  }));

  return posts.sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    return a.slug.localeCompare(b.slug);
  });
}

export interface AdjacentBlogPosts {
  olderPost: BlogPostSummary | null;
  newerPost: BlogPostSummary | null;
}

export function getAdjacentBlogPosts(slug: string): AdjacentBlogPosts {
  const posts = getAllBlogPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) {
    return { olderPost: null, newerPost: null };
  }

  return {
    newerPost: index > 0 ? posts[index - 1] : null,
    olderPost: index < posts.length - 1 ? posts[index + 1] : null,
  };
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const files = readParsedBlogFiles();
  const matched = files.find((entry) => entry.slug === slug);
  if (!matched) {
    return null;
  }

  const rendered = await renderMarkdown(matched.bodyRaw);

  return {
    title: String(matched.data.title ?? matched.slug),
    slug: matched.slug,
    date: String(matched.data.date ?? ""),
    summary: String(matched.data.summary ?? ""),
    category: matched.category,
    tags: toStringArray(matched.data.tags),
    readingMinutes: calculateReadingMinutes(matched.bodyRaw),
    relatedCareerId: matched.data.relatedCareerId
      ? String(matched.data.relatedCareerId)
      : undefined,
    featuredInResume: Boolean(matched.data.featuredInResume),
    bodyHtml: rendered.html,
    bodyRaw: matched.bodyRaw,
    toc: rendered.toc,
  };
}
