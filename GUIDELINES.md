# GUIDELINES.md — `education v3.0` 프리젠테이션 구현 파이프라인 규격서

이 문서는 `projects/yangseonghwa.github.io`에서 **`education` v3.0 프리젠테이션 프롬프트(`/슬라이드` · `/슬라이드-수정` · `/슬라이드-외부`)를 정확하고 화려하고 효과적인 16:9 웹 슬라이드 덱으로 구현**할 때 따르는 단일 기준 문서입니다.

> **단방향 격리 원칙**: `projects/education`은 읽기 전용으로만 참조하며 수정·삭제하지 않습니다.

---

## 1. `education` 프롬프트 입력 규격 & 파싱 규칙

사용자가 `education` 프로젝트(Gemini Notebook)에서 얻은 아래 3가지 형태의 프롬프트를 입력합니다.

| 입력 유형 | 특징 | 에이전트 처리 방식 |
| :--- | :--- | :--- |
| **`/슬라이드`** | 머리말 + `슬라이드 번호 \| 제목(15자 이내) \| 화면에 쓸 글자 \| 그림 지시` 목록 | 새 덱(`lessons/<slug>/index.html`) 생성 또는 기존 덱 전체 구성 |
| **`/슬라이드-외부`** | 외부 도구용 자가 완결 프롬프트(장수·순서·판서 문구·그림 지시 전부 포함) | `/슬라이드`와 동일하게 처리하되, 외부 소스 참조 없이 프롬프트 내 문구·구도 그대로 구현 |
| **`/슬라이드-수정`** | 슬라이드 번호별 변경 문구·구도 지시문 | 지정된 `<section class="slide">`만 정밀 수정하고 나머지 슬라이드·순서는 보존 |

### 머리말 필수 준수 항목
1. **순서·문구 충실도**: 프롬프트의 슬라이드 순서, 제목, 핵심 판서 문구를 임의로 바꾸거나 누락하지 않습니다.
2. **발표자 노트 금지**: 교사 발문 메모·대본·숨김 노트를 HTML이나 화면에 넣지 않습니다.
3. **정답·예시 답 노출 금지**: 질문 슬라이드·`④ 옮기기 대화` 슬라이드에 예시 답을 미리 적지 않습니다(교사가 명시적으로 힌트를 요청한 경우에만 `.hint-card[data-reveal-step]`으로 블러 처리).
4. **교육적 추정 명시**: `① 진짜 문제`의 사회·환경적 압력 / 과학자의 의도(강·중·약)가 교과서 직접 근거가 아닌 경우 `.evidence-strip`과 **`교육적 추정`** 배지를 반드시 표시합니다.
5. **실시간 입력·빈칸 판서**: 프롬프트에 빈칸 판서·실시간 입력 지시가 있는 슬라이드는 `.live-input-slot`(또는 `.board-blank-box`)에 `contenteditable="true"`와 `data-placeholder="..."`를 적용합니다. (`slides.js`가 편집 중 단축키 충돌을 자동 차단합니다.)
6. **근거·제안 표기**: `교과서 p.xx 참고` 및 `[제안]` 문구가 있으면 `.source-ref-pill` / `.source-ref-pill.is-proposal` 배지로 깔끔하게 구분 표기합니다.

### 장수 vs 분할 / 사진 출처 조율 규칙
- **넘치면 분할**: 프롬프트의 `정확히 ○장`을 우선하되, 1920×1080 무대에서 24px/32px/56px 최소 글자 크기를 지키다 넘치면 **글자를 줄이지 말고 슬라이드를 분할**합니다.
- **사진 출처 슬라이드**: 로컬 자유 이용 사진을 사용한 경우 덱 맨 뒤에 `사용한 사진 출처` 슬라이드(1장)를 추가합니다. 분할 또는 출처 추가로 장수가 달라지면 최종 `data/lessons.json`의 `slideCount`를 실제 `<section class="slide">` 수와 일치시키고 완료 안내에 명시합니다.

---

## 2. 프롬프트 → 웹 슬라이드 아키타입 매핑표

