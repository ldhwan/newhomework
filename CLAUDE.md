# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**보안뉴스 기반 동향 분석 대시보드** (Security News Trend Analysis Dashboard)

A web-based dashboard that automatically collects security news every 2 weeks, classifies incidents into 5 categories, and visualizes statistics with filtering and reporting capabilities. Target users: security officers and managers.

**Key Requirements from PRD:**
- Auto-collect 50-100 news articles every 2 weeks
- Classify into 5 types: hacking, malware, data breach (개인정보유출), DDoS, other
- Dashboard with date/type/severity filters
- Bar charts showing incident distribution by type
- Search functionality
- Report generation (PDF/Excel) — P1 feature

## 📊 Development Roadmap

```
Phase 1: Setup & DB        [████████████████████████████] 100% ✅
Phase 2: News Scraper      [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
Phase 3: Classifier        [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
Phase 4: Backend API       [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
Phase 5: Frontend UI        [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
Phase 6: Filtering         [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
Phase 7: Report Gen        [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
Phase 8: Testing & Deploy  [░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0%
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
전체 진행률                  [████████░░░░░░░░░░░░░░░░░░░] 12.5%
```

**Start Phase**: 각 단계는 이전 단계가 완료된 후 시작하세요.
**When to Stop**: 각 phase의 성공 기준이 모두 충족되면 다음 phase로 이동하세요.

## Recommended Architecture

### Tech Stack (Suggested)
- **Backend**: Node.js/Python (for news collection scheduler + API)
- **Frontend**: React/Vue (for interactive dashboard)
- **Database**: SQLite/PostgreSQL (store collected articles + classifications)
- **Scheduling**: node-cron / APScheduler (bi-weekly news collection)
- **Charting**: Chart.js / ECharts (bar charts)
- **Reporting**: jsPDF / python-pptx (PDF/Excel export)

### Directory Structure (Recommended)
```
SecurityNews/
├── CLAUDE.md
├── prd.md
├── docs/                          # Documentation
│   └── architecture.md
├── backend/
│   ├── server.js / main.py         # API entry point
│   ├── routes/
│   │   ├── articles.js             # News article CRUD
│   │   ├── statistics.js           # Dashboard stats endpoint
│   │   └── reports.js              # Report generation
│   ├── services/
│   │   ├── newsScraper.js          # News collection logic
│   │   ├── classifier.js           # Keyword-based classification
│   │   └── reportGenerator.js      # PDF/Excel export
│   ├── scheduler/
│   │   └── collectionJob.js        # Bi-weekly scheduler
│   ├── models/
│   │   └── Article.js / article.py # Data schema
│   ├── config/
│   │   └── keywords.js             # Classification keywords
│   └── database/
│       └── db.js / db.py           # DB init + migrations
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── components/
│   │   │   ├── Dashboard.js        # Main stats view
│   │   │   ├── FilterPanel.js      # Filters (date/type/severity)
│   │   │   ├── StatCard.js         # KPI cards (total, top type, etc)
│   │   │   ├── IncidentChart.js    # Bar chart component
│   │   │   ├── NewsList.js         # Article list / pagination
│   │   │   └── ReportButton.js     # Report generation trigger
│   │   └── services/
│   │       └── api.js              # API client
│   └── package.json
├── tests/
│   ├── classifier.test.js          # Classification logic tests
│   ├── api.test.js                 # API endpoint tests
│   └── newsScraper.test.js         # News collection tests
└── package.json
```

## Development Phases

### Phase 1: Project Setup & Database (완성도: MVP 10%)
**목표**: 프로젝트 구조 설정 및 데이터베이스 준비
**예상 시간**: 1-2시간

#### 할 일:
- [ ] Node.js 백엔드 프로젝트 초기화 (`npm init`)
- [ ] 필수 패키지 설치: express, sqlite3/better-sqlite3, uuid, dotenv
- [ ] 디렉토리 구조 생성 (backend/, frontend/, tests/)
- [ ] SQLite 데이터베이스 스키마 작성
  - articles 테이블 생성 (id, title, summary, source_url, published_date, incident_type, severity, affected_entities, scraped_at, created_at, updated_at)
- [ ] `backend/database/db.js` 작성 (테이블 초기화 함수)
- [ ] `backend/models/Article.js` 작성 (Article 클래스)

#### 성공 기준:
- 데이터베이스 파일 생성됨 (db.sqlite)
- 빈 articles 테이블 생성됨
- `node backend/database/db.js` 실행 시 테이블 생성됨

---

### Phase 2: News Scraper 구현 (완성도: MVP 25%)
**목표**: 보안뉴스 사이트에서 자동으로 기사 수집
**예상 시간**: 1-1.5시간

#### 할 일:
- [ ] 필수 패키지 설치: axios, cheerio (또는 puppeteer)
- [ ] `backend/services/newsScraper.js` 작성
  - 보안뉴스(boannews.com) RSS 또는 웹 크롤링
  - 제목, 요약, 발행일, URL 추출
  - UUID로 중복 제거 (동일 URL 검사)
  - 30-50개 기사 수집
