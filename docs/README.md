# weekend-farm docs

> GitHub Pages로 게시되는 **주말농장 아지트** 사이트 폴더입니다. 정적 페이지 13개와 공용 스크립트 5개, 사진 목록(`photos/manifest.json`), 그리고 농막 안내서 분석 노트 1편으로 이루어져 있습니다.

## 한눈에 보기

| 항목 | 값 | 근거 |
|---|---|---|
| HTML 페이지 | 13개 — 콘텐츠 10 + 사진첩 리다이렉트 3 | `docs/*.html` |
| 스크립트 | 5개 — `i18n.js` · `app.js` · `dashboard.js` · `admin.js` · `assets/site.js` | `docs/` |
| 사진 목록 | 69장 (manifest 항목 = `photos/` 파일 수) | `photos/manifest.json` |
| 사진 분류 | 4개 — 아지트 8 · 텃밭 11 · 바베큐 8 · 농기구 42 (산출) | manifest의 `category` 집계 |
| 사진 연도 범위 | 2015 ~ 2026 | manifest의 `year` |
| 설명 문서 | 1편 — [farm-shelter-guide.md](farm-shelter-guide.md) | `docs/*.md` |
| 언어 | 한국어 / English 전환 | `i18n.js` |
| 접속 코드 게이트 | `config/access.json`에 코드의 SHA-256 해시만 저장 | `assets/site.js`, 루트 README |

```mermaid
pie showData
    title 사진 분류별 장수 (manifest 집계)
    "농기구" : 42
    "텃밭" : 11
    "아지트" : 8
    "바베큐" : 8
```

## 구조 지도

```mermaid
flowchart LR
    subgraph PAGES["📄 페이지"]
        IDX["index.html 홈"]
        DASH["dashboard.html 대시보드"]
        CAL["calendar.html 텃밭 캘린더"]
        GAL["gallery.html 사진첩"]
        INFO["farm-shelter · smart-farm · edu-center · certifications · climate · agri-stocks"]
        RED["garden · barbecue · tools (리다이렉트)"]
    end
    subgraph JS["🧩 스크립트"]
        SITE["assets/site.js 접속 코드 게이트"]
        I18N["i18n.js 한/영 전환"]
        APP["app.js 캘린더·사진첩·라이트박스"]
        DJS["dashboard.js 대시보드 집계"]
        ADM["admin.js 사진 관리자"]
    end
    subgraph DATA["🗂️ 데이터"]
        MAN[("photos/manifest.json")]
        PH[("photos/분류/연도/파일")]
        ACC[("config/access.json")]
    end
    PAGES --> SITE --> ACC
    PAGES --> I18N
    CAL --> APP
    DASH --> APP
    DASH --> DJS
    GAL --> APP
    GAL --> ADM
    RED -->|"gallery.html?category=…"| GAL
    APP -->|"읽기"| MAN
    DJS -->|"사진 수"| MAN
    MAN --> PH
    ADM -->|"GitHub API 커밋"| MAN
    ADM -->|"GitHub API 커밋"| PH
    INFO -.->|"분석 노트"| NOTE["farm-shelter-guide.md"]
```

*각 HTML의 `<script src>` 기준입니다. `site.js`·`i18n.js`는 리다이렉트 3개를 뺀 페이지가 불러옵니다.*

## 사진 목록(manifest) 흐름

```mermaid
sequenceDiagram
    participant M as 관리자 (gallery.html)
    participant A as admin.js
    participant G as GitHub REST API
    participant F as docs/photos/manifest.json
    participant V as 방문자 (gallery · dashboard)
    M->>A: 토큰 입력 (sessionStorage에만 보관)
    M->>A: 사진 업로드 · 교체 · 이름 변경 · 삭제
    A->>G: 기준 커밋의 manifest 읽기
    A->>G: blob · tree · commit 만들기 (사진 + manifest)
    A->>G: main 브랜치 ref 갱신
    alt 그 사이 다른 관리자가 브랜치를 바꿈
        G-->>A: 커밋 거부 → 목록 새로고침 후 다시 시도
    end
    V->>F: photos/manifest.json 읽기 (캐시 없이)
    F-->>V: category · year · name · path 목록
```

