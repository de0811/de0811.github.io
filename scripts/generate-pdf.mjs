import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = process.cwd();
const SITE_CONFIG_PATH = path.join(ROOT, "config", "site.json");
const OUT_DIR = path.join(ROOT, "out");
const PDF_OUT_PATH = path.join(OUT_DIR, "resume.pdf");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

function loadSiteUrl() {
  const raw = fs.readFileSync(SITE_CONFIG_PATH, "utf-8");
  const parsed = JSON.parse(raw);
  const siteUrl = String(parsed.siteUrl ?? "").replace(/\/+$/, "");
  if (!siteUrl) {
    throw new Error("`siteUrl` is missing in `config/site.json`.");
  }
  return siteUrl;
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(rootDir, urlPath);

      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
        filePath = `${filePath}.html`;
      }

      if (!fs.existsSync(filePath) || !filePath.startsWith(rootDir)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function findLocalChromiumExecutable() {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    const executablePath = findLocalChromiumExecutable();
    if (!executablePath) {
      throw new Error(
        "Chromium executable not found. Run `npx playwright install chromium` first."
      );
    }
    console.log(`[pdf] Using local browser executable: ${executablePath}`);
    return await chromium.launch({ headless: true, executablePath });
  }
}

async function main() {
  const indexPath = path.join(OUT_DIR, "index.html");
  if (!fs.existsSync(OUT_DIR) || !fs.existsSync(indexPath)) {
    throw new Error("Build output directory `out/` or `out/index.html` does not exist. Run `next build` first.");
  }

  const siteUrl = loadSiteUrl();
  const { server, port } = await startStaticServer(OUT_DIR);
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: "light", media: "print" });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });

    await page.evaluate(async (baseUrl) => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      // 인쇄 문서 내부 상대 경로를 배포 도메인 절대 경로로 변환
      document.querySelectorAll("a[href]").forEach((anchor) => {
        const href = anchor.getAttribute("href");
        if (href && href.startsWith("/")) {
          anchor.setAttribute("href", `${baseUrl}${href}`);
        }
      });
    }, siteUrl);

    await page.pdf({
      path: PDF_OUT_PATH,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    const stat = fs.statSync(PDF_OUT_PATH);
    console.log(`[pdf] Generated ${PDF_OUT_PATH} (${(stat.size / 1024).toFixed(1)} KB)`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error("[pdf] Generation failed:", err);
  process.exit(1);
});
