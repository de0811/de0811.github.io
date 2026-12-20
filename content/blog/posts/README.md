# 이력서 연계 대표 기술 블로그 글 5편 설계 맵

> 이력서의 핵심 성과 불릿과 **1:1로 연결**되는 심화 기술 글 5편 목록입니다.  
> 모든 글은 사내 도메인·제품명·고객사명·원문 코드를 일반화하고 아키텍처·트레이드오프·검증 수치 중심으로 작성합니다.

| # | 슬러그 (`content/blog/posts/<slug>.mdx`) | 제목 | 연계 이력서 섹션 |
|---:|---|---|---|
| 1 | `streaming-proxy-oom-zero` | `-Xmx256m`에서 4.6GB 동시 다운로드 OOM 0건 달성기 — `RestTemplate` 스트리밍·서블릿 필터·서명 토큰 3단 해부 | `01-nshc.md` (대용량 스트리밍 프록시) |
| 2 | `multinode-rdbms-queue-and-key-rotation` | Redis 없이 8종 RDBMS로 멀티노드 분산 빌드 큐·무중단 키 순환·DB-S3 정합성 설계하기 | `01-nshc.md` (멀티노드 큐 · 키 순환 · DB-S3 정합성) |
| 3 | `log-ingestion-backpressure-self-healing` | 고용량 위협 로그 인제스천 파이프라인 — 100k 백프레셔 큐·워치독 복구·Self-Healing 5-테이블 통계 집계 | `01-nshc.md` (비동기 로그 워커 · 통계 엔진) |
| 4 | `deterministic-ai-engineering-harness` | 프롬프트를 믿지 마라 — 16종 결정론적 훅과 690개 에이전트 토큰 계측으로 만든 실전 AI 엔지니어링 하니스 | `ai-engineering.md` (AI 하니스 · 거버넌스 · 계측) |
| 5 | `spring-boot-3-security-defense` | Spring Boot 3 보안·예외 실전 방어선 — `PathPatternParser` 정규화 · IDOR `fail-closed` · 정규 경로 검증과 AOP `afterCommit` 감사 | `01-nshc.md` (보안 아키텍처 · 라이선스 시스템 현대화) |