- [ ] `backend/scheduler/collectionJob.js` 작성
  - 뉴스 수집 후 DB에 저장
  - scraper 실행 가능하게 구성
- [ ] 테스트 데이터 추가 (수동으로 10개 샘플 기사 입력)

#### 성공 기준:
- `npm run scrape` 실행 시 기사가 DB에 저장됨
- 기사에 title, summary, published_date가 모두 있음
- 동일 기사 2번 수집 시 중복 제거됨

---

### Phase 3: 자동 분류 시스템 (완성도: MVP 40%)
**목표**: 수집된 기사를 5가지 카테고리로 자동 분류
**예상 시간**: 1-1.5시간

#### 할 일:
- [ ] `backend/config/keywords.js` 작성
  - 각 카테고리별 키워드 목록 정의
  - hacking: "해킹", "침투", "APT", "공격" 등
  - malware: "악성코드", "랜섬웨어", "바이러스" 등
  - breach: "개인정보", "유출", "정보유출", "고객정보" 등
  - ddos: "DDoS", "분산공격", "서비스거부" 등
- [ ] `backend/services/classifier.js` 작성
  - 제목 + 요약에서 키워드 매칭 (case-insensitive)
  - 우선순위 정해서 multiple match 처리
  - incident_type, severity 값 설정
- [ ] DB 마이그레이션: 기존 기사에 분류 적용

#### 성공 기준:
- 샘플 기사 10개 분류 시 정확도 80% 이상 (수동 검증)
- 각 카테고리별로 최소 1개씩 분류됨
- `classifier.classify("제목", "요약")` 함수 정상 작동

---

### Phase 4: 백엔드 API 구현 (완성도: MVP 55%)
**목표**: 대시보드에 필요한 데이터 제공 API 만들기
**예상 시간**: 1.5시간

#### 할 일:
- [ ] `backend/server.js` 작성 (Express 앱 초기화)
- [ ] `backend/routes/articles.js` 작성
  - GET `/api/articles` - 기사 목록 조회 (페이지네이션)
  - 쿼리 파라미터: startDate, endDate, type[], severity, keyword
- [ ] `backend/routes/statistics.js` 작성
  - GET `/api/stats` - 통계 데이터
  - 응답: { totalCount, topType, severityDistribution, typeDistribution }
- [ ] 기본 에러 처리 추가
- [ ] CORS 설정

#### 성공 기준:
- `npm run dev` 실행 후 `http://localhost:3000/api/articles` 응답 정상
- `/api/stats` 호출 시 JSON 응답 정상
- 필터 파라미터 적용 시 결과 올바르게 필터링됨

---

### Phase 5: 프론트엔드 기본 UI (완성도: MVP 70%)
**목표**: React 대시보드 기본 레이아웃 구성
**예상 시간**: 1.5시간

#### 할 일:
- [ ] React 프로젝트 초기화 (`npx create-react-app frontend`)
- [ ] 필수 패키지 설치: axios, chart.js, react-chartjs-2
- [ ] `frontend/src/components/` 폴더 생성 및 컴포넌트 작성:
  - [ ] `StatCard.js` - 3개 통계 카드 (총 건수, 최다 유형, 심각도 분포)
  - [ ] `IncidentChart.js` - 사고 유형별 막대 차트
  - [ ] `NewsList.js` - 기사 목록 (카드 형식, 페이지네이션)
  - [ ] `FilterPanel.js` - 기본 필터 UI (아직 동작 안 함)
- [ ] `frontend/src/services/api.js` 작성 (API 클라이언트)
- [ ] 기본 CSS / 레이아웃 스타일링

#### 성공 기준:
- `npm start` 실행 후 대시보드 화면 표시됨
- 3개 stat card 보임
- 막대 차트 보임
- 기사 목록 10개 표시됨

---

### Phase 6: 필터링 & 검색 기능 (완성도: MVP 85%)
**목표**: 사용자가 데이터를 원하는 대로 필터링 가능
**예상 시간**: 1.5시간

#### 할 일:
- [ ] `FilterPanel.js` 기능 구현
  - 날짜 범위 선택 (시작일, 종료일)
  - 사고 유형 다중 선택 (체크박스)
  - 심각도 선택 (높음/중간/낮음)
  - 키워드 검색 입력창
- [ ] 필터 상태 관리 (Context API 또는 useState)
- [ ] 필터 변경 시 API 호출
  - 동적으로 `/api/articles?startDate=...&type=hacking&type=malware` 호출
  - 동적으로 `/api/stats?startDate=...` 호출
- [ ] 차트, 통계카드, 기사목록 동시 업데이트

