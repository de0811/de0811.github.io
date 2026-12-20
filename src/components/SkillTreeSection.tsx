"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Milestone, SkillNode, SkillTreeData } from "@/types/content";
import { resolveCareerRefToHref } from "@/lib/format";
import {
  buildSkillTreeLayout,
  formatTimelineRange,
  getConnectedSubgraph,
  resolveNodeState,
  SKILL_PRINT_CATEGORY_ORDER,
  type PositionedSkillNode,
} from "@/lib/skill-tree-layout";
import { SkillIcon } from "./SkillIcons";
import styles from "./SkillTreeSection.module.scss";

interface SkillTreeSectionProps {
  data: SkillTreeData;
}

const PLAY_STEP_MS = 1400;
const REDUCED_MOTION_PLAY_STEP_MS = 1200;

const MILESTONE_TAB_LABELS: Readonly<Record<string, string>> = {
  all: "전체",
  "raon-client": "12~14 라온",
  "transition-study": "14~17 전환기",
  "nshc-security-analysis": "17~19 보안 진단",
  "nshc-planning-lead": "19~21 기획·리딩",
  "nshc-backend": "21~ 백엔드",
  "ai-governance": "26~ AI",
};

const SKILL_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  "Backend Core": "백엔드 핵심",
  Database: "다중 DB · 데이터",
  "Security & Auth": "보안 · 인증",
  "AI Engineering": "AI 활용 · 검증",
  "Infra & Cloud": "인프라 · 배포",
  "Quality & Testing": "테스트 · 품질",
  Fullstack: "프론트 · 풀스택",
  "Planning & Leading": "기획 · 리딩",
  "Computer Science & Security": "CS · 보안 분석",
  "Systems & Tooling": "시스템 · 자동화 툴",
};

function getSkillCategoryLabel(category: string): string {
  return SKILL_CATEGORY_LABELS[category] ?? category;
}

function getStateLabel(state: "locked" | "new" | "evolved" | "unlocked"): string {
  switch (state) {
    case "locked":
      return "미도달";
    case "new":
      return "신규 해금";
    case "evolved":
      return "심화 확장";
    default:
      return "기보유";
  }
}

function getCareerRefLabel(ref: string): string {
  if (ref === "ai-engineering") return "AI 활용 및 검증 체계";
  if (ref === "nshc#phase-backend") return "NSHC · 백엔드 주력";
  if (ref === "nshc#phase-planning-lead") return "NSHC · 기획·리딩";
  if (ref === "nshc#phase-security-analysis") return "NSHC · 취약점 진단·역공학";
  if (ref === "raon#phase-game-client") return "라온엔터테인먼트 · 게임 클라이언트";
  return ref;
}

function findNextNodeInDirection(
  current: PositionedSkillNode,
  nodes: PositionedSkillNode[],
  key: string
): PositionedSkillNode | null {
  if (key === "Home") {
    return nodes[0] ?? null;
  }
  if (key === "End") {
    return nodes[nodes.length - 1] ?? null;
  }

  let best: PositionedSkillNode | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of nodes) {
    if (candidate.skill.id === current.skill.id) continue;
    const dx = candidate.x - current.x;
    const dy = candidate.y - current.y;

    if (key === "ArrowRight" && dx <= 4) continue;
    if (key === "ArrowLeft" && dx >= -4) continue;
    if (key === "ArrowDown" && dy <= 4) continue;
    if (key === "ArrowUp" && dy >= -4) continue;

    const primary = key === "ArrowRight" || key === "ArrowLeft" ? Math.abs(dx) : Math.abs(dy);
    const secondary = key === "ArrowRight" || key === "ArrowLeft" ? Math.abs(dy) : Math.abs(dx);
    const score = primary + secondary * 2.2;

    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return best;
}

