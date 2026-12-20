---
id: "nshc"
company: "엔에스에이치씨 (NSHC)"
department: "모바일보안사업본부"
totalPeriod:
  start: "2017-02"
  end: null
  current: true
order: 1
phases:
  - id: "phase-backend"
    role: "Backend Engineer (서버2팀 · 주력)"
    period: "2021.08 ~ 현재"
    weight: "primary"
    summary: "설치형 모바일 보안 플랫폼 6개 핵심 모듈 0->1 단독 개발 및 5년+ 운영, 사내 라이선스 시스템 현대화, 정기점검 자동화 협업"
    techStack:
      - "Java"
      - "Spring Boot"
      - "Spring Data JPA"
      - "QueryDSL (OpenFeign 6.12)"
      - "Spring Batch"
      - "Spring Security & JWT"
      - "ShedLock"
      - "8종 RDBMS"
      - "AWS S3"
      - "Docker"
      - "TypeScript / React / Next.js"
    projects:
      - id: "security-platform"
        title: "설치형 모바일 보안 통합 플랫폼 — 6개 핵심 모듈 0 -> 1 단독 구축 및 5년+ 운영"
        period: "2021.08 ~ 현재"
        ownership: "빌드·콘솔·로그 서버 3종, CI/CD CLI, DB 이관 배치, Android SDK 단독 개발 · 프론트 2024~2026 전담(48/49 커밋)"
        scale: "고객사 폐쇄망 온프레미스(외부 WAS·멀티노드) 및 클라우드 상용 배포 · Spring Boot 2.7 / 3.5 두 세대 동시 운영"
        items:
          - title: "대용량 파일 스트리밍 다운로드 전환으로 메모리 부족(OOM) 해결"
            metric: "256MB 메모리 · 4.6GB 동시 처리 OOM 0건"
            problem: "수백 MB~GB 앱 다운로드 시 중계 서버·로깅 필터·브라우저 세 곳에서 파일을 통째로 메모리에 올려 서버 OOM과 화면 멈춤 발생"
            solution: "**InputStream 직결 스트리밍**으로 바꾸고 필터의 응답 복사를 제거, 브라우저 Blob 방식을 **HMAC512 단기 서명 토큰** 직접 다운로드로 교체"
            result: "256MB 제한 메모리(-Xmx256m)에서 **4.6GB(989MB x 5) 동시 다운로드 OOM 0건**, **MD5 100% 일치** 및 화면 멈춤 해결"
            tags: ["JVM OOM", "ResponseExtractor", "Streaming I/O", "HMAC512"]
            blogSlug: "streaming-proxy-oom-zero"
          - title: "Redis 없이 관계형 DB만으로 멀티노드 작업 큐 및 자동 복구 구현"
            metric: "외부 큐 0개 · 멀티노드 중복 실행 0건"
            problem: "폐쇄망 고객사에서 서버를 여러 대로 늘릴 때 같은 대기 작업을 중복 실행하거나, 서버 강제 종료 시 작업이 실행 상태에 멈추는 문제"
            solution: "짧은 트랜잭션의 **DB 비관적 잠금·조건부 선점**으로 중복을 막고, 8-way fetchJoin 선로딩·**10초 생존 신호 자동 복구**·ShedLock 적용"
            result: "외부 Redis·Kafka 없이 **8종 DB만으로 멀티노드 작업 분배·자동 복구** 해결"
            tags: ["PESSIMISTIC_WRITE", "Concurrency", "QueryDSL", "ShedLock"]
            blogSlug: "multinode-rdbms-queue-and-key-rotation"
          - title: "무중단 암호화 키 교체 및 DB-파일 저장소(로컬/S3) 일치 보장"
            metric: "키 교체 데드락 0건 · 누락/임시 파일 0건"
            problem: "주기적 AES 키 교체와 인증서 등록이 겹칠 때 잠금 순서가 꼬여 데드락 위험이 생기고, DB 롤백 시 디스크·S3 파일만 남거나 지워지는 불일치 발생"
            solution: "읽기·쓰기 키를 분리해 잠금 순서를 고정(ORDER BY useType ASC)하고, **롤백 시 임시 파일 삭제·커밋 후 원본 삭제**로 트랜잭션 동기화"
            result: "운영 중 **무중단·데드락 0건 키 교체** 및 로컬 디스크·S3 파일 정합성 확보"
            tags: ["Deadlock Prevention", "TransactionSynchronization", "AWS S3"]
            blogSlug: "multinode-rdbms-queue-and-key-rotation"
          - title: "대량 탐지 로그 비동기 수집 및 통계 불일치 해결"
            metric: "10만 건 대기열 · 3,000건/0.3초 묶음 저장"
            problem: "반복문 위치 실수로 통계가 중복 집계되고, 로그 폭주 시 메모리 한도가 없었으며 다중 서버 동시 기록 시 통계 중복 행 발생"
            solution: "반복문 버그를 고치고 **10만 건 대기열 상한**, **3,000건/0.3초 묶음 집계**, **죽은 스레드 자동 재시작** 적용, 중복 통계 행은 첫 행으로 자동 병합"
            result: "원본 로그와 **5종 대시보드 통계 100% 일치**, 로그 급증·멀티노드 환경에서도 메모리 부족 없이 안정 수집"
            tags: ["Backpressure", "Micro-batch", "Watchdog"]
            blogSlug: "log-ingestion-backpressure-self-healing"
          - title: "8종 RDBMS 단일 코드 지원 & 대용량 DB 병렬 이관 배치 구축"
            metric: "8종 DB 단일 WAR · 8스레드 병렬 이관"
            problem: "고객사마다 사용하는 DB(8종)와 외부 WAS가 다르고, 기본 키(PK)가 없는 구형 대용량 테이블을 새 DB로 옮겨야 하는 과제"
            solution: "단일 WAR에서 8종 DB 문법·외부 WAS(JNDI) 차이를 흡수하고, 3개 DataSource를 분리한 **Spring Batch 8스레드 병렬 이관 배치** 단독 개발"
            result: "**단일 코드로 8종 DB·외부 WAS 대응** 및 구형 대용량 데이터 사전 진단·병렬 이관 자동화"
            tags: ["8종 RDBMS", "Dual DataSource", "Spring Batch", "Partitioning"]
          - title: "모바일 SDK 양단 암호화(ECDH) 및 멀티노드 세션 복원"
            metric: "스티키 세션 없이 멀티노드 복호화 100%"
            problem: "로드밸런서 뒤 멀티노드 환경에서 키 교환 서버와 후속 로그 수신 서버가 달라질 때 복호화 실패 발생"
            solution: "서버와 Android JNI SDK 양단의 **ECDH P-256 키 교환·암호화**를 직접 구현하고, 로컬 키가 없으면 **DB에서 세션 자동 복원** 처리"
            result: "고객사 네트워크에 **스티키 세션 없이** 멀티노드 암호화 통신 **복호화 100%** 안정 처리"
            tags: ["ECDH P-256", "JNI", "Android SDK", "Multi-Node Session"]
          - title: "Spring Boot 3.5 업그레이드 · 구조 리팩토링 및 권한·보안 허점 수정"
            metric: "Spring Boot 2.7 -> 3.5 · 주요 보안 허점 해결"
            problem: "초기 개발 시 쌓인 Entity 직접 노출·절차식 코드 부채와 Spring Boot 3 전환 시 바뀐 주소 매칭 규칙, 빈 권한 조건 시 전체 데이터 노출 위험"
            solution: "3종 서버를 **Java 17 · Spring Boot 3.5**로 올리며 DTO·도메인 모델을 정리하고, 보안 경로 정비·**빈 권한 조회 기본 차단**·QueryDSL 보안 패치 적용"
            result: "구형·신형 에디션 코드 구조 통일 및 **권한 우회·보안 취약점 점검 통과**"
            tags: ["Spring Boot 3.5", "Domain Refactoring", "Spring Security", "CVE-2024-49203"]
            blogSlug: "spring-boot-3-security-defense"
      - id: "license-system"
        title: "사내 라이선스 · 유지보수 통합 관리 시스템 — 레거시 현대화 & 보안·테스트 구축"
        period: "2023.06 ~ 현재"
        ownership: "프론트엔드 초기 구축 주도(70.8%) · 2026년 백엔드 현대화 및 보안·테스트 주도(95.4%, 누적 75.5%)"
        scale: "사내 전 보안 제품의 라이선스 발급·검증·유지보수 이력 관리 시스템"
        items:
          - title: "트랜잭션 커밋 후에만 기록되는 공통 감사로그(AOP) 구현"
            metric: "롤백 시 거짓 감사 기록 0건"
            problem: "기능마다 감사로그 코드가 흩어져 있고, 작업이 실패해 롤백되어도 감사 기록이 남거나 JPA 조회가 꼬이는 문제"
            solution: "Spring AOP로 생성·수정·삭제를 한곳에서 감싸고, Map으로 미리 복사해 둔 뒤 **커밋 직후(afterCommit)에만** 감사로그 저장"
            result: "**롤백 시 거짓 감사 기록 0건**, 실제 커밋된 변경만 100% 기록하는 공통 구조 정착"
            tags: ["Spring AOP", "TransactionSynchronization", "Audit"]
            blogSlug: "spring-boot-3-security-defense"
          - title: "파일 경로 우회 차단 및 87곳 예외 처리 정리"
            metric: "경로 우회 테스트 9종 차단 · 공통 예외 처리"
            problem: "화면에서 보낸 파일 경로 문자열을 그대로 믿어 상위 폴더 접근 위험이 있었고, 컨트롤러 87곳의 catch(Exception)가 내부 에러를 노출하거나 HTTP 오류 코드를 500으로 덮어쓰는 문제"
            solution: "파일 접근을 **DB ID 조회 + 실제 물리 경로 검증**으로 바꾸고, **87곳 불필요한 예외 잡기 제거** 후 GlobalExceptionHandler로 표준화"
            result: "심볼릭 링크 등 **경로 우회 테스트 9종 차단** 및 일관된 에러 응답 규격 확립"
            tags: ["Canonical Path", "GlobalExceptionHandler", "API Contract"]
            blogSlug: "spring-boot-3-security-defense"
          - title: "Spring Boot 3.5 업그레이드 및 통합·회귀 테스트 구축"
            metric: "110개 파일 DTO 분리 · 통합 테스트 10종"
            problem: "Spring Boot 2.7 레거시 구조에 자동 테스트가 없어 코드를 고칠 때마다 사이드 이펙트 위험 발생"
            solution: "Java 17 · Spring Boot 3.5 전환과 **110개 파일 DTO 분리**·정규화를 마치고, **H2 10개 도메인 통합 테스트** 및 **1,161건 블랙박스 테스트** 수행"
            result: "레거시 구조 정리 완료 및 **수정 시 결함을 사전 차단하는 테스트 기반** 확보"
            tags: ["Spring Boot 3.5", "Java 17", "JUnit 5", "Integration Test"]
      - id: "inspection-and-demo"
        title: "고객사 정기 보안 점검 자동화(3인 협업) & 제품 체험 데모 웹"
        period: "2025.01 ~ 2026.02"
        ownership: "정기점검 자동화 3인 협업 48.1%(백엔드/API·일정 엔진 담당, 동료 담당 배치 분리 제외) · 체험 데모 웹 구축"
        scale: "Next.js App Router · Prisma · Google Workspace APIs · Docker Tomcat"
        items:
          - title: "반복 점검 일정(RRULE) 엔진 및 DB-캘린더 트랜잭션 연동"
            metric: "일정 상태 불일치 방지"
            problem: "고객사별 정기 점검 주기와 미정 일정을 Google Calendar와 연동할 때 상태 변경 도중 DB와 캘린더가 어긋날 위험"
            solution: "Next.js·Prisma 기반 공통 구조를 잡고 **표준 반복 규칙(RRULE) 파서·빌더**와 미정 <-> 예약 전환의 **Prisma 원자적 트랜잭션** 구현"
            result: "일정 등록·변경 시 **DB-캘린더 불일치 방지** 및 정기 점검 안내 자동화"
            tags: ["Next.js", "Prisma", "Google Calendar API", "RRULE"]
          - title: "고객사 보안 제품 웹 체험 데모 구축"
            metric: "웹 기반 즉시 시연 환경"
            problem: "도입 검토 고객사가 별도 설치 없이 웹에서 보안 제품 적용 결과를 바로 확인해 볼 시연 환경 필요"
            solution: "**Access/Refresh 토큰 인증**과 보안 모듈 버전 호환 관리를 구현하고 기존 C 보안 서버를 연동해 Docker 컨테이너로 배포"
            result: "영업·기술 검토 단계에서 **별도 설치 없이 즉시 시연 가능한 웹 데모** 제공"
            tags: ["JWT Auth", "C Server Integration", "Docker"]
  - id: "phase-planning-lead"
    role: "Product Planning & Project Leading"
    period: "2019.09 ~ 2021.07"
    weight: "supporting"
    summary: "기획자가 없는 환경에서 보안 웹 콘솔 전체 기획과 서버·화면 개발을 완료하고, 지연된 서비스 종료 예정 프로젝트의 일정·품질을 관리해 장애 0건으로 마무리"
    backendValue: "직접 기획한 권한·인증서·보안 규칙·로그 구조와 일정·작업 범위 관리 경험이 이후 백엔드 플랫폼 단독 구축의 설계 기반이 됨"
    techStack:
      - "웹 콘솔 0->1 전체 기획 (60p+)"
      - "서버·화면 개발 완료"
      - "일정 · 범위 · 완료 기준 PM 관리"
      - "Go 서버 병목 분석 PoC"
    highlights:
      - "**보안 웹 콘솔 0 -> 1 전체 기획 및 개발 완료 (2019.09 ~ 2020)**: 기획 인력이 없는 환경에서 **60p+ 전체 기획서 작성·기한 내 완료**(화면·흐름·기능·권한·인증서·12종 비밀번호 규칙·IP 접근제어·로그) 및 서버·화면 개발 -> 이후 단독 구축 백엔드 플랫폼의 원형으로 연결"
      - "**지연 프로젝트 리팩토링 PM 리딩 (2021 상반기)**: 일정이 밀리던 서비스 종료 예정 프로젝트를 맡아 작업 분해·일정 통제·단계별 완료 기준 관리를 수행해 기한 내 완료 및 **종료 시점까지 장애 0건** 달성"
  - id: "phase-security-analysis"
    role: "Security Analysis, Client PoC & Tooling Engineer"
    period: "2017.02 ~ 2019.08"
    weight: "supporting"
    summary: "금융·통신 등 외부 고객사 앱 취약점 진단·리포트 전달 및 기술 PoC를 수행하고, Python 기반 역공학·크로스 플랫폼 NDK 빌드·QA 자동화 도구 개발"
    backendValue: "외부 고객사 취약점 진단과 역공학 경험이 이후 서버 인증·권한·파일 경로 검증·암호화 설계 시 보안 허점을 짚어내는 눈으로 연결됨"
    techStack:
      - "외부 고객사 취약점 진단 & PoC"
      - "Python"
      - "C/C++"
      - "Android (AOSP / NDK / DEX / APK)"
      - "LLVM"
      - "ARM Assembly"
      - "IDA / GDB / Frida"
      - "QA · 빌드 자동화 도구"
    highlights:
      - "**외부 고객사 취약점 진단 · 리포트 전달 및 기술 PoC**: 금융·통신 등 외부 고객사 앱 정적·동적 취약점 분석 리포트 작성·전달 및 도입 검증용 기술 PoC·보안 검수 대응"
      - "**Python 기반 모바일 역공학 및 보안 엔진 보조 개발**: Python 기반 Frida·Xposed 후킹 분석·방어, ARM 어셈블리·IDA/GDB 디버깅·루팅 탐지·AOSP/DEX 분석, Linux/Windows/macOS NDK·LLVM 빌드 환경 및 DEX 분석기 연구 개발"
      - "**QA · 빌드 자동화 도구 제작**: Python·CLI 자동 테스트 도구, 단말 해상도 보정 QA 매크로·화면 비교 툴, 원클릭 엔진 빌드 환경(VS 6.0 -> g++/Linux 전환) 구축"