#### 성공 기준:
- 날짜 필터 변경 시 기사 목록, 차트, 통계 모두 업데이트됨
- 사고 유형 체크박스로 여러 개 선택 가능
- 키워드 검색 시 제목/요약에 포함된 기사만 표시
- 심각도 필터 작동

---

### Phase 7: 보고서 생성 (P1 기능, 완성도: MVP 95%)
**목표**: 현재 필터 결과를 PDF로 내보내기
**예상 시간**: 1시간

#### 할 일:
- [ ] 필수 패키지 설치: jspdf
- [ ] `backend/services/reportGenerator.js` 작성
  - 통계 데이터 + 필터된 기사 데이터로 PDF 생성
  - 포함 내용:
    - 생성 날짜
    - 필터 범위 (기간, 유형, 심각도)
    - 3개 통계 카드
    - 차트 이미지 (base64)
    - 상위 10개 기사 요약
- [ ] `backend/routes/reports.js` 작성
  - POST `/api/reports/generate` - PDF 생성 및 다운로드
- [ ] 프론트엔드 `ReportButton.js` 추가
  - 현재 필터 상태로 보고서 생성 버튼

#### 성공 기준:
- 대시보드에서 "보고서 생성" 버튼 클릭 후 PDF 다운로드됨
- PDF에 통계, 차트, 기사 정보 포함됨
- 필터를 변경 후 생성해도 필터된 데이터만 포함됨

---

### Phase 8: 테스트 & 배포 (완성도: MVP 100%)
**목표**: 버그 수정 및 배포 준비
**예상 시간**: 1시간

#### 할 일:
- [ ] Unit tests 작성
  - `tests/classifier.test.js` - 분류 로직 테스트 (5개 이상)
  - `tests/newsScraper.test.js` - 스크래퍼 테스트 (3개 이상)
- [ ] Integration tests
  - 실제 API 호출 테스트 (필터링, 검색)
  - 보고서 생성 테스트
- [ ] 수동 테스트 (E2E)
  - 전체 워크플로우: 데이터 수집 → 분류 → 대시보드 조회 → 필터 → 보고서 생성
  - 각 필터 조합 테스트 (한국어 키워드, 날짜 범위 등)
- [ ] 버그 수정 및 성능 최적화
- [ ] README.md 작성 (설치, 실행, 사용 방법)
- [ ] 배포 준비 (환경변수, production 빌드)

#### 성공 기준:
- 테스트 통과율 100%
- 개인정보유출, 해킹, 악성코드, DDoS, 기타 모두 정상 분류
- 모든 필터 조합 정상 작동
- 보고서 생성 정상
- 배포 준비 완료

## Key Development Decisions

### News Scraping Strategy
- Use web scraper (cheerio/Beautiful Soup) or RSS feeds if available
- Store article metadata in DB with UUID for deduplication
- Add `scraped_at` timestamp to track collection cycles

### Classification Approach
- Keyword matching on title + summary (case-insensitive)
- If multiple types match, use priority order (or flag for manual review)
- Store classification result + confidence score for future ML upgrades

### Database Schema (Minimal)
```
articles:
  - id (UUID)
  - title
  - summary
  - source_url
  - published_date
  - incident_type (enum: hacking, malware, breach, ddos, other)
  - severity (enum: high, medium, low)
  - affected_entities (count or list)
  - scraped_at
  - created_at
  - updated_at (for manual corrections)
```

### Filter Behavior
- Default: last 2 weeks
- Date filters use `published_date` (article date, not scrape date)
- Type/severity are AND conditions; multiple types are OR
- Search hits title + summary

## Common Commands (Add to package.json)

```json
{
  "scripts": {
    "dev": "node backend/server.js",
    "scrape": "node backend/scheduler/collectionJob.js",
    "test": "jest",
    "test:scraper": "jest tests/newsScraper.test.js",
    "test:classifier": "jest tests/classifier.test.js",
    "lint": "eslint .",
    "build": "npm run build:frontend",
    "build:frontend": "cd frontend && npm run build"
  }
}
```

## Notes for Future Development

- **Real-time Updates (v1.1)**: Add WebSocket for dashboard refresh without page reload
- **Trend Analysis (v2)**: Compare monthly aggregates; store historical stats
- **Alerts (v2)**: Email/Slack notifications on high-severity incidents (requires mail server config)
- **Multi-language (v3)**: Currently Korean-only; add i18n framework early if needed
- **Auth (v3)**: MVP assumes single user; add role-based access later

## Testing Strategy

- Unit tests for classifier (edge cases: multi-type articles, abbreviations)
- Integration tests for scraper + DB save cycle
- E2E tests for dashboard filters (date range, multi-type select, search)
- Manual testing on real articles before each bi-weekly collection

## Important: Data Sources

The PRD lists these target news sites:
- 보안뉴스 (boannews.com)
- 뉴스페이스 (newspace.co.kr)
- ZDNet Korea (zdnet.co.kr/security)

Verify that scraping these sites complies with their Terms of Service; consider RSS feeds or official APIs if available.
