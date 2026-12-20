"use client";

import { useEffect } from "react";

function isDarkThemeActive(): boolean {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark") return true;
  if (attr === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function buildMermaidThemeConfig(isDark: boolean) {
  if (isDark) {
    return {
      themeVariables: {
        background: "transparent",
        fontFamily: '"Pretendard Variable", "Pretendard", sans-serif',
        fontSize: "14px",
        primaryColor: "#1d1d23",
        primaryTextColor: "#f4f4f6",
        primaryBorderColor: "#3a3a45",
        secondaryColor: "#24242c",
        secondaryTextColor: "#e4e4e7",
        secondaryBorderColor: "#43434f",
        tertiaryColor: "#18181c",
        tertiaryTextColor: "#a1a1aa",
        tertiaryBorderColor: "#2c2c34",
        lineColor: "#8b8b98",
        textColor: "#e4e4e7",
        edgeLabelBackground: "#18181c",
        clusterBkg: "#151519",
        clusterBorder: "#32323d",
      },
      themeCSS: `
        .node rect, .node polygon, .node path { rx: 8px; ry: 8px; stroke-width: 1.4px; }
        .node.core rect, .node.core polygon, .node.core path { fill: #292116 !important; stroke: #d9a85b !important; stroke-width: 1.5px !important; }
        .node.core .nodeLabel, .node.core span, .node.core p, .node.core text { color: #f5e2c0 !important; fill: #f5e2c0 !important; }
        .node.bottleneck rect, .node.bottleneck polygon, .node.bottleneck path { fill: #2a1818 !important; stroke: #cf6a60 !important; stroke-width: 1.5px !important; }
        .node.bottleneck .nodeLabel, .node.bottleneck span, .node.bottleneck p, .node.bottleneck text { color: #fad7d4 !important; fill: #fad7d4 !important; }
        .node.solved rect, .node.solved polygon, .node.solved path { fill: #172520 !important; stroke: #6da88d !important; stroke-width: 1.5px !important; }
        .node.solved .nodeLabel, .node.solved span, .node.solved p, .node.solved text { color: #d3efe2 !important; fill: #d3efe2 !important; }
        .edgeLabel rect { rx: 4px; ry: 4px; }
      `,
    };
  }

  return {
    themeVariables: {
      background: "transparent",
      fontFamily: '"Pretendard Variable", "Pretendard", sans-serif',
      fontSize: "14px",
      primaryColor: "#ffffff",
      primaryTextColor: "#141416",
      primaryBorderColor: "#cfcabd",
      secondaryColor: "#f2f0ea",
      secondaryTextColor: "#141416",
      secondaryBorderColor: "#b8b2a3",
      tertiaryColor: "#faf9f6",
      tertiaryTextColor: "#4a4a54",
      tertiaryBorderColor: "#dcd8ce",
      lineColor: "#6e6e78",
      textColor: "#141416",
      edgeLabelBackground: "#ffffff",
      clusterBkg: "#f7f5ef",
      clusterBorder: "#d5cfc2",
    },
    themeCSS: `
      .node rect, .node polygon, .node path { rx: 8px; ry: 8px; stroke-width: 1.4px; }
      .node.core rect, .node.core polygon, .node.core path { fill: #fdf6ea !important; stroke: #9a6715 !important; stroke-width: 1.5px !important; }
      .node.core .nodeLabel, .node.core span, .node.core p, .node.core text { color: #5c3c09 !important; fill: #5c3c09 !important; }
      .node.bottleneck rect, .node.bottleneck polygon, .node.bottleneck path { fill: #fdf0ef !important; stroke: #9e352d !important; stroke-width: 1.5px !important; }
      .node.bottleneck .nodeLabel, .node.bottleneck span, .node.bottleneck p, .node.bottleneck text { color: #6e1f19 !important; fill: #6e1f19 !important; }
      .node.solved rect, .node.solved polygon, .node.solved path { fill: #eef7f3 !important; stroke: #2f6b55 !important; stroke-width: 1.5px !important; }
      .node.solved .nodeLabel, .node.solved span, .node.solved p, .node.solved text { color: #1b4636 !important; fill: #1b4636 !important; }
      .edgeLabel rect { rx: 4px; ry: 4px; }
    `,
  };
}

export function MermaidEnhancer() {
  useEffect(() => {
    const body = document.querySelector<HTMLElement>("[data-blog-body]");
    if (!body) {
      return;
    }

    const figures = Array.from(body.querySelectorAll<HTMLElement>('[data-mermaid-diagram="true"]'));
    if (figures.length === 0) {
      return;
    }

    let disposed = false;
    let renderSeq = 0;

    const handleToggleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const button = target.closest<HTMLButtonElement>("button[data-mermaid-toggle]");
      if (!button || !body.contains(button)) {
        return;
      }
      const figure = button.closest<HTMLElement>('[data-mermaid-diagram="true"]');
      if (!figure) {
        return;
      }
      const nextShow = figure.getAttribute("data-show-source") !== "true";
      figure.setAttribute("data-show-source", nextShow ? "true" : "false");
      button.setAttribute("aria-expanded", nextShow ? "true" : "false");
      button.textContent = nextShow ? "소스 숨기기" : "소스 보기";
    };

    body.addEventListener("click", handleToggleClick);

    const renderAll = async () => {
      const currentSeq = ++renderSeq;
      try {
        const mermaidModule = await import("mermaid");
        if (disposed || currentSeq !== renderSeq) {
          return;
        }
        const mermaid = mermaidModule.default;
        const isDark = isDarkThemeActive();
        const themeConfig = buildMermaidThemeConfig(isDark);

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily: '"Pretendard Variable", "Pretendard", sans-serif',
          fontSize: 14,
          flowchart: {
            curve: "basis",
            nodeSpacing: 36,
            rankSpacing: 44,
            htmlLabels: true,
            useMaxWidth: false,
          },
          themeVariables: themeConfig.themeVariables,
          themeCSS: themeConfig.themeCSS,
        });

        for (let index = 0; index < figures.length; index += 1) {
          if (disposed || currentSeq !== renderSeq) {
            return;
          }
          const figure = figures[index];
          const sourceEl = figure.querySelector<HTMLElement>("[data-mermaid-source] code");
          const stageEl = figure.querySelector<HTMLElement>("[data-mermaid-stage]");
          const source = sourceEl?.textContent?.trim() ?? "";

          if (!stageEl || !source) {
            figure.setAttribute("data-mermaid-state", "error");
            continue;
          }

          const renderId = `mermaid-svg-${currentSeq}-${index}`;
          try {
            const { svg, bindFunctions } = await mermaid.render(renderId, source);
            if (disposed || currentSeq !== renderSeq) {
              return;
            }
            stageEl.innerHTML = svg;
            bindFunctions?.(stageEl);
            figure.setAttribute("data-mermaid-state", "rendered");
          } catch {
            document.getElementById(`d${renderId}`)?.remove();
            document.getElementById(renderId)?.remove();
            if (disposed || currentSeq !== renderSeq) {
              return;
            }
            stageEl.innerHTML = "";
            figure.setAttribute("data-mermaid-state", "error");
          }
        }
      } catch {
        if (disposed) {
          return;
        }
        for (const figure of figures) {
          figure.setAttribute("data-mermaid-state", "error");
        }
      }
    };

    void renderAll();

    const observer = new MutationObserver(() => {
      void renderAll();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      if (!document.documentElement.getAttribute("data-theme")) {
        void renderAll();
      }
    };
    mediaQuery.addEventListener("change", handleMediaChange);

    return () => {
      disposed = true;
      renderSeq += 1;
      body.removeEventListener("click", handleToggleClick);
      observer.disconnect();
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, []);

  return null;
}
