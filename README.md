<p align="center">
  <img src="assets/repo-logo.svg" alt="weekend-farm logo" width="100%">
</p>

# 주말농장 아지트 (Weekend Farm Retreat)

흙을 만지고 계절을 기록하는 우리만의 주말농장 아지트 — 텃밭 캘린더, 대시보드,
사진첩, 자격증·교육센터·기후위기 등 귀촌/전원생활 정보 공간입니다.
빌드 과정이 없는 정적 사이트로 `docs/` 폴더에서 GitHub Pages로 서비스됩니다.

사이트: <https://leemgs.github.io/weekend-farm/>

> **나무의사(수목관리) 자격 안내는 `leemgs/life-plan`으로 통합했습니다.**
> 이 저장소의 `docs/certifications.html`은 귀촌·은퇴 생활에 쓰는 실용 자격증(굴착기·지게차·드론·조경·산림·유기농업·화물운송)만 다루고,
> 나무의사 상세 가이드(응시자격·IT 학·석·박사 최단 경로·양성기관·시험 전략)는
> <https://leemgs.github.io/life-plan/work-future.html#tree-shortest> 한 곳에서 관리합니다. 자격증 페이지 상단의 허브 카드가 이 주소로 연결됩니다.

## 페이지 구성

| 파일 | 내용 |
|---|---|
| `docs/index.html` | 홈 — 5도2촌 어반 오아시스 |
| `docs/dashboard.html` | 농장 대시보드 (월별 파종·정식·수확 할 일, 작물 수, 사진 수) |
| `docs/calendar.html` | 텃밭 캘린더 (작물 검색·분류 필터) |
| `docs/gallery.html` | 사진첩 (분류 탭·연도 필터·페이지 넘김·라이트박스, 관리자 사진 관리) |
| `docs/farm-shelter.html` | 농막·체류형 쉼터 (분석 노트: `docs/farm-shelter-guide.md`) |
| `docs/smart-farm.html` | 스마트 팜 |
| `docs/edu-center.html` | 농촌 스마트팜 교육센터 창업·운영 |
| `docs/certifications.html` | 귀촌·은퇴 실용 자격증 |
| `docs/climate.html` | 기후위기와 전원생활 |
| `docs/agri-stocks.html` | 농산물 주식 |
| `docs/garden.html`, `docs/barbecue.html`, `docs/tools.html` | `gallery.html?category=…`(텃밭·바베큐·농기구)로 이동하는 리다이렉트 |

## 디렉터리 구조

```
docs/
├── *.html                  # 페이지 (위 표 참고)
├── styles.css              # 공통 스타일
├── i18n.js                 # 한/영 전환 (window.FarmI18n)
├── app.js                  # 캘린더·사진첩·라이트박스 등 공통 동작
├── dashboard.js            # 대시보드 집계
├── admin.js                # 사진첩 관리자: GitHub API로 사진 업로드/교체/이름변경/삭제
├── assets/
│   └── site.js             # 접속 코드 게이트 (window.SiteAuth: initAuth / unlock / lock)
├── config/
│   └── access.json         # 접속 코드의 SHA-256 해시만 저장
└── photos/
    ├── manifest.json       # 사진 목록 (category, year, name, path)
    └── <분류>/<연도>/…      # 분류: 아지트, 텃밭, 바베큐, 농기구
```

## 접속 코드 게이트 (간단한 접근 제한)

이 사이트는 **초대받은 사용자를 위한 정보 공간**입니다. 방문자는 페이지 진입 시
접속 코드를 입력해야 하며, 동작 방식은 다음과 같습니다.

1. `docs/assets/site.js`의 `initAuth()`가 페이지 로드 시 실행됩니다. 공통 키
   `leemgs_pages_access_v1`(localStorage, 막힌 환경에서는 sessionStorage)에 저장된
   digest가 `docs/config/access.json`의 목록에 있으면 통과시키고, 없으면 전체 화면
   게이트를 띄웁니다.
2. 사용자가 코드를 입력하면 `unlock()`이 그 코드를 **브라우저에서 SHA-256으로
   해시**한 뒤 `access.json`의 `digests` 목록(단일 `digest` 필드도 허용)과 비교합니다.
3. 일치하면 일치한 digest를 공통 키에 기록하고 게이트를 닫습니다. leemgs.github.io의
   다른 프로젝트 사이트와 같은 origin이라 한 번 입력하면 브라우저를 다시 열거나 다른
   프로젝트로 옮겨도 다시 입력하지 않아도 됩니다. 평문 코드는 어디에도 저장하지 않습니다.
4. `SiteAuth.lock()`을 호출하면 저장된 허용 상태를 지우고 게이트를 다시 띄웁니다.

여러 개의 접속 코드를 둘 수 있습니다. 접속 코드는 초대받은 분께 따로 전달합니다.

> ⚠️ **보안 경고**: 이것은 정적 사이트의 **간단한 접근 제한**이며, 민감정보 보호
> 목적이 아닙니다. 접속 코드의 해시가 클라이언트(`access.json`)에 그대로 노출되고
> 모든 검증이 브라우저에서 이뤄지므로, **진짜 보안 경계로 사용하지 마세요.**

## 접속 코드 변경 방법

1. 새 코드를 정합니다.
2. SHA-256 해시를 계산합니다.

   ```bash
   node -e "const c=require('crypto');console.log(c.createHash('sha256').update('새코드').digest('hex'))"
   ```

3. `docs/config/access.json`의 `digests` 배열에 각 코드의 해시를 나열하고 `version`을 올립니다.

   ```json
   {
     "version": 2,
     "digests": [
       "<코드1의 해시값>",
       "<코드2의 해시값>"
     ]
   }
   ```

> 코드 입력 시 브라우저는 `TextEncoder`(UTF-8)로 인코딩해 해시하므로, 위 Node.js
> 명령도 UTF-8 기준으로 동일한 값을 만듭니다. 한글 코드도 사용할 수 있습니다.

## 사진첩 관리 (admin.js)

`gallery.html`의 관리자 영역은 브라우저에서 GitHub REST API를 직접 호출해
`leemgs/weekend-farm`의 `main` 브랜치 `docs/photos/` 아래에 사진을 커밋하고
`docs/photos/manifest.json`을 함께 갱신합니다.

- 사용자가 직접 입력한 GitHub 토큰은 sessionStorage(`weekend_farm_github_token`)에만 보관됩니다.
- 분류: 아지트, 텃밭, 바베큐, 농기구 / 허용 확장자: jpg, jpeg, png, gif, webp, avif
- 연도는 선택하거나 JPEG EXIF·파일명에서 자동 감지합니다.
- 사진 목록은 커밋 기준으로 조회하며, 다른 관리자가 동시에 브랜치를 변경하면 강제 덮어쓰기 대신 커밋이 거부됩니다. 목록을 새로고침한 뒤 다시 시도하세요.

## 로컬 미리보기

```bash
cd docs
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

> 접속 코드 게이트는 `crypto.subtle`을 사용하므로 **https 또는 localhost**
> (보안 컨텍스트)에서만 동작합니다.

## 점검

빌드 과정은 없습니다. 스크립트 문법, 사진 목록 및 관리자 동시 수정 회귀 테스트는 다음으로 확인할 수 있습니다.

```bash
for f in docs/*.js docs/assets/site.js; do node --check "$f"; done
python3 -c "import json; json.load(open('docs/photos/manifest.json'))"
node --test tests/admin-concurrency.test.js
```
