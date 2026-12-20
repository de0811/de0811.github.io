import Link from "next/link";
import type {
  AiEngineeringData,
  BlogPostSummary,
  CareerData,
  ExtrasData,
  ProfileData,
  SkillTreeData,
} from "@/types/content";
import { getBlogCategoryLabel } from "@/lib/format";
import { ROUTES, SITE_CONFIG } from "@/lib/site";
import { CareerExperience } from "./CareerExperience";
import { InlineFormattedText } from "./InlineFormattedText";
import { SkillTreeSection } from "./SkillTreeSection";
import styles from "./ResumeView.module.scss";

interface ResumeViewProps {
  profile: ProfileData;
  careers: CareerData[];
  aiEngineering: AiEngineeringData;
  skillTree: SkillTreeData;
  extras: ExtrasData;
  featuredPosts: BlogPostSummary[];
  totalPostCount: number;
}

export function ResumeView({
  profile,
  careers,
  aiEngineering,
  skillTree,
  extras,
  featuredPosts,
  totalPostCount,
}: ResumeViewProps) {
  const linkedinUrl = profile.contacts.linkedin?.trim();
  const postTitleBySlug = new Map(featuredPosts.map((post) => [post.slug, post.title]));

  return (
    <article className={`container ${styles.resume}`}>
      <header className={styles.hero}>
        <div className={styles.heroGrid}>
          <div className={styles.heroMain}>
            <div className={styles.nameRow}>
              <h1 className={styles.name}>{profile.name}</h1>
              <span className={styles.englishName}>{profile.englishName}</span>
            </div>
            <p className={styles.role}>{profile.role}</p>
            <p className={styles.headline}>{profile.headline}</p>

            <div className={`${styles.heroActions} no-print`}>
              <a
                href={profile.pdfDownloadPath}
                download={SITE_CONFIG.pdfDownloadFilename}
                className={styles.primaryAction}
              >
                PDF 이력서 저장
              </a>
              <a href={profile.llmsTxtPath} className={styles.secondaryAction}>
                llms.txt
              </a>
            </div>

            <ul className={styles.contacts} aria-label="연락처 및 링크">
              <li>
                <span className={styles.contactLabel}>이메일</span>
                <a href={`mailto:${profile.contacts.email}`}>{profile.contacts.email}</a>
              </li>
              <li>
                <span className={styles.contactLabel}>GitHub</span>
                <a href={profile.contacts.github} target="_blank" rel="noopener noreferrer">
                  {profile.contacts.github.replace(/^https?:\/\//, "")}
                </a>
              </li>
              <li>
                <span className={styles.contactLabel}>기술 블로그</span>
                <Link href={ROUTES.BLOG}>{profile.contacts.blog.replace(/^https?:\/\//, "")}</Link>
              </li>
              <li>
                <span className={styles.contactLabel}>거주지</span>
                <span>{profile.location}</span>
              </li>
              {linkedinUrl && (
                <li>
                  <span className={styles.contactLabel}>LinkedIn</span>
                  <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                    {linkedinUrl.replace(/^https?:\/\//, "")}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {profile.highlights.length > 0 && (
            <div className={`${styles.kpiGrid} print-avoid-break`} aria-label="핵심 성과 지표">
              {profile.highlights.map((item) => (
                <div key={item.label} className={styles.kpiCard}>
                  <span className={styles.kpiLabel}>{item.label}</span>
                  <strong className={styles.kpiValue}>{item.value}</strong>
                  <p className={styles.kpiDetail}>{item.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {profile.summaryPoints.length > 0 && (
        <section className={styles.section} aria-labelledby="summary-heading">
          <h2 id="summary-heading" className={styles.sectionTitle}>
            <span className={styles.sectionNum} aria-hidden="true">
              01
            </span>
            핵심 요약
          </h2>
          <ol className={styles.summaryGrid}>
            {profile.summaryPoints.map((point, index) => (
              <li key={point.title} className={`${styles.summaryItem} print-avoid-break`}>
                <span className={styles.summaryIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className={styles.summaryContent}>
                  <h3 className={styles.summaryTitle}>{point.title}</h3>
                  <p className={styles.summaryBody}>
                    <InlineFormattedText text={point.body} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <CareerExperience careers={careers} />

      <section className={styles.section} aria-labelledby="ai-heading">
        <div className={styles.aiHeader}>
          <div>
            <h2 id="ai-heading" className={styles.sectionTitleInline}>
              <span className={styles.sectionNum} aria-hidden="true">
                03
              </span>
              {aiEngineering.title}
            </h2>
            <p className={styles.aiScope}>
              {aiEngineering.scope} · {aiEngineering.period}
            </p>
          </div>
          {aiEngineering.blogCategory && (
            <Link
              href={`${ROUTES.BLOG}?category=${encodeURIComponent(aiEngineering.blogCategory)}`}
              className={`${styles.sectionActionLink} no-print`}
            >
              AI 글 모아보기
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
            </Link>
          )}
        </div>

        <p className={styles.aiHeadline}>{aiEngineering.headline}</p>

        {aiEngineering.tools.length > 0 && (
          <p className={styles.aiToolsLine}>{aiEngineering.tools.join(" · ")}</p>
        )}

        {aiEngineering.metrics.length > 0 && (
          <div className={`${styles.aiStatStrip} print-avoid-break`}>
            {aiEngineering.metrics.map((metric) => (
              <div key={metric.label} className={styles.aiStatCell}>
                <span className={styles.aiStatLabel}>{metric.label}</span>
                <strong className={styles.aiStatValue}>{metric.value}</strong>
                <span className={styles.aiStatNote}>{metric.note}</span>
              </div>
            ))}
          </div>
        )}

        {aiEngineering.pillars.length > 0 && (
          <div className={styles.aiPillarGrid}>
            {aiEngineering.pillars.map((pillar) => (
              <div key={pillar.id} className={`${styles.aiPillar} print-avoid-break`}>
                <div className={styles.aiPillarHeader}>
                  <h3 className={styles.aiPillarTitle}>{pillar.title}</h3>
                  {pillar.blogSlug && (
                    <Link
                      href={`${ROUTES.BLOG}${pillar.blogSlug}/`}
                      className={`${styles.pillarLink} no-print`}
                    >
                      글 읽기
                      <span className={styles.arrow} aria-hidden="true">
                        ↗
                      </span>
                    </Link>
                  )}
                </div>
                <ul className={styles.aiPillarPoints}>
                  {pillar.points.map((point) => (
                    <li key={point}>
                      <InlineFormattedText text={point} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {aiEngineering.beforeAfter.length > 0 && (
          <div className={`${styles.beforeAfterWrap} print-avoid-break`}>
            <h3 className={styles.subHeading}>도입 전후 변화</h3>
            <div className={styles.beforeAfterList}>
              {aiEngineering.beforeAfter.map((row) => (
                <div key={row.area} className={styles.beforeAfterRow}>
                  <span className={styles.beforeAfterArea}>{row.area}</span>
                  <div className={styles.beforeAfterCols}>
                    <div className={styles.beforeAfterCol}>
                      <span className={styles.colTag}>도입 전</span>
                      <p>
                        <InlineFormattedText text={row.before} />
                      </p>
                    </div>
                    <div className={styles.beforeAfterCol}>
                      <span className={styles.colTagAfter}>도입 후</span>
                      <p>
                        <InlineFormattedText text={row.after} />
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {aiEngineering.relatedPosts.length > 0 && (
          <div className={styles.aiRelatedPosts}>
            <span className={styles.relatedLabel}>연계 기술 기록</span>
            <ul className={styles.relatedList}>
              {aiEngineering.relatedPosts.map((slug) => (
                <li key={slug}>
                  <Link href={`${ROUTES.BLOG}${slug}/`} className={styles.relatedLink}>
                    {postTitleBySlug.get(slug) ?? slug}
                    <span className={styles.arrow} aria-hidden="true">
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <SkillTreeSection data={skillTree} />

      <section className={`${styles.section} print-avoid-break`} aria-labelledby="extras-heading">
        <h2 id="extras-heading" className={styles.sectionTitle}>
          <span className={styles.sectionNum} aria-hidden="true">
            05
          </span>
          학력 · 교육 · 자격
        </h2>

        <div className={styles.extrasGrid}>
          <div className={styles.extrasGroup}>
            <h3 className={styles.extrasSubTitle}>학력</h3>
            <ul className={styles.extrasList}>
              {extras.education.map((edu) => (
                <li key={`${edu.school}-${edu.period}`}>
                  <div className={styles.extrasRow}>
                    <strong>
                      {edu.school} — {edu.major}
                    </strong>
                    <span className={styles.extrasDate}>
                      {edu.period} ({edu.status})
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <h3 className={styles.extrasSubTitle}>전문 교육</h3>
            <ul className={styles.extrasList}>
              {extras.training.map((tr) => (
                <li key={tr.name}>
                  <div className={styles.extrasRow}>
                    <strong>{tr.name}</strong>
                    <span className={styles.extrasDate}>{tr.period}</span>
                  </div>
                  <p className={styles.extrasDesc}>{tr.summary}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.extrasGroup}>
            <h3 className={styles.extrasSubTitle}>자격증</h3>
            <ul className={styles.extrasList}>
              {extras.certifications.map((cert) => (
                <li key={cert.name}>
                  <div className={styles.extrasRow}>
                    <strong>{cert.name}</strong>
                    <span className={styles.extrasDate}>{cert.date}</span>
                  </div>
                  <p className={styles.extrasDesc}>{cert.issuer}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {featuredPosts.length > 0 && (
        <section
          className={`${styles.section} print-avoid-break`}
          aria-labelledby="articles-heading"
        >
          <div className={styles.articlesHeader}>
            <h2 id="articles-heading" className={styles.sectionTitleInline}>
              <span className={styles.sectionNum} aria-hidden="true">
                06
              </span>
              대표 기술 글
            </h2>
            <Link href={ROUTES.BLOG} className={`${styles.sectionActionLink} no-print`}>
              전체 글 보기 ({totalPostCount})
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
            </Link>
          </div>

          <div className={styles.articleList}>
            {featuredPosts.map((post) => (
              <Link key={post.slug} href={`${ROUTES.BLOG}${post.slug}/`} className={styles.articleRow}>
                <div className={styles.articleMeta}>
                  <span className={styles.articleCategory}>
                    {getBlogCategoryLabel(post.category)}
                  </span>
                  <span className={styles.articleDate}>{post.date}</span>
                  <span className={styles.articleRead}>약 {post.readingMinutes}분 읽기</span>
                </div>
                <div className={styles.articleTitleRow}>
                  <h3 className={styles.articleTitle}>{post.title}</h3>
                  <span className={`${styles.arrow} no-print`} aria-hidden="true">
                    ↗
                  </span>
                </div>
                <p className={styles.articleSummary}>{post.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
