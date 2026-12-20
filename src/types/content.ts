export interface ProfileContacts {
  email: string;
  github: string;
  blog: string;
  linkedin?: string;
}

export interface ProfileHighlight {
  label: string;
  value: string;
  detail: string;
}

export interface ProfileSummaryPoint {
  title: string;
  body: string;
}

export interface ProfileData {
  name: string;
  englishName: string;
  role: string;
  headline: string;
  careerStart: string;
  backendStart: string;
  location: string;
  contacts: ProfileContacts;
  pdfDownloadPath: string;
  llmsTxtPath: string;
  highlights: ProfileHighlight[];
  summaryPoints: ProfileSummaryPoint[];
  summaryRaw: string;
}

export interface CareerProjectItem {
  title: string;
  metric: string;
  problem: string;
  solution: string;
  result: string;
  tags: string[];
  blogSlug?: string;
}

export interface CareerProject {
  id: string;
  title: string;
  period: string;
  ownership?: string;
  scale?: string;
  items: CareerProjectItem[];
}

export interface CareerPhase {
  id: string;
  role: string;
  period: string;
  weight: "primary" | "supporting";
  summary: string;
  backendValue?: string;
  techStack: string[];
  projects?: CareerProject[];
  highlights?: string[];
}

export interface CareerPeriod {
  start: string;
  end: string | null;
  current: boolean;
}

export interface CareerData {
  id: string;
  company: string;
  department: string;
  totalPeriod: CareerPeriod;
  order: number;
  phases: CareerPhase[];
  bodyRaw: string;
}

export interface AiMetric {
  label: string;
  value: string;
  note: string;
}

export interface AiPillar {
  id: string;
  title: string;
  blogSlug: string | null;
  points: string[];
}

export interface AiBeforeAfter {
  area: string;
  before: string;
  after: string;
}

export interface AiEngineeringData {
  title: string;
  scope: string;
  headline: string;
  period: string;
  blogCategory?: string;
  tools: string[];
  relatedPosts: string[];
  metrics: AiMetric[];
  pillars: AiPillar[];
  beforeAfter: AiBeforeAfter[];
  bodyRaw: string;
}

export interface SkillBranch {
  id: string;
  label: string;
  order: number;
}

export interface Milestone {
  id: string;
  index: number;
  period: string;
  label: string;
  type: "career" | "study";
  careerRef: string | null;
  summary: string;
}

export interface SkillNode {
  id: string;
  name: string;
  icon: string;
  category: string;
  branch: string;
  tier: number;
  unlockedAt: string;
  evolvedAt: string[];
  parentIds: string[];
  shortContext: string;
  acquiredStory: string;
  relatedCareerIds: string[];
}

export interface SkillTreeData {
  branches: SkillBranch[];
  milestones: Milestone[];
  skills: SkillNode[];
}

export interface EducationEntry {
  school: string;
  major: string;
  period: string;
  status: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  date: string;
}

export interface TrainingEntry {
  name: string;
  period: string;
  summary: string;
}

export interface ExtrasData {
  education: EducationEntry[];
  certifications: CertificationEntry[];
  training: TrainingEntry[];
}

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPostSummary {
  title: string;
  slug: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  readingMinutes: number;
  relatedCareerId?: string;
  featuredInResume?: boolean;
}

export interface BlogPost extends BlogPostSummary {
  bodyHtml: string;
  bodyRaw: string;
  toc: BlogTocItem[];
}
