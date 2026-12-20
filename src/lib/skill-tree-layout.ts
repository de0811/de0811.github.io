import type { Milestone, SkillBranch, SkillNode, SkillTreeData } from "@/types/content";

export const VIEWBOX_WIDTH = 1030;
export const LANE_HEADER_WIDTH = 150;
export const TIER_COUNT = 6;

const TIER_X_POSITIONS = [225, 367, 509, 651, 793, 935] as const;
const TOP_PADDING = 16;
const BOTTOM_PADDING = 16;
const DUAL_LANE_HEIGHT = 178;
const SINGLE_LANE_HEIGHT = 106;
const SUB_LANE_OFFSET = 45;
const HUB_OUT_DEGREE_THRESHOLD = 5;

export const SKILL_PRINT_CATEGORY_ORDER: readonly string[] = [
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

export interface PositionedLane {
  branch: SkillBranch;
  y: number;
  height: number;
  centerY: number;
  hasDualSlot: boolean;
}

export interface PositionedSkillNode {
  skill: SkillNode;
  x: number;
  y: number;
  leftPercent: number;
  topPercent: number;
  branchOrder: number;
  slotIndex: number;
  slotCount: number;
  outDegree: number;
  isHub: boolean;
  radius: number;
}

export interface RoutedSkillEdge {
  id: string;
  sourceId: string;
  targetId: string;
  kind: "same-lane" | "adjacent-cross" | "long-cross";
  pathD: string;
}

export interface SkillTreeLayout {
  width: number;
  height: number;
  lanes: PositionedLane[];
  nodes: PositionedSkillNode[];
  edges: RoutedSkillEdge[];
  nodeById: ReadonlyMap<string, PositionedSkillNode>;
}

export interface SkillSubgraph {
  ancestorIds: ReadonlySet<string>;
  descendantIds: ReadonlySet<string>;
  connectedNodeIds: ReadonlySet<string>;
  connectedEdgeIds: ReadonlySet<string>;
}

export function formatTimelineRange(milestones: Milestone[]): string {
  if (milestones.length === 0) {
    return "";
  }
  const ordered = [...milestones].sort((a, b) => a.index - b.index);
  const firstStart = ordered[0].period.split("~")[0]?.trim() ?? ordered[0].period;
  const lastParts = ordered[ordered.length - 1].period.split("~");
  const lastEnd = (lastParts[1] ?? lastParts[0] ?? "").trim();
  return lastEnd ? `${firstStart} ~ ${lastEnd}` : firstStart;
}

export function resolveNodeState(
  skill: SkillNode,
  selectedMilestoneId: string,
  milestoneIndexMap: ReadonlyMap<string, number>
): "locked" | "new" | "evolved" | "unlocked" {
  if (selectedMilestoneId === "all") {
    return "unlocked";
  }

  const targetIndex = milestoneIndexMap.get(selectedMilestoneId);
  if (targetIndex === undefined) {
    return "unlocked";
  }

  const unlockedIndex = milestoneIndexMap.get(skill.unlockedAt) ?? 0;
  if (unlockedIndex > targetIndex) {
    return "locked";
  }
  if (unlockedIndex === targetIndex) {
    return "new";
  }
  if (skill.evolvedAt.includes(selectedMilestoneId)) {
    return "evolved";
  }
  return "unlocked";
}

export function getConnectedSubgraph(skillId: string | null, skills: SkillNode[]): SkillSubgraph {
  if (!skillId) {
    return {
      ancestorIds: new Set<string>(),
      descendantIds: new Set<string>(),
      connectedNodeIds: new Set<string>(),
      connectedEdgeIds: new Set<string>(),
    };
  }

  const skillById = new Map<string, SkillNode>();
  const childrenById = new Map<string, string[]>();

  for (const skill of skills) {
    skillById.set(skill.id, skill);
  }

  for (const skill of skills) {
    for (const parentId of skill.parentIds) {
      if (!skillById.has(parentId)) {
        continue;
      }
      const list = childrenById.get(parentId) ?? [];
      list.push(skill.id);
      childrenById.set(parentId, list);
    }
  }

  const ancestorIds = new Set<string>();
  const descendantIds = new Set<string>();
  const connectedEdgeIds = new Set<string>();

  const upQueue: string[] = [skillId];
  const visitedUp = new Set<string>([skillId]);
  while (upQueue.length > 0) {
    const currentId = upQueue.shift();
    if (!currentId) continue;
    const current = skillById.get(currentId);
    if (!current) continue;

    for (const parentId of current.parentIds) {
      if (!skillById.has(parentId)) continue;
      connectedEdgeIds.add(`${parentId}->${currentId}`);
      if (!visitedUp.has(parentId)) {
        visitedUp.add(parentId);
        ancestorIds.add(parentId);
        upQueue.push(parentId);
      }
    }
  }

  const downQueue: string[] = [skillId];
  const visitedDown = new Set<string>([skillId]);
  while (downQueue.length > 0) {
    const currentId = downQueue.shift();
    if (!currentId) continue;
    const children = childrenById.get(currentId) ?? [];

    for (const childId of children) {
      connectedEdgeIds.add(`${currentId}->${childId}`);
      if (!visitedDown.has(childId)) {
        visitedDown.add(childId);
        descendantIds.add(childId);
        downQueue.push(childId);
      }
    }
  }

  const connectedNodeIds = new Set<string>([skillId, ...ancestorIds, ...descendantIds]);

  return {
    ancestorIds,
    descendantIds,
    connectedNodeIds,
    connectedEdgeIds,
  };
}

function buildEdgePath(
  source: PositionedSkillNode,
  target: PositionedSkillNode,
  kind: RoutedSkillEdge["kind"],
  lanesByBranchId: ReadonlyMap<string, PositionedLane>,
  fanIndex: number,
  fanCount: number
): string {
  const sourcePad = source.radius + 4;
  const targetPad = target.radius + 6;
  const centered = fanCount > 1 ? fanIndex - (fanCount - 1) / 2 : 0;
  const ratio = fanCount > 1 ? fanIndex / (fanCount - 1) : 0.5;

  // 스프링 부트에서 AI 안전장치로 가는 횡단 간선이 중간 배치 노드를 관통하지 않도록 우회
  if (source.skill.id === "spring-boot" && target.skill.id === "ai-harness") {
    const dataLane = lanesByBranchId.get("data");
    const corridorY = dataLane ? dataLane.y + dataLane.height + 10 : (source.y + target.y) / 2;
    const sx = source.x + sourcePad * 0.72;
    const sy = source.y + sourcePad * 0.72;
    const tx = target.x - targetPad;
    const ty = target.y - 6;
    const c1x = source.x + 150;
    const c1y = corridorY + 8;
    const c2x = target.x - 105;
    const c2y = corridorY;
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  }

  if (source.skill.tier === target.skill.tier) {
    const goDown = target.y > source.y;
    const sx = source.x + 6 + centered * 3;
    const sy = source.y + (goDown ? sourcePad : -sourcePad);
    const tx = target.x + 6;
    const ty = target.y + (goDown ? -targetPad : targetPad);
    const curveX = source.x + 30 + fanIndex * 12;
    const midY = (sy + ty) / 2;
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${curveX.toFixed(1)} ${midY.toFixed(1)}, ${curveX.toFixed(1)} ${midY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  }

  const startOffsetY = kind === "same-lane" ? 0 : Math.max(-14, Math.min(14, centered * 5.5));
  const sx = source.x + sourcePad;
  const sy = source.y + startOffsetY;
  const tx = target.x - targetPad;
  const ty = target.y;
  const dx = Math.max(24, tx - sx);

  if (kind === "same-lane" && Math.abs(target.skill.tier - source.skill.tier) >= 2) {
    const lane = lanesByBranchId.get(source.skill.branch);
    const archUp = source.slotIndex === 0;
    const archY = lane
      ? archUp
        ? lane.y + 12
        : lane.y + lane.height - 12
      : Math.min(sy, ty) - 34;
    const c1x = sx + dx * 0.25;
    const c2x = tx - dx * 0.25;
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${archY.toFixed(1)}, ${c2x.toFixed(1)} ${archY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  }

  if (kind === "long-cross") {
    const c1x = sx + dx * (0.36 + ratio * 0.3);
    const c1y = sy + centered * 18;
    const c2x = tx - dx * (0.58 - ratio * 0.22);
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  }

  const c1x = sx + dx * (0.34 + ratio * 0.28);
  const c1y = sy + centered * 14;
  const c2x = tx - dx * (0.56 - ratio * 0.2);
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
}

export function buildSkillTreeLayout(data: SkillTreeData): SkillTreeLayout {
  const sortedBranches = [...data.branches].sort((a, b) => a.order - b.order);
  const slotGroups = new Map<string, SkillNode[]>();
  const dualBranches = new Set<string>();

  for (const skill of data.skills) {
    const key = `${skill.branch}:${skill.tier}`;
    const list = slotGroups.get(key) ?? [];
    list.push(skill);
    slotGroups.set(key, list);
    if (list.length > 1) {
      dualBranches.add(skill.branch);
    }
  }

  const lanes: PositionedLane[] = [];
  const lanesByBranchId = new Map<string, PositionedLane>();
  let cursorY = TOP_PADDING;

  for (const branch of sortedBranches) {
    const hasDualSlot = dualBranches.has(branch.id);
    const height = hasDualSlot ? DUAL_LANE_HEIGHT : SINGLE_LANE_HEIGHT;
    const lane: PositionedLane = {
      branch,
      y: cursorY,
      height,
      centerY: cursorY + height / 2,
      hasDualSlot,
    };
    lanes.push(lane);
    lanesByBranchId.set(branch.id, lane);
    cursorY += height;
  }

  const totalHeight = cursorY + BOTTOM_PADDING;

  const skillIdSet = new Set(data.skills.map((skill) => skill.id));
  const outDegreeMap = new Map<string, number>();
  for (const skill of data.skills) {
    for (const parentId of skill.parentIds) {
      if (!skillIdSet.has(parentId)) continue;
      outDegreeMap.set(parentId, (outDegreeMap.get(parentId) ?? 0) + 1);
    }
  }

  const nodes: PositionedSkillNode[] = [];
  const nodeById = new Map<string, PositionedSkillNode>();

  for (const skill of data.skills) {
    const lane = lanesByBranchId.get(skill.branch) ?? lanes[0];
    const groupKey = `${skill.branch}:${skill.tier}`;
    const siblings = slotGroups.get(groupKey) ?? [skill];
    const slotIndex = Math.max(
      0,
      siblings.findIndex((item) => item.id === skill.id)
    );
    const slotCount = siblings.length;

    const clampedTier = Math.max(0, Math.min(TIER_COUNT - 1, skill.tier));
    const x = TIER_X_POSITIONS[clampedTier];
    let y = lane ? lane.centerY : TOP_PADDING + SINGLE_LANE_HEIGHT / 2;

    if (slotCount === 2) {
      y += slotIndex === 0 ? -SUB_LANE_OFFSET : SUB_LANE_OFFSET;
    } else if (slotCount > 2) {
      const span = SUB_LANE_OFFSET * 2;
      const step = span / (slotCount - 1);
      y += -SUB_LANE_OFFSET + step * slotIndex;
    }

    const outDegree = outDegreeMap.get(skill.id) ?? 0;
    const isHub = outDegree >= HUB_OUT_DEGREE_THRESHOLD;
    const radius = isHub ? 18 : 14;

    const positioned: PositionedSkillNode = {
      skill,
      x,
      y,
      leftPercent: (x / VIEWBOX_WIDTH) * 100,
      topPercent: (y / totalHeight) * 100,
      branchOrder: lane?.branch.order ?? 0,
      slotIndex,
      slotCount,
      outDegree,
      isHub,
      radius,
    };

    nodes.push(positioned);
    nodeById.set(skill.id, positioned);
  }

  const rawEdges: Array<{
    id: string;
    source: PositionedSkillNode;
    target: PositionedSkillNode;
    kind: RoutedSkillEdge["kind"];
  }> = [];

  for (const target of nodes) {
    for (const parentId of target.skill.parentIds) {
      const source = nodeById.get(parentId);
      if (!source) {
        continue;
      }

      const branchDelta = Math.abs(source.branchOrder - target.branchOrder);
      let kind: RoutedSkillEdge["kind"] = "same-lane";
      if (branchDelta === 0) {
        kind = "same-lane";
      } else if (branchDelta === 1 || source.skill.tier === target.skill.tier) {
        kind = "adjacent-cross";
      } else {
        kind = "long-cross";
      }

      rawEdges.push({
        id: `${source.skill.id}->${target.skill.id}`,
        source,
        target,
        kind,
      });
    }
  }

  const crossGroupsBySource = new Map<string, typeof rawEdges>();
  for (const edge of rawEdges) {
    if (edge.kind === "same-lane") continue;
    const list = crossGroupsBySource.get(edge.source.skill.id) ?? [];
    list.push(edge);
    crossGroupsBySource.set(edge.source.skill.id, list);
  }

  const fanMetaByEdgeId = new Map<string, { index: number; count: number }>();
  for (const group of crossGroupsBySource.values()) {
    group.sort((a, b) =>
      a.target.y !== b.target.y ? a.target.y - b.target.y : a.target.x - b.target.x
    );
    group.forEach((edge, index) => {
      fanMetaByEdgeId.set(edge.id, { index, count: group.length });
    });
  }

  const edges: RoutedSkillEdge[] = rawEdges.map((edge) => {
    const fan = fanMetaByEdgeId.get(edge.id) ?? { index: 0, count: 1 };
    return {
      id: edge.id,
      sourceId: edge.source.skill.id,
      targetId: edge.target.skill.id,
      kind: edge.kind,
      pathD: buildEdgePath(edge.source, edge.target, edge.kind, lanesByBranchId, fan.index, fan.count),
    };
  });

  return {
    width: VIEWBOX_WIDTH,
    height: totalHeight,
    lanes,
    nodes,
    edges,
    nodeById,
  };
}