---

## Phase 1. Backend Engineer — 서버2팀 주력 (2021.08 ~ 현재)

### 1) 설치형 모바일 보안 통합 플랫폼 — 6개 핵심 모듈 0 -> 1 단독 구축 및 5년+ 운영
- **기간**: `2021.08 ~ 현재` | **기여도**: 빌드·콘솔·로그 서버 3종, CI/CD CLI, DB 이관 배치, Android SDK **6개 모듈 단독 개발**, 프론트엔드 `2024~2026` 전담 고도화(48/49 커밋)
- **시스템 규모**: 고객사 폐쇄망 온프레미스(외부 WAS·멀티노드) 및 클라우드 상용 배포 분산 플랫폼 (`Spring Boot 2.7/Java 8·11` 및 `Spring Boot 3.5/Java 17` 두 세대 동시 운영)

- **대용량 파일 스트리밍 다운로드 전환으로 메모리 부족(OOM) 해결**
  - 수백 MB~GB 앱 다운로드 시 중계 서버·로깅 필터·브라우저 세 곳에서 파일을 통째로 메모리에 올려 발생하던 서버 OOM과 화면 멈춤 해결
  - **InputStream 직결 스트리밍** 전환, 필터 응답 복사 제거, **HMAC512 단기 서명 토큰** 직접 다운로드 교체
  - **성과**: 256MB 제한 메모리(`-Xmx256m`)에서 **4.6GB(989MB x 5) 동시 다운로드 OOM 0건**, **MD5 100% 일치** 및 화면 멈춤 해결 -> [상세 기술 글](/blog/streaming-proxy-oom-zero/)

