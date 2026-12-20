"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CareerData } from "@/types/content";
import { formatPeriodLabel, getCareerPhaseAnchorId } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import { InlineFormattedText } from "./InlineFormattedText";
import styles from "./CareerExperience.module.scss";

interface CareerExperienceProps {
  careers: CareerData[];
}

function collectAllItemKeys(careers: CareerData[]): string[] {
  const keys: string[] = [];
  for (const career of careers) {
    for (const phase of career.phases) {
      for (const project of phase.projects ?? []) {
        project.items.forEach((_, index) => {
          keys.push(`${career.id}:${phase.id}:${project.id}:${index}`);
        });
      }
    }
  }
  return keys;
}

export function CareerExperience({ careers }: CareerExperienceProps) {
  const allItemKeys = useMemo(() => collectAllItemKeys(careers), [careers]);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set(allItemKeys));

  const allExpanded = allItemKeys.length > 0 && expandedKeys.size === allItemKeys.length;

  function handleToggleAll(): void {
    if (allExpanded) {
      setExpandedKeys(new Set());
      return;
    }
    setExpandedKeys(new Set(allItemKeys));
  }

  function handleToggleItem(key: string): void {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  return (
    <section className={styles.section} aria-labelledby="experience-heading">
      <div className={styles.sectionHeader}>
        <h2 id="experience-heading" className={styles.sectionTitle}>
          <span className={styles.sectionNum} aria-hidden="true">
            02
          </span>
          경력 사항
        </h2>
        {allItemKeys.length > 0 && (
          <button
            type="button"
            className={`${styles.expandAllBtn} no-print`}
            aria-pressed={allExpanded}
            onClick={handleToggleAll}
          >
            {allExpanded ? "전체 상세 접기" : "전체 상세 펼치기"}
          </button>
        )}
      </div>

      <div className={styles.careerList}>
        {careers.map((career) => {
          const periodLabel = formatPeriodLabel(
            career.totalPeriod.start,
            career.totalPeriod.end,
            career.totalPeriod.current
          );

          return (
            <div key={career.id} id={`career-${career.id}`} className={styles.careerRow}>
              <aside className={styles.metaColumn}>
                <div className={styles.metaSticky}>
                  <h3 className={styles.companyName}>{career.company}</h3>
                  <p className={styles.department}>{career.department}</p>
                  <p className={styles.totalPeriod}>{periodLabel}</p>

                  {career.phases.length > 0 && (
                    <nav
                      className={`${styles.phaseNav} no-print`}
                      aria-label={`${career.company} 경력 단계`}
                    >
                      {career.phases.map((phase) => {
                        const anchorId = getCareerPhaseAnchorId(career.id, phase.id);
                        return (
                          <a key={phase.id} href={`#${anchorId}`} className={styles.phaseAnchor}>
                            <span className={styles.phaseAnchorRole}>{phase.role}</span>
                            <span className={styles.phaseAnchorPeriod}>{phase.period}</span>
                          </a>
                        );
                      })}
                    </nav>
                  )}
                </div>
              </aside>

              <div className={styles.contentColumn}>
                {career.phases.map((phase) => {
                  const anchorId = getCareerPhaseAnchorId(career.id, phase.id);
                  const isPrimary = phase.weight === "primary" && (phase.projects?.length ?? 0) > 0;

                  if (isPrimary) {
                    return (
                      <div key={phase.id} id={anchorId} className={styles.phaseSection}>
                        <div className={styles.phaseHeader}>
                          <h4 className={styles.phaseRole}>{phase.role}</h4>
                          <span className={styles.phasePeriod}>{phase.period}</span>
                        </div>
                        <p className={styles.phaseSummary}>{phase.summary}</p>
                        {phase.techStack.length > 0 && (
                          <p className={styles.phaseStack}>{phase.techStack.join(" · ")}</p>
                        )}

                        <div className={styles.projectList}>
                          {(phase.projects ?? []).map((project) => (
                            <div key={project.id} className={styles.projectBlock}>
                              <div className={styles.projectHeader}>
                                <h5 className={styles.projectTitle}>{project.title}</h5>
                                <span className={styles.projectPeriod}>{project.period}</span>
                              </div>
                              {(project.ownership || project.scale) && (
                                <div className={styles.projectMeta}>
                                  {project.ownership && (
                                    <p>
                                      <span className={styles.metaKey}>담당</span>{" "}
                                      {project.ownership}
                                    </p>
                                  )}
                                  {project.scale && (
                                    <p>
                                      <span className={styles.metaKey}>환경</span> {project.scale}
                                    </p>
                                  )}
                                </div>
                              )}

                              <div className={styles.itemList}>
                                {project.items.map((item, itemIndex) => {
                                  const itemKey = `${career.id}:${phase.id}:${project.id}:${itemIndex}`;
                                  const panelId = `panel-${career.id}-${phase.id}-${project.id}-${itemIndex}`;
                                  const isOpen = expandedKeys.has(itemKey);

                                  return (
                                    <div key={itemKey} className={`${styles.itemRow} print-avoid-break`}>
                                      <div className={styles.itemTopRow}>
                                        <button
                                          type="button"
                                          className={styles.itemTrigger}
                                          aria-expanded={isOpen}
                                          aria-controls={panelId}
                                          onClick={() => handleToggleItem(itemKey)}
                                        >
                                          <span className={styles.itemHeadingGroup}>
                                            <span className={styles.itemTitle}>{item.title}</span>
                                            {item.metric && (
                                              <span className={styles.metricBadge}>{item.metric}</span>
                                            )}
                                          </span>
                                          <span className={`${styles.toggleHint} no-print`} aria-hidden="true">
                                            {isOpen ? "접기 −" : "상세 +"}
                                          </span>
                                        </button>
                                      </div>

                                      <p className={styles.itemResult}>
                                        <InlineFormattedText text={item.result} />
                                      </p>

                                      <div
                                        id={panelId}
                                        data-accordion-panel="true"
                                        data-open={isOpen ? "true" : "false"}
                                        className={styles.detailPanel}
                                      >
                                        <div className={styles.detailLine}>
                                          <span className={styles.detailLabel}>문제</span>
                                          <p>
                                            <InlineFormattedText text={item.problem} />
                                          </p>
                                        </div>
                                        <div className={styles.detailLine}>
                                          <span className={styles.detailLabel}>해결</span>
                                          <p>
                                            <InlineFormattedText text={item.solution} />
                                          </p>
                                        </div>
                                      </div>

                                      <div className={styles.itemFoot}>
                                        {item.tags.length > 0 && (
                                          <span className={styles.itemTags}>
                                            {item.tags.join(" · ")}
                                          </span>
                                        )}
                                        {item.blogSlug && (
                                          <Link
                                            href={`${ROUTES.BLOG}${item.blogSlug}/`}
                                            className={styles.blogLink}
                                          >
                                            심화 글 읽기
                                            <span className={styles.arrow} aria-hidden="true">
                                              ↗
                                            </span>
                                          </Link>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={phase.id}
                      id={anchorId}
                      className={`${styles.supportingPhase} print-avoid-break`}
                    >
                      <div className={styles.phaseHeader}>
                        <h4 className={styles.supportingRole}>{phase.role}</h4>
                        <span className={styles.phasePeriod}>{phase.period}</span>
                      </div>
                      <p className={styles.phaseSummary}>{phase.summary}</p>
                      {phase.highlights && phase.highlights.length > 0 && (
                        <ul className={styles.supportingHighlights}>
                          {phase.highlights.map((highlight) => (
                            <li key={highlight}>
                              <InlineFormattedText text={highlight} />
                            </li>
                          ))}
                        </ul>
                      )}
                      {phase.backendValue && (
                        <p className={styles.backendValue}>
                          <span className={styles.metaKey}>연결 가치</span> {phase.backendValue}
                        </p>
                      )}
                      {phase.techStack.length > 0 && (
                        <p className={styles.phaseStack}>{phase.techStack.join(" · ")}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
