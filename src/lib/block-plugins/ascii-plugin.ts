import { escapeBlockHtml } from "./registry";
import type { BlockPlugin } from "./types";

function extractAsciiDiagramLabel(code: string): string {
  const firstLine = code
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (firstLine && firstLine.startsWith("[") && firstLine.endsWith("]")) {
    const inner = firstLine.slice(1, -1).trim();
    if (inner.length > 0) {
      return `아키텍처 다이어그램: ${inner}`;
    }
  }
  return "아키텍처 다이어그램";
}

export const asciiBlockPlugin: BlockPlugin = {
  name: "ascii",
  aliases: ["", "text", "plaintext", "txt"],
  render({ lang, code }) {
    const safeLangAttr = escapeBlockHtml(lang || "text");
    const asciiLabel = escapeBlockHtml(extractAsciiDiagramLabel(code));
    const escapedCode = escapeBlockHtml(code);
    const headerHtml =
      '<div class="code-figure-header"><span class="code-figure-lang">다이어그램</span><button type="button" class="code-copy-btn" data-copy-btn="true" aria-label="코드 복사">복사</button></div>';
    return `<div class="code-figure" data-code-figure="true" data-lang="${safeLangAttr}">${headerHtml}<figure class="code-figure-ascii" role="img" aria-label="${asciiLabel}"><pre aria-hidden="true"><code>${escapedCode}</code></pre></figure></div>\n`;
  },
};