- **Redis 없이 관계형 DB만으로 멀티노드 작업 큐 및 자동 복구 구현**
  - 폐쇄망 멀티노드 환경의 동일 작업 중복 실행, 서버 강제 종료 시 작업 고착, 비동기 스레드 JPA 세션 단절 해결
  - 짧은 트랜잭션의 **DB 비관적 잠금(`PESSIMISTIC_WRITE`)·조건부 선점** + 8-way `fetchJoin()` 선로딩, **10초 생존 신호 자동 복구**, DB 시각 기준 `ShedLock` 결합으로 **8종 DB만으로 멀티노드 작업 분배·자동 복구** 해결 -> [상세 기술 글](/blog/multinode-rdbms-queue-and-key-rotation/)

- **무중단 암호화 키 교체 및 DB-파일 저장소(로컬/S3) 일치 보장**
  - 읽기·쓰기 키 2행을 항상 같은 순서(`ORDER BY useType ASC`)로 잠근 뒤 단일 트랜잭션에서 재암호화해 **무중단·데드락 0건 키 교체** 구현
  - `TransactionSynchronizationManager`로 **롤백 시 임시 파일 삭제·커밋 후 원본 삭제** 실행, 로컬 <-> AWS S3 전략 패턴 및 로컬 캐시 설계

