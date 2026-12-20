export function formatPeriodLabel(
  start: string,
  end: string | null,
  current: boolean
): string {
  const formattedStart = start.replace("-", ".");
  if (current || !end) {
    return `${formattedStart} ~ 현재`;
  }
  return `${formattedStart} ~ ${end.replace("-", ".")}`;
}

export function getCareerPhaseAnchorId(careerId: string, phaseId: string): string {
  return `career-${careerId}-${phaseId}`;
}

export function resolveCareerRefToHref(ref: string, baseHref = ""): string {
  const normalized = ref.trim();
  if (normalized === "ai-engineering") {
    return `${baseHref}#ai-heading`;
  }

  const hashIndex = normalized.indexOf("#");
  if (hashIndex !== -1) {
    const careerId = normalized.slice(0, hashIndex);
    const phaseId = normalized.slice(hashIndex + 1);
    if (careerId && phaseId) {
      return `${baseHref}#${getCareerPhaseAnchorId(careerId, phaseId)}`;
    }
  }

  return `${baseHref}#career-${normalized}`;
}

const BLOG_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  all: "전체",
  "ai-workflow": "AI 활용",
  troubleshooting: "트러블슈팅",
  architecture: "아키텍처",
};

export function getBlogCategoryLabel(category: string): string {
  return BLOG_CATEGORY_LABELS[category] ?? category;
}
