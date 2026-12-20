export interface BlockPluginContext {
  lang: string;
  code: string;
}

export interface BlockPlugin {
  name: string;
  aliases: readonly string[];
  render(context: BlockPluginContext): string;
}