- **대량 탐지 로그 비동기 수집 및 통계 불일치 해결**
  - 반복문 위치 실수 버그 수정 및 **10만 건 대기열 상한**, **3,000건/0.3초 묶음 집계**, **죽은 스레드 자동 재시작** 적용
  - 멀티노드 동시 삽입 중복 통계 행을 갱신 시 첫 행으로 합쳐 정리해 **5종 대시보드 통계 100% 일치** 확보 -> [상세 기술 글](/blog/log-ingestion-backpressure-self-healing/)

- **8종 RDBMS 단일 코드 지원 & 대용량 DB 병렬 이관 배치 구축**
  - **단일 코드로 8종 DB·외부 WAS 대응**(Oracle·Tibero·IBM DB2·MSSQL·MySQL·MariaDB·PostgreSQL·H2), 내부/외부 듀얼 DataSource 분리 및 외부 WAS(`JNDI` -> Hikari 폴백) 대응
  - 3개 DataSource를 분리한 **Spring Batch 8스레드 병렬 이관 배치** 단독 개발, PK 없는 테이블 가상 뷰(`@Subselect` + `ROW_NUMBER()`) 매핑 및 사전 진단(`--diagnose`) 지원

- **모바일 SDK 양단 암호화(ECDH) 및 멀티노드 세션 복원**
  - 서버-Android JNI SDK 양단 **ECDH P-256 키 교환·암호화** 직접 구현, 로드밸런서 멀티노드 환경에서 **스티키 세션 없이** 로컬 키가 없으면 **DB에서 세션 자동 복원**으로 **복호화 100%** 처리

