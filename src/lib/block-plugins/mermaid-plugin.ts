import { escapeBlockHtml } from "./registry";
import type { BlockPlugin } from "./types";

export const mermaidBlockPlugin: BlockPlugin = {
  name: "mermaid",
  aliases: ["mermaid", "flowchart", "diagram"],
  render({ code }) {
    const escapedCode = escapeBlockHtml(code.trim());
    return [
      '<figure class="block-plugin block-mermaid" data-block-plugin="mermaid" data-mermaid-diagram="true" data-mermaid-state="pending">',
      '<div class="code-figure-header block-mermaid-header">',
      '<span class="code-figure-lang">흐름도</span>',
      '<button type="button" class="code-copy-btn" data-mermaid-toggle="true" aria-expanded="false">소스 보기</button>',
      "</div>",
      '<div class="block-mermaid-stage" data-mermaid-stage="true" role="img" aria-label="아키텍처 흐름도"></div>',
      `<pre class="mermaid-source" data-mermaid-source="true"><code>${escapedCode}</code></pre>`,
      "</figure>\n",
    ].join("");
  },
};
