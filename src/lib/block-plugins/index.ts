import { asciiBlockPlugin } from "./ascii-plugin";
import { mermaidBlockPlugin } from "./mermaid-plugin";
import { escapeBlockHtml, registerBlockPlugin, resolveBlockPlugin } from "./registry";

export type { BlockPlugin, BlockPluginContext } from "./types";
export { registerBlockPlugin, resolveBlockPlugin };

registerBlockPlugin(mermaidBlockPlugin);
registerBlockPlugin(asciiBlockPlugin);

export function renderShikiCodeFigure(
  lang: string,
  code: string,
  highlightedHtml?: string
): string {
  const displayLang = lang ? lang.toUpperCase() : "CODE";
  const safeLangAttr = escapeBlockHtml(lang || "text");
  const headerHtml = `<div class="code-figure-header"><span class="code-figure-lang">${escapeBlockHtml(displayLang)}</span><button type="button" class="code-copy-btn" data-copy-btn="true" aria-label="코드 복사">복사</button></div>`;
  const bodyHtml =
    highlightedHtml ?? `<pre class="shiki"><code>${escapeBlockHtml(code)}</code></pre>`;
  return `<div class="code-figure" data-code-figure="true" data-lang="${safeLangAttr}">${headerHtml}${bodyHtml}</div>\n`;
}