- **Spring Boot 3.5 업그레이드 · 구조 리팩토링 및 권한·보안 허점 수정**
  - 3종 서버 **Java 17 · Spring Boot 3.5** 전환, `Req/Res/Find` DTO 분리·도메인 모델 정리·`CommonResponse<T>` 표준화, 보안 경로 정규화·**빈 권한 조회 기본 차단**·QueryDSL OpenFeign 6.12(`CVE-2024-49203`) 보안 패치로 **권한 우회·보안 취약점 점검 통과** -> [상세 기술 글](/blog/spring-boot-3-security-defense/)

---

### 2) 사내 라이선스 · 유지보수 통합 관리 시스템 — 레거시 현대화 & 보안·테스트 구축
- **기간**: `2023.06 ~ 현재` | **기여도**: 프론트엔드 초기 구축 주도(`70.8%`), `2026년` 백엔드 현대화·보안·테스트 주도(`95.4%`, 누적 `75.5%`)
- **트랜잭션 커밋 후에만 기록되는 공통 감사로그(`AuditAspect`)**: Spring AOP로 생성·수정·삭제를 감싸고 Map 스냅샷 복사 후 **`afterCommit()`에서만 저장**해 **롤백 시 거짓 감사 기록 0건** 달성
- **파일 경로 우회 차단 및 87곳 예외 처리 정리**: **DB ID 조회 + 실제 물리 경로 검증** 전환으로 **경로 우회 테스트 9종 차단**, **87곳 불필요한 예외 잡기 제거** 및 `GlobalExceptionHandler` 표준화
- **Spring Boot 3.5 업그레이드 및 통합·회귀 테스트 구축**: **110개 파일 DTO 분리**, 담당자 테이블 정규화, 계정 잠금 기준 통합(HTTP 423), **H2 10개 도메인 통합 테스트** 및 **1,161건 블랙박스 테스트** 수행

