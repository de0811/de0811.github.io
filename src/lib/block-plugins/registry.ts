import type { BlockPlugin } from "./types";

const pluginByAlias = new Map<string, BlockPlugin>();

export function escapeBlockHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function registerBlockPlugin(plugin: BlockPlugin): void {
  for (const alias of plugin.aliases) {
    pluginByAlias.set(alias.trim().toLowerCase(), plugin);
  }
}

export function resolveBlockPlugin(lang: string): BlockPlugin | null {
  const normalized = lang.trim().toLowerCase();
  return pluginByAlias.get(normalized) ?? null;
}