*근거: 루트 README "사진첩 관리 (admin.js)"와 `admin.js`·`app.js`·`dashboard.js`의 manifest 처리. `tests/admin-concurrency.test.js`가 동시 수정 회귀를 확인합니다.*

## 페이지 맵

| 페이지 | 제목 | 스크립트 (게이트·i18n 외) | 내용 |
|---|---|---|---|
| [index.html](index.html) | 주말농장 아지트 — 5도2촌 어반 오아시스 | — | 홈 |
| [dashboard.html](dashboard.html) | 농장 대시보드 | `app.js`, `dashboard.js` | 월별 파종·정식·수확 할 일, 작물 수, 사진 수 |
| [calendar.html](calendar.html) | 텃밭 캘린더 | `app.js` | 작물 검색·분류 필터 |
| [gallery.html](gallery.html) | 사진첩 | `app.js`, `admin.js` | 분류 탭·연도 필터·페이지 넘김·라이트박스, 관리자 사진 관리 |
| [farm-shelter.html](farm-shelter.html) | 농막·체류형 쉼터 | — | 유형 구분 · 예산 항목 · 12가지 체크리스트 |
| [smart-farm.html](smart-farm.html) | 스마트 팜 | — | 스마트 팜 안내 |
| [edu-center.html](edu-center.html) | 농촌 스마트팜 교육센터 창업·운영 | — | 교육센터 창업·운영 |
| [certifications.html](certifications.html) | 귀촌·은퇴 실용 자격증 | — | 자격증 비교 |
| [climate.html](climate.html) | 기후위기와 전원생활 | — | 기후위기와 전원생활 |
| [agri-stocks.html](agri-stocks.html) | 농산물 주식 | — | 농산물 관련 주식 |
| `garden.html` · `barbecue.html` · `tools.html` | 텃밭 · 바베큐 · 농기구 사진첩 | — | `gallery.html?category=…`로 이동 |

## 기능 카드

| | 기능 | 설명 |
|---|---|---|
| 🗓️ | 텃밭 캘린더 | `app.js`의 작물별 파종·수확 월 — 화성시 우정읍 노지 텃밭 기준의 참고 일정 |
| 📊 | 대시보드 | 이번 달 할 일과 작물 수, manifest 기준 사진 수 |
| 🖼️ | 사진첩 | 분류 4개 · 연도 필터 · 라이트박스; 관리자는 GitHub API로 직접 커밋 |
| 🌐 | 한/영 전환 | `i18n.js` — `data-i18n` 요소를 언어별 문구로 바꿈 |
| 🔐 | 접속 코드 게이트 | `site.js` — 해시 비교 방식의 간단한 접근 제한 (https 또는 localhost에서 동작) |

## 문서 카탈로그

| 문서 | 무엇을 담았나 | 날짜 | 읽을 때 |
|---|---|---|---|
| [farm-shelter-guide.md](farm-shelter-guide.md) | 농막생활 가이드 원문의 주제 6개, 웹 안내서 판단 지도(목적 → 비용 → 착수), 반영 원칙 5가지, 주의점 | 원문 2025-01-28 | farm-shelter.html의 근거를 확인할 때 |

## 어디서부터 읽을까

1. **사이트 둘러보기:** [index.html](index.html) → [dashboard.html](dashboard.html)에서 이번 달 할 일 확인.
2. **농막을 고민 중이라면:** [farm-shelter.html](farm-shelter.html) → 근거는 [farm-shelter-guide.md](farm-shelter-guide.md).
3. **사진 관리자라면:** 위 "사진 목록(manifest) 흐름"을 먼저 보고 [gallery.html](gallery.html)의 관리자 영역을 씁니다.
4. **로컬에서 보기:** `cd docs && python3 -m http.server 8000` 후 `http://localhost:8000`.