---

### 3) 고객사 정기 보안 점검 자동화(3인 협업) & 제품 체험 데모 웹
- **기간**: `2025.01 ~ 2026.02` | **기여도**: 정기점검 자동화 3인 협업(`48.1%`, 백엔드/API·일정 엔진 담당, 동료 담당 배치 분리 제외) · 체험 데모 웹 구축
- Next.js App Router·Prisma·Google Workspace APIs 공통 구조 설계, Drive/Gmail API 응답 규격 통일, **표준 반복 규칙(RRULE) 파서·빌더** 및 미정 <-> 예약 **Prisma 원자적 트랜잭션** 구현으로 **DB-캘린더 불일치 방지**
- 도입 검토 고객사용 보안 제품 웹 체험 데모(**Access/Refresh 토큰 인증**, 모듈 버전 호환 관리, C 서버 연동, Docker 배포)로 **별도 설치 없이 즉시 시연 가능한 웹 데모** 구축

---

## Phase 2. 보안 웹 콘솔 전체 기획 · 개발 완료 및 프로젝트 리딩 (2019.09 ~ 2021.07)
- **보안 웹 콘솔 0 -> 1 전체 기획 및 개발 완료 (`2019.09 ~ 2020`)**: 기획 인력이 없는 환경에서 **60p+ 전체 기획서 작성·기한 내 완료**(화면·흐름·기능·권한·인증서·12종 비밀번호 규칙·IP 접근제어·로그) 및 서버·화면 개발 -> 이후 단독 구축 백엔드 플랫폼의 원형으로 연결
- **지연 프로젝트 리팩토링 PM 리딩 (`2021 상반기`)**: 일정이 밀리던 서비스 종료 예정 프로젝트를 맡아 작업 분해·일정 통제·단계별 완료 기준 관리를 수행해 기한 내 완료 및 **종료 시점까지 장애 0건** 달성

---

## Phase 3. 고객사 취약점 진단/PoC · 모바일 역공학 및 QA 자동화 툴 개발 (2017.02 ~ 2019.08)
- **외부 고객사 취약점 진단 · 리포트 전달 및 기술 PoC**: 금융·통신 등 외부 고객사 앱 정적·동적 취약점 분석 리포트 작성·전달 및 도입 검증용 기술 PoC·보안 검수 대응
- **Python 기반 모바일 역공학 및 보안 엔진 보조 개발**: Python 기반 Frida·Xposed 후킹 분석·방어, ARM 어셈블리·IDA/GDB 디버깅·루팅 탐지·AOSP/DEX 분석, Linux/Windows/macOS NDK·LLVM 빌드 환경 및 DEX 분석기 연구 개발
- **QA · 빌드 자동화 도구 제작**: Python·CLI 자동 테스트 도구, 단말 해상도 보정 QA 매크로·화면 비교 툴, 원클릭 엔진 빌드 환경(VS 6.0 -> g++/Linux 전환) 구축
