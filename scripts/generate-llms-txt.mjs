import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = process.cwd();
const SITE_CONFIG_PATH = path.join(ROOT, "config", "site.json");
const RESUME_DIR = path.join(ROOT, "content", "resume");
const BLOG_DIR = path.join(ROOT, "content", "blog", "posts");
const PUBLIC_DIR = path.join(ROOT, "public");

const SKILL_CATEGORY_ORDER = [
  "Backend Core",
  "Database",
  "Security & Auth",
  "AI Engineering",
  "Infra & Cloud",
  "Quality & Testing",
  "Fullstack",
  "Planning & Leading",
  "Computer Science & Security",
  "Systems & Tooling",
];

function loadSiteConfig() {
  const raw = fs.readFileSync(SITE_CONFIG_PATH, "utf-8");
  return JSON.parse(raw);
}

function readMd(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  return matter(raw);
}

function normalizeCareerBody(markdown, siteUrl) {
  return markdown
    .trim()
    .replace(/^### /gm, "##### ")
    .replace(/^## /gm, "#### ")
    .replace(/\]\(\/blog\//g, `](${siteUrl}/blog/`);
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

function readAllBlogPosts() {
  const filePaths = collectBlogFilesRecursive(BLOG_DIR).sort();
  const seenSlugs = new Map();
  const posts = filePaths.map((filePath) => {
    const parsed = readMd(filePath);
    const relativePath = path.relative(BLOG_DIR, filePath);
    const fallbackSlug = path.basename(filePath).replace(/\.(mdx|md)$/i, "");
    const rawSlug = typeof parsed.data.slug === "string" ? parsed.data.slug.trim() : "";
    const slug = rawSlug || fallbackSlug;
    if (seenSlugs.has(slug)) {
      throw new Error(
        `Duplicate blog post slug "${slug}" found in "${seenSlugs.get(slug)}" and "${relativePath}".`
      );
    }
    seenSlugs.set(slug, relativePath);
    return {
      ...parsed,
      data: {
        ...parsed.data,
        slug,
      },
    };
  });

  return posts.sort((a, b) => {
    const dateA = String(a.data.date ?? "");
    const dateB = String(b.data.date ?? "");
    if (dateA !== dateB) {
      return dateA < dateB ? 1 : -1;
    }
    return String(a.data.slug).localeCompare(String(b.data.slug));
  });
}

function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const siteConfig = loadSiteConfig();
  const siteUrl = String(siteConfig.siteUrl ?? "").replace(/\/+$/, "");
  if (!siteUrl) {
    throw new Error("`siteUrl` is missing in `config/site.json`.");
  }

  const profile = readMd(path.join(RESUME_DIR, "profile.md"));
  const ai = readMd(path.join(RESUME_DIR, "ai-engineering.md"));
  const skillTree = JSON.parse(
    fs.readFileSync(path.join(RESUME_DIR, "skill-tree.json"), "utf-8")
  );
  const extras = JSON.parse(
    fs.readFileSync(path.join(RESUME_DIR, "extras.json"), "utf-8")
  );

  const careerFiles = fs
    .readdirSync(path.join(RESUME_DIR, "careers"))
    .filter((file) => file.endsWith(".md"))
    .sort();
  const careers = careerFiles
    .map((file) => readMd(path.join(RESUME_DIR, "careers", file)))
    .sort((a, b) => Number(a.data.order ?? 99) - Number(b.data.order ?? 99));

  const posts = readAllBlogPosts();

  const lines = [];
  lines.push(`# ${profile.data.name} (${profile.data.englishName}) — ${profile.data.role}`);
  lines.push("");
  lines.push(`> ${profile.data.headline}`);
  lines.push("");
  lines.push("## Links & Artifacts");
  lines.push(`- Web Resume: ${siteUrl}/`);
  lines.push(`- Printable PDF: ${siteUrl}/resume.pdf`);
  lines.push(`- Engineering Blog: ${siteUrl}/blog/`);
  lines.push(`- GitHub: ${profile.data.contacts?.github ?? ""}`);
  lines.push(`- Email: ${profile.data.contacts?.email ?? ""}`);
  if (profile.data.contacts?.linkedin) {
    lines.push(`- LinkedIn: ${profile.data.contacts.linkedin}`);
  }
  lines.push(`- Location: ${profile.data.location ?? ""}`);
  lines.push("");

  if (Array.isArray(profile.data.highlights) && profile.data.highlights.length > 0) {
    lines.push("## Key Highlights");
    lines.push("");
    for (const item of profile.data.highlights) {
      lines.push(`- **${item.label}**: ${item.value} — ${item.detail}`);
    }
    lines.push("");
  }

  lines.push(profile.content.trim());
  lines.push("");
  lines.push("## Work Experience");
  lines.push("");

  for (const career of careers) {
    const start = String(career.data.totalPeriod?.start ?? "").replace("-", ".");
    const end = career.data.totalPeriod?.current
      ? "현재"
      : String(career.data.totalPeriod?.end ?? "").replace("-", ".");
    lines.push(`### ${career.data.company} (${career.data.department}) | ${start} ~ ${end}`);
    lines.push("");

    if (Array.isArray(career.data.phases) && career.data.phases.length > 0) {
      for (const phase of career.data.phases) {
        lines.push(`- **${phase.role}** (${phase.period}): ${phase.summary}`);
        if (Array.isArray(phase.techStack) && phase.techStack.length > 0) {
          lines.push(`  - Tech Stack: ${phase.techStack.join(", ")}`);
        }
        if (phase.backendValue) {
          lines.push(`  - Backend Value: ${phase.backendValue}`);
        }
      }
      lines.push("");
    }

    lines.push(normalizeCareerBody(career.content, siteUrl));
    lines.push("");
  }

  lines.push(`## ${ai.data.title} (${ai.data.period})`);
  lines.push("");
  lines.push(`> ${ai.data.headline}`);
  lines.push("");
  if (Array.isArray(ai.data.tools) && ai.data.tools.length > 0) {
    lines.push(`- Tools: ${ai.data.tools.join(" · ")}`);
    lines.push("");
  }
  lines.push(ai.content.trim().replace(/\]\(\/blog\//g, `](${siteUrl}/blog/`));
  lines.push("");

  lines.push("## Career Milestones & Skill Evolution");
  lines.push("");
  const sortedMilestones = [...(skillTree.milestones ?? [])].sort(
    (a, b) => Number(a.index ?? 99) - Number(b.index ?? 99)
  );
  for (const milestone of sortedMilestones) {
    lines.push(`- **${milestone.period} — ${milestone.label}**: ${milestone.summary}`);
  }
  lines.push("");

  lines.push("## Verified Technical Skills");
  lines.push("");
  const sortedSkills = [...(skillTree.skills ?? [])].sort((a, b) => {
    const ia = SKILL_CATEGORY_ORDER.indexOf(a.category);
    const ib = SKILL_CATEGORY_ORDER.indexOf(b.category);
    if (ia !== ib) {
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    }
    return Number(a.tier ?? 0) - Number(b.tier ?? 0);
  });
  for (const skill of sortedSkills) {
    lines.push(`- **${skill.name}** (${skill.category}): ${skill.shortContext}`);
  }
  lines.push("");

  lines.push("## Education, Certifications & Training");
  lines.push("");
  for (const edu of extras.education ?? []) {
    lines.push(`- Education: ${edu.school} ${edu.major} (${edu.period}, ${edu.status})`);
  }
  for (const cert of extras.certifications ?? []) {
    lines.push(`- Certification: ${cert.name} — ${cert.issuer} (${cert.date})`);
  }
  for (const tr of extras.training ?? []) {
    lines.push(`- Training: ${tr.name} (${tr.period}) — ${tr.summary}`);
  }
  lines.push("");

  lines.push("## Featured Technical Articles");
  lines.push("");
  for (const post of posts) {
    lines.push(
      `- [${post.data.title}](${siteUrl}/blog/${post.data.slug}/) (${post.data.date}): ${post.data.summary}`
    );
  }
  lines.push("");

  const outputText = lines.join("\n");
  const outPath = path.join(PUBLIC_DIR, "llms.txt");
  fs.writeFileSync(outPath, outputText, "utf-8");
  console.log(`[llms.txt] Generated ${outPath} (${Buffer.byteLength(outputText, "utf-8")} bytes)`);
}

try {
  main();
} catch (err) {
  console.error("[llms.txt] Generation failed:", err);
  process.exit(1);
}