`assets/css/slides.css`에 준비된 전용 컴포넌트를 사용해 **그림 지시(구도·화살표·강조색)**를 시각적으로 생동감 있게 구현합니다.

| 구간 / 슬라이드 역할 | 권장 HTML 클래스 · 컴포넌트 | 전환(`data-transition`) | 시각 효과·활용 팁 |
| :--- | :--- | :--- | :--- |
| **표지** | `.arch-cover` (배경 사진 시 `.has-photo` + `.slide-bg-scrim`) | `morph` | `.cover-flow-mini`로 5구간 로드맵 노출, `.stagger-in` 적용 |
| **① 진짜 문제 (구간 표지)** | `.arch-divider` + `.stage-roadmap` | `zoom3d` | 개념명 대신 과학자 앞의 질문 한 줄을 `.divider-title`에 크게 배치 |
| **① 압력·의도 비교 (강·중·약)** | `.pressure-intent-grid` + `.pi-card.is-pressure` / `.pi-card.is-intent` + `.pi-bar-fill[data-level="high\|mid\|low"]` + `.evidence-strip` | `iris` | 진입 시 두 막대가 애니메이션으로 차오름. `교육적 추정` 안내 필수 |
| **② 개념 = 렌즈 (도식/원리)** | `.arch-diagram` + `.diagram-layout-wide` + 인라인 SVG(`.svg-draw`, `.svg-pulse`, `.svg-flow`, `.svg-float`) | `morph` | 그림 지시의 화살표·강조색을 CSS 변수로 구현. SVG `<text>` 28px+ |
| **② 개념 = 렌즈 (사진/사례)** | `.split-photo-layout` (`.is-photo-right` 교차 사용) + `.photo-frame` + `.info-card` | `fade` | 사진이 연속되면 좌·우 구도를 교차해 리듬감 유지 |
| **② 오개념 대조** | `.contrast-stage` + `.contrast-card.is-myth` / `.is-science` | `zoom3d` | 직관적 오개념 vs 과학적 원리 VS 대비 |
| **② 한 줄 원리** | `.principle-hero` + `.principle-quote` + `.principle-pillars` | `fade` | 교과 용어 없는 한 문장을 72px 중앙 집중 배치 |
| **③ 렌즈 바꾸기 (3분야 비교)** | `.lens-trio-grid` + `.lens-trio-card.is-emerald\|is-amber\|is-cobalt` | `zoom3d` | 분야별 `새로 보이는 것` / `오늘 개념만으로 안 풀리는 것` 짝지어 배치. 내용이 길면 분야별 1장씩 분할 + `.data-table` 요약 1장 |
| **④ 옮기기 대화** | `.topic-grid` (2토픽 시 `.is-two`) + `.topic-card` + `.roles-strip` + `.timer-widget[data-timer="180"]` | `mask` | 정답·예시 답 노출 금지. `같은 점은? / 다른 점은?` 태그와 원형 타이머 배치 |
| **⑤ 연결 기록 / 렌즈 카드** | `.lens-card-frame` 또는 `.bridge-panel` + `.blank-slot` + `.live-input-slot[contenteditable="true"]` | `morph` | E1 문장틀과 교사가 실시간 판서할 빈칸 상자 제공 |
| **사진 출처 (마지막)** | `.credits-list` + `.credit-row` | `fade` | 사진 사용 시 필수. 제목·작성자·라이선스·원본 URL·변경 여부 표기 |

### 과목 스킨 자동 매핑 (`<body data-subject="...">` & `data/lessons.json`)
- **화학** → `chemistry` (`--accent: #2dd4bf`, `--accent-2: #60a5fa`)
- **물리** → `physics` (`--accent: #60a5fa`, `--accent-2: #a78bfa`)
- **생명과학** → `biology` (`--accent: #34d399`, `--accent-2: #2dd4bf`)
- **지구과학** → `earth` (`--accent: #fbbf24`, `--accent-2: #38bdf8`)
- **공통·통합과학·기타** → `general` (`--accent: #38bdf8`, `--accent-2: #2dd4bf`)