export function SkillTreeSection({ data }: SkillTreeSectionProps) {
  const orderedMilestones = useMemo(
    () => [...data.milestones].sort((a, b) => a.index - b.index),
    [data.milestones]
  );

  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>("all");
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false);

  const tabButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const nodeButtonRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const sheetCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastMobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasSheetOpenRef = useRef<boolean>(false);
  const restoreFocusOnSheetCloseRef = useRef<boolean>(true);

  const layout = useMemo(() => buildSkillTreeLayout(data), [data]);
  const timelineRange = useMemo(
    () => formatTimelineRange(orderedMilestones),
    [orderedMilestones]
  );

  const milestoneById = useMemo(() => {
    const map = new Map<string, Milestone>();
    for (const milestone of orderedMilestones) {
      map.set(milestone.id, milestone);
    }
    return map;
  }, [orderedMilestones]);

  const milestoneIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const milestone of orderedMilestones) {
      map.set(milestone.id, milestone.index);
    }
    return map;
  }, [orderedMilestones]);

  const skillById = useMemo(() => {
    const map = new Map<string, SkillNode>();
    for (const skill of data.skills) {
      map.set(skill.id, skill);
    }
    return map;
  }, [data.skills]);

  const childrenBySkillId = useMemo(() => {
    const map = new Map<string, SkillNode[]>();
    for (const skill of data.skills) {
      for (const parentId of skill.parentIds) {
        if (!skillById.has(parentId)) continue;
        const list = map.get(parentId) ?? [];
        list.push(skill);
        map.set(parentId, list);
      }
    }
    return map;
  }, [data.skills, skillById]);

  const sortedCanvasNodes = useMemo(
    () =>
      [...layout.nodes].sort((a, b) =>
        a.branchOrder !== b.branchOrder
          ? a.branchOrder - b.branchOrder
          : a.x !== b.x
            ? a.x - b.x
            : a.y - b.y
      ),
    [layout.nodes]
  );

  const printSortedSkills = useMemo(() => {
    return [...data.skills].sort((a, b) => {
      const ia = SKILL_PRINT_CATEGORY_ORDER.indexOf(a.category);
      const ib = SKILL_PRINT_CATEGORY_ORDER.indexOf(b.category);
      if (ia !== ib) {
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      }
      return a.tier - b.tier;
    });
  }, [data.skills]);

  const validSelectedSkillId =
    selectedSkillId && skillById.has(selectedSkillId) ? selectedSkillId : null;
  const rovingFocusSkillId = validSelectedSkillId ?? sortedCanvasNodes[0]?.skill.id ?? "";
  const activeSkillId = hoveredSkillId ?? validSelectedSkillId;
  const selectedSkill = validSelectedSkillId ? (skillById.get(validSelectedSkillId) ?? null) : null;

  const subgraph = useMemo(
    () => getConnectedSubgraph(activeSkillId, data.skills),
    [activeSkillId, data.skills]
  );

  const nodeStateById = useMemo(() => {
    const map = new Map<string, "locked" | "new" | "evolved" | "unlocked">();
    for (const skill of data.skills) {
      map.set(skill.id, resolveNodeState(skill, selectedMilestoneId, milestoneIndexMap));
    }
    return map;
  }, [data.skills, selectedMilestoneId, milestoneIndexMap]);

  const tabItems = useMemo(
    () => [
      {
        id: "all",
        shortLabel: MILESTONE_TAB_LABELS.all,
        title: `전체 (${timelineRange})`,
      },
      ...orderedMilestones.map((milestone) => ({
        id: milestone.id,
        shortLabel: MILESTONE_TAB_LABELS[milestone.id] ?? milestone.label,
        title: `${milestone.label} (${milestone.period})`,
      })),
    ],
    [orderedMilestones, timelineRange]
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const stepDelay = reducedMotion ? REDUCED_MOTION_PLAY_STEP_MS : PLAY_STEP_MS;
    const timer = window.setTimeout(() => {
      const currentIdx = orderedMilestones.findIndex((m) => m.id === selectedMilestoneId);
      const nextIdx = currentIdx + 1;
      if (nextIdx >= orderedMilestones.length) {
        setIsPlaying(false);
        return;
      }
      setSelectedMilestoneId(orderedMilestones[nextIdx].id);
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, orderedMilestones, reducedMotion, selectedMilestoneId]);

  useEffect(() => {
    if (mobileSheetOpen) {
      wasSheetOpenRef.current = true;
      sheetCloseBtnRef.current?.focus();
    } else if (wasSheetOpenRef.current) {
      wasSheetOpenRef.current = false;
      if (restoreFocusOnSheetCloseRef.current) {
        lastMobileTriggerRef.current?.focus();
      }
      restoreFocusOnSheetCloseRef.current = true;
    }
  }, [mobileSheetOpen]);

  useEffect(() => {
    if (!mobileSheetOpen && !validSelectedSkillId) {
      return;
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileSheetOpen(false);
        setSelectedSkillId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileSheetOpen, validSelectedSkillId]);

  function handleCloseMobileSheet(): void {
    setMobileSheetOpen(false);
    setSelectedSkillId(null);
  }

  function handleSelectMilestone(milestoneId: string): void {
    setIsPlaying(false);
    setSelectedSkillId(null);
    setHoveredSkillId(null);
    setMobileSheetOpen(false);
    setSelectedMilestoneId(milestoneId);
  }

  function handleTogglePlayback(): void {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (orderedMilestones.length === 0) {
      return;
    }
    setSelectedSkillId(null);
    setHoveredSkillId(null);
    setMobileSheetOpen(false);
    setSelectedMilestoneId(orderedMilestones[0].id);
    setIsPlaying(true);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number): void {
    const total = tabItems.length;
    if (total === 0) return;

    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % total;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else {
      return;
    }

    event.preventDefault();
    const target = tabItems[nextIndex];
    if (target) {
      handleSelectMilestone(target.id);
      tabButtonRefs.current[nextIndex]?.focus();
    }
  }

  function handleNodeKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentNode: PositionedSkillNode
  ): void {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }

    event.preventDefault();
    const nextNode = findNextNodeInDirection(currentNode, sortedCanvasNodes, event.key);
    if (!nextNode) {
      return;
    }

    setSelectedSkillId(nextNode.skill.id);
    setHoveredSkillId(null);
    nodeButtonRefs.current.get(nextNode.skill.id)?.focus();
  }

  function handleJumpToCareer(careerRef: string): void {
    const href = resolveCareerRefToHref(careerRef);
    const targetId = href.startsWith("#") ? href.slice(1) : href;
    if (mobileSheetOpen) {
      restoreFocusOnSheetCloseRef.current = false;
      setMobileSheetOpen(false);
    }
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    window.location.hash = targetId;
  }

  function handleSelectSkillFromChip(skillId: string): void {
    setSelectedSkillId(skillId);
    setHoveredSkillId(null);
  }

  const visibleEdges = useMemo(() => {
    if (!activeSkillId) {
      return layout.edges.filter((edge) => edge.kind === "same-lane");
    }

    const baseSameLane = layout.edges.filter(
      (edge) => edge.kind === "same-lane" && !subgraph.connectedEdgeIds.has(edge.id)
    );
    const highlighted = layout.edges.filter((edge) => subgraph.connectedEdgeIds.has(edge.id));
    return [...baseSameLane, ...highlighted];
  }, [activeSkillId, layout.edges, subgraph.connectedEdgeIds]);

  function renderDetailBody(skill: SkillNode) {
    const unlockedMilestone = milestoneById.get(skill.unlockedAt);
    const state = nodeStateById.get(skill.id) ?? "unlocked";
    const parents = skill.parentIds
      .map((id) => skillById.get(id))
      .filter((node): node is SkillNode => Boolean(node));
    const children = childrenBySkillId.get(skill.id) ?? [];

    return (
      <>
        <div className={styles.detailTop}>
          <span className={styles.detailIconWrap}>
            <SkillIcon name={skill.icon} size={18} />
          </span>
          <div className={styles.detailHeading}>
            <h3 className={styles.detailName}>{skill.name}</h3>
            <div className={styles.detailBadges}>
              <span className={styles.detailCategory}>{getSkillCategoryLabel(skill.category)}</span>
              <span className={styles.detailState} data-state={state}>
                {getStateLabel(state)}
              </span>
              {unlockedMilestone && (
                <span className={styles.detailPeriod}>
                  최초 습득: {unlockedMilestone.period}
                </span>
              )}
            </div>
          </div>
        </div>

        <p className={styles.detailStory}>{skill.acquiredStory}</p>

        {(parents.length > 0 || children.length > 0 || skill.relatedCareerIds.length > 0) && (
          <div className={styles.detailLinksGrid}>
            {parents.length > 0 && (
              <div className={styles.chipBlock}>
                <span className={styles.chipBlockLabel}>선행 기술</span>
                <div className={styles.chipList}>
                  {parents.map((parent) => (
                    <button
                      key={parent.id}
                      type="button"
                      className={styles.skillChip}
                      onClick={() => handleSelectSkillFromChip(parent.id)}
                    >
                      ← {parent.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {children.length > 0 && (
              <div className={styles.chipBlock}>
                <span className={styles.chipBlockLabel}>파생 기술</span>
                <div className={styles.chipList}>
                  {children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      className={styles.skillChip}
                      onClick={() => handleSelectSkillFromChip(child.id)}
                    >
                      {child.name} →
                    </button>
                  ))}
                </div>
              </div>
            )}

            {skill.relatedCareerIds.length > 0 && (
              <div className={styles.chipBlock}>
                <span className={styles.chipBlockLabel}>관련 경력</span>
                <div className={styles.chipList}>
                  {skill.relatedCareerIds.map((ref) => (
                    <button
                      key={ref}
                      type="button"
                      className={styles.careerJumpBtn}
                      onClick={() => handleJumpToCareer(ref)}
                    >
                      {getCareerRefLabel(ref)} ↗
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </>
    );
  }

  return (
    <section className={styles.section} aria-labelledby="skills-heading">
      <div className={styles.sectionHeader}>
        <h2 id="skills-heading" className={styles.sectionTitle}>
          <span className={styles.sectionNum} aria-hidden="true">
            04
          </span>
          기술 스택 및 성장 타임라인
        </h2>
        <button
          type="button"
          className={`${styles.playBtn} no-print`}
          aria-pressed={isPlaying}
          onClick={handleTogglePlayback}
        >
          {isPlaying ? "■ 재생 중지" : "▶ 커리어 성장 재생"}
        </button>
      </div>

      <div className="no-print">
        <div className={styles.timelineBar} role="tablist" aria-label="커리어 타임라인 시점">
          {tabItems.map((tab, index) => {
            const isActive = selectedMilestoneId === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`timeline-tab-${tab.id}`}
                title={tab.title}
                aria-selected={isActive}
                aria-controls="skill-tree-panel"
                tabIndex={isActive ? 0 : -1}
                className={`${styles.milestoneBtn} ${isActive ? styles.milestoneActive : ""}`}
                onClick={() => handleSelectMilestone(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {tab.shortLabel}
              </button>
            );
          })}
        </div>

        <div
          id="skill-tree-panel"
          role="tabpanel"
          aria-labelledby={`timeline-tab-${selectedMilestoneId}`}
          data-reduced-motion={reducedMotion ? "true" : "false"}
        >
          <div className={styles.desktopStage}>
            <div className={styles.canvasShell}>
              <div
                className={styles.canvasFrame}
                style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
              >
                {layout.lanes.map((lane) => (
                  <div
                    key={lane.branch.id}
                    className={styles.laneRow}
                    style={{
                      top: `${(lane.y / layout.height) * 100}%`,
                      height: `${(lane.height / layout.height) * 100}%`,
                    }}
                  >
                    <div className={styles.laneHeader}>
                      <span className={styles.laneTitle}>{lane.branch.label}</span>
                    </div>
                  </div>
                ))}

                <svg
                  className={styles.edgeSvg}
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  aria-hidden="true"
                  focusable="false"
                >
                  <defs>
                    <marker
                      id="skill-arrow-muted"
                      viewBox="0 0 8 8"
                      refX="6.5"
                      refY="4"
                      markerWidth="5.5"
                      markerHeight="5.5"
                      orient="auto"
                    >
                      <path d="M 1 1.5 L 7 4 L 1 6.5 z" fill="currentColor" />
                    </marker>
                    <marker
                      id="skill-arrow-active"
                      viewBox="0 0 8 8"
                      refX="6.5"
                      refY="4"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M 1 1.5 L 7 4 L 1 6.5 z" fill="currentColor" />
                    </marker>
                  </defs>

                  {visibleEdges.map((edge) => {
                    const isConnected = subgraph.connectedEdgeIds.has(edge.id);
                    const targetState = nodeStateById.get(edge.targetId) ?? "unlocked";
                    const sourceState = nodeStateById.get(edge.sourceId) ?? "unlocked";
                    const isLockedEdge = targetState === "locked" || sourceState === "locked";
                    const isNewlyUnlockedEdge =
                      selectedMilestoneId !== "all" && targetState === "new" && !isLockedEdge;
                    const isDimmed = Boolean(activeSkillId) && !isConnected;

                    const edgeClassName = [
                      styles.edgePath,
                      isConnected ? styles.edgeConnected : "",
                      isLockedEdge ? styles.edgeLocked : "",
                      isDimmed ? styles.edgeDimmed : "",
                      isNewlyUnlockedEdge && !reducedMotion ? styles.edgeDrawOnce : "",
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <g key={`${edge.id}-${selectedMilestoneId}`}>
                        {edge.kind !== "same-lane" && !isLockedEdge && (
                          <path d={edge.pathD} className={styles.edgeHalo} />
                        )}
                        <path
                          d={edge.pathD}
                          pathLength={100}
                          className={edgeClassName}
                          markerEnd={
                            isConnected ? "url(#skill-arrow-active)" : "url(#skill-arrow-muted)"
                          }
                        />
                      </g>
                    );
                  })}
                </svg>

                <div className={styles.nodeLayer}>
                  {sortedCanvasNodes.map((node) => {
                    const state = nodeStateById.get(node.skill.id) ?? "unlocked";
                    const isSelected = validSelectedSkillId === node.skill.id;
                    const isHovered = hoveredSkillId === node.skill.id;
                    const isConnected = subgraph.connectedNodeIds.has(node.skill.id);
                    const isDimmed = Boolean(activeSkillId) && !isConnected;
                    const hasEvolutionInAll =
                      selectedMilestoneId === "all" && node.skill.evolvedAt.length > 0;

                    const buttonClassName = [
                      styles.nodeBtn,
                      node.isHub ? styles.nodeHub : "",
                      state === "locked" ? styles.nodeLocked : "",
                      state === "new" ? styles.nodeNew : "",
                      state === "evolved" ? styles.nodeEvolved : "",
                      hasEvolutionInAll ? styles.nodeHasEvolution : "",
                      isSelected ? styles.nodeSelected : "",
                      isHovered ? styles.nodeHovered : "",
                      isDimmed ? styles.nodeDimmed : "",
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <div
                        key={node.skill.id}
                        className={styles.nodeAnchor}
                        style={{
                          left: `${node.leftPercent}%`,
                          top: `${node.topPercent}%`,
                        }}
                      >
                        <button
                          ref={(el) => {
                            nodeButtonRefs.current.set(node.skill.id, el);
                          }}
                          type="button"
                          className={buttonClassName}
                          tabIndex={rovingFocusSkillId === node.skill.id ? 0 : -1}
                          aria-pressed={isSelected}
                          aria-label={`${node.skill.name} (${getSkillCategoryLabel(node.skill.category)}, ${getStateLabel(state)}${hasEvolutionInAll ? ", 심화 이력 보유" : ""})`}
                          onClick={() => {
                            setSelectedSkillId((prev) =>
                              prev === node.skill.id ? null : node.skill.id
                            );
                            setHoveredSkillId(null);
                          }}
                          onMouseEnter={() => setHoveredSkillId(node.skill.id)}
                          onMouseLeave={() => setHoveredSkillId(null)}
                          onFocus={() => setHoveredSkillId(null)}
                          onKeyDown={(event) => handleNodeKeyDown(event, node)}
                        >
                          <span className={styles.nodeCircle}>
                            <SkillIcon name={node.skill.icon} size={node.isHub ? 17 : 15} />
                          </span>
                          <span className={styles.nodeLabel}>{node.skill.name}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {selectedSkill && (
              <aside className={styles.detailCard} aria-live="polite" aria-label="선택한 기술 상세">
                <div className={styles.detailCardHeader}>
                  <span className={styles.detailCardEyebrow}>선택한 기술</span>
                  <button
                    type="button"
                    className={styles.detailCloseBtn}
                    onClick={() => setSelectedSkillId(null)}
                  >
                    닫기
                  </button>
                </div>
                {renderDetailBody(selectedSkill)}
              </aside>
            )}
          </div>

          <div className={styles.mobileView}>
            {layout.lanes.map((lane) => {
              const branchNodes = sortedCanvasNodes.filter(
                (node) => node.skill.branch === lane.branch.id
              );
              return (
                <div key={lane.branch.id} className={styles.mobileBranch}>
                  <h3 className={styles.mobileBranchTitle}>{lane.branch.label}</h3>
                  <div className={styles.mobileNodeList}>
                    {branchNodes.map((node) => {
                      const state = nodeStateById.get(node.skill.id) ?? "unlocked";
                      const isSelected = validSelectedSkillId === node.skill.id;
                      const validParentCount = node.skill.parentIds.filter((id) =>
                        skillById.has(id)
                      ).length;
                      const childCount = childrenBySkillId.get(node.skill.id)?.length ?? 0;
                      const hasEvolutionInAll =
                        selectedMilestoneId === "all" && node.skill.evolvedAt.length > 0;

                      return (
                        <button
                          key={node.skill.id}
                          type="button"
                          className={`${styles.mobileNodeBtn} ${
                            isSelected ? styles.mobileNodeSelected : ""
                          } ${state === "locked" ? styles.mobileNodeLocked : ""}`}
                          onClick={(event) => {
                            lastMobileTriggerRef.current = event.currentTarget;
                            setSelectedSkillId(node.skill.id);
                            setHoveredSkillId(null);
                            setMobileSheetOpen(true);
                          }}
                        >
                          <span
                            className={`${styles.mobileNodeIcon} ${
                              hasEvolutionInAll ? styles.mobileNodeHasEvolution : ""
                            }`}
                          >
                            <SkillIcon name={node.skill.icon} size={17} />
                          </span>
                          <span className={styles.mobileNodeText}>
                            <span className={styles.mobileNodeName}>{node.skill.name}</span>
                            <span className={styles.mobileNodeSub}>
                              {getStateLabel(state)}
                              {hasEvolutionInAll ? " · 심화 이력" : ""} · 선행 {validParentCount} ·
                              파생 {childCount}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {mobileSheetOpen && selectedSkill && (
              <div
                className={styles.sheetBackdrop}
                role="presentation"
                onClick={handleCloseMobileSheet}
              >
                <div
                  className={styles.bottomSheet}
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${selectedSkill.name} 상세 정보`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className={styles.sheetHeader}>
                    <span className={styles.detailCardEyebrow}>기술 상세</span>
                    <button
                      ref={sheetCloseBtnRef}
                      type="button"
                      className={styles.sheetCloseBtn}
                      onClick={handleCloseMobileSheet}
                    >
                      닫기
                    </button>
                  </div>
                  <div className={styles.sheetBody}>{renderDetailBody(selectedSkill)}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="print-only">
        <table className={styles.printTable}>
          <thead>
            <tr>
              <th>카테고리</th>
              <th>기술 스택</th>
              <th>실무 적용 근거</th>
            </tr>
          </thead>
          <tbody>
            {printSortedSkills.map((skill) => (
              <tr key={skill.id}>
                <td>{getSkillCategoryLabel(skill.category)}</td>
                <td>
                  <strong>{skill.name}</strong>
                </td>
                <td>{skill.shortContext}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
