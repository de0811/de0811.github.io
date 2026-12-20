import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 4173;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

function isInsideRoot(rootDir, targetPath) {
  const relative = path.relative(rootDir, targetPath);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function resolveRequestFile(rootDir, rawUrl) {
  const rawPathname = (rawUrl || "/").split("?")[0];
  let pathname;
  try {
    pathname = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }

  const candidate = path.resolve(rootDir, `.${pathname}`);
  if (!isInsideRoot(rootDir, candidate)) {
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const indexPath = path.join(candidate, "index.html");
    return fs.existsSync(indexPath) && fs.statSync(indexPath).isFile() ? indexPath : null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  const htmlCandidate = `${candidate}.html`;
  if (
    isInsideRoot(rootDir, htmlCandidate) &&
    fs.existsSync(htmlCandidate) &&
    fs.statSync(htmlCandidate).isFile()
  ) {
    return htmlCandidate;
  }

  return null;
}

function sendNotFound(res, rootDir) {
  const notFoundPage = path.join(rootDir, "404.html");
  if (fs.existsSync(notFoundPage) && fs.statSync(notFoundPage).isFile()) {
    res.writeHead(404, { "Content-Type": MIME_TYPES[".html"] });
    const stream = fs.createReadStream(notFoundPage);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": MIME_TYPES[".txt"] });
      }
      res.end("Internal Server Error");
    });
    stream.pipe(res);
    return;
  }
  res.writeHead(404, { "Content-Type": MIME_TYPES[".txt"] });
  res.end("Not Found");
}

function resolvePort() {
  if (!process.env.PORT) {
    return DEFAULT_PORT;
  }
  const parsed = Number.parseInt(process.env.PORT, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT environment variable: ${process.env.PORT}`);
  }
  return parsed;
}

export function startPreviewServer(rootDir, port = DEFAULT_PORT, host = DEFAULT_HOST) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const filePath = resolveRequestFile(rootDir, req.url);
      if (!filePath) {
        sendNotFound(res, rootDir);
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      const stream = fs.createReadStream(filePath);
      stream.on("error", () => {
        if (!res.headersSent) {
          res.writeHead(500, { "Content-Type": MIME_TYPES[".txt"] });
        }
        res.end("Internal Server Error");
      });
      stream.pipe(res);
    });

    server.on("error", reject);
    server.listen(port, host, () => {
      resolve(server);
    });
  });
}

async function main() {
  const indexPath = path.join(OUT_DIR, "index.html");
  if (!fs.existsSync(OUT_DIR) || !fs.existsSync(indexPath)) {
    throw new Error(
      "Build output directory `out/` or `out/index.html` does not exist. Run `npm run build` first."
    );
  }

  const port = resolvePort();
  const server = await startPreviewServer(OUT_DIR, port, DEFAULT_HOST);
  console.log(`[preview] Serving ${OUT_DIR} at http://${DEFAULT_HOST}:${port}/`);

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error("[preview] Server failed:", err);
    process.exit(1);
  });
}