---

## 3. 글자 크기 및 모션·호환성 규칙 (1920×1080 고정 무대)
- **최소 글자 크기**:
  - 제목(`h1`, `h2`, `.slide-title`): **56px 이상**
  - 본문·카드·목록·힌트: **32px 이상**
  - 캡션·배지·출처·페이지 번호·버튼·HUD: **24px 이상 (어떤 글자도 24px 미만 금지)**
  - SVG 내부 `<text>`: 화면 실제 표시 크기 **28px 이상**
- **DPI 안전 스케일링**: `assets/js/slides.js`가 Windows 100%·125% 배율에서도 `ResizeObserver`·`visualViewport`·`resize`로 자동 축소·중앙 정렬합니다.
- **저사양·접근성 배려**: `.stagger-in`, SVG 애니메이션, 막대 전환은 `prefers-reduced-motion` 및 `?lite=1`에서 자동으로 꺼집니다.
- **고정 바 없음**: 최하단 `4px` 진행바만 기본 노출, 마우스 이동 또는 `H` 키로 플로팅 HUD 표시. URL 해시(`#3` 등)로 특정 슬라이드로 바로 이동할 수 있습니다.
- **A4 가로 PDF 인쇄**: `P` 키 또는 `?print=1`에서 힌트가 모두 펼쳐지고 막대 그래프가 최종 길이로 출력됩니다.

---

## 4. 사진 라이선스 및 저장 규칙
- **허용 라이선스**: Wikimedia Commons 등에서 파일별 `extmetadata`(`LicenseShortName`, `Artist`, `LicenseUrl`)를 직접 확인한 **Public domain / CC0** 우선. 적절한 자료가 없을 때만 **CC BY / CC BY-SA** 사용.
- **금지**: 출처/라이선스 불명, NC·ND, 검색엔진 결과 이미지, 식별 가능한 일반인·학생 사진, 잔혹한 전쟁/부상 장면.
- **로컬 저장**: 핫링크 금지. `assets/img/<slug>/`에 내려받아 저장(파일당 400KB 안팎 이하 권장).
- **표기 의무**:
  - 모든 `<img>`에 한국어 `alt`
  - 사진이 들어간 슬라이드에 짧은 출처 표기(작성자·라이선스, 24px 이상)
  - 덱 마지막에 `사진 출처` 슬라이드(제목·작성자·라이선스·원본 URL·변경 여부)
  - `assets/img/CREDITS.md`에 동일 내역 기록

---

## 5. SVG 도식 주의사항
- 수평·수직 직선 `<path>`에 `url(#linearGradient)`를 `stroke`로 주면 `objectBoundingBox` 높이/너비가 0이 되어 선이 보이지 않을 수 있습니다. 단색 CSS 변수(`stroke="var(--accent-2)"` 등)를 사용합니다.
- 도식 요소에는 `.svg-draw`(선 그리기), `.svg-pulse`(맥동), `.svg-flow`(점선 흐름), `.svg-float`(부유) 클래스를 조합해 살아있는 설명 도식으로 만듭니다.

---

## 6. 새 수업 덱 생성 & 검증 파이프라인

```bash
# 1) 마스터 템플릿 기반 스캐폴딩 + data/lessons.json 자동 등록
python3 scripts/pages_tool.py add-lesson \
  --slug <영문-케밥-슬러그> \
  --grade <중1|중2|중3|고1|고2|고3|공통> \
  --subject <물리|화학|생명과학|지구과학|과학> \
  --title "수업 제목" \
  --summary "핵심 질문 한 줄" \
  --theme <cobalt|teal|amber|slate>

# 2) lessons/<slug>/index.html 구현 및 data/lessons.json의 slideCount·coverImage·tags 갱신

# 3) 필수 정적 검증 (오류 0건 확인)
node --check projects/yangseonghwa.github.io/assets/js/portal.js
node --check projects/yangseonghwa.github.io/assets/js/slides.js
python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null
python3 scripts/pages_tool.py check
python3 scripts/pages_tool.py validate
```
