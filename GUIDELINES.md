# GUIDELINES.md — 과학 수업 발표자료 추가 단일 기준 문서

이 문서는 `projects/yangseonghwa.github.io`에 새 16:9 수업 발표자료를 추가할 때 따르는 **단일 기준 문서**입니다.  
모든 클래스명·속성·명령은 실제 코드(`assets/css/slides.css`, `assets/js/slides.js`, `assets/js/portal.js`, `templates/slide-deck-template.html`, `lessons/example-guide/index.html`, `data/lessons.json`, `scripts/pages_tool.py`)에 존재하는 것만 기재했습니다.

> **참조 구현**: `lessons/example-guide/index.html` (8장, 7종 전환 효과 및 주요 레이아웃 전체 예시)

---

## 1. 수업 추가 순서

### 방법 A: CLI 스캐폴딩(권장)
저장소 루트에서 실행하면 `lessons/<slug>/index.html` 생성과 `data/lessons.json` 등록을 한 번에 처리합니다. (`slug`는 영문 소문자·숫자·하이픈만 허용, 최대 63자)

```bash
# 1) 미리보기(선택)
python3 scripts/pages_tool.py add-lesson \
  --slug light-refraction \
  --grade 중1 \
  --subject 과학 \
  --theme teal \
  --title "빛의 굴절" \
  --summary "빛이 서로 다른 물질의 경계면에서 꺾이는 원리와 생활 속 예시" \
  --dry-run

# 2) 실제 생성 + data/lessons.json 등록
python3 scripts/pages_tool.py add-lesson \
  --slug light-refraction \
  --grade 중1 \
  --subject 과학 \
  --theme teal \
  --title "빛의 굴절" \
  --summary "빛이 서로 다른 물질의 경계면에서 꺾이는 원리와 생활 속 예시"
```

생성된 파일은 2장짜리 기본 덱이므로, 아래 2~4절을 참고해 슬라이드 내용을 채우고 `data/lessons.json`의 `slideCount`, `tags`, 선택 필드(`objectives`, `slides`, `teacherTip`)를 실제 덱에 맞게 갱신합니다.

### 방법 B: 템플릿 복사
```bash
# 1) 복사
mkdir -p projects/yangseonghwa.github.io/lessons/<slug>
cp projects/yangseonghwa.github.io/templates/slide-deck-template.html \
   projects/yangseonghwa.github.io/lessons/<slug>/index.html
```
2. 복사한 파일에서 상대 경로 3곳을 수정합니다.
   - `../assets/css/slides.css` → `../../assets/css/slides.css`
   - `../assets/js/slides.js` → `../../assets/js/slides.js`
   - `../index.html` → `../../index.html`
3. 슬라이드를 작성하고 `projects/yangseonghwa.github.io/data/lessons.json` 배열에 항목을 추가합니다(3절 스키마 참고).

### 공통: 검사 → 커밋 → 푸시
```bash
# 3) 검사 (저장소 루트에서 실행)
python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null
python3 scripts/pages_tool.py check
python3 scripts/run_tests.py yangseonghwa.github.io

# 4) 커밋·푸시 (강제 푸시·훅 우회 금지)
git -C projects/yangseonghwa.github.io status -sb
git -C projects/yangseonghwa.github.io add lessons/<slug>/index.html data/lessons.json
git -C projects/yangseonghwa.github.io commit -m "feat(yangseonghwa.github.io): add <slug> lesson [agent:<에이전트명>]"
git -C projects/yangseonghwa.github.io push origin main
```

---

## 2. 전환 효과 7종 및 요소 순차 등장

### 지정 방법
각 `<section class="slide">`에 `data-transition` 속성을 지정합니다. 상단 `#transitionSelect`의 기본값은 `auto`(슬라이드별 `data-transition` 사용, 미지정 시 `morph`)이며, 선택한 모드는 `localStorage` 키 `science-deck-transition`에 저장됩니다.

```html
<section class="slide" data-title="슬라이드 제목" data-transition="iris">
  ...
</section>
```

| 값 | 표시 이름 (`FX_LABELS`) | 동작 (CSS 클래스 접두사) | 어울리는 내용 |
|---|---|---|---|
| `morph` | 모프 | 확대·축소 + 흐림 교차 (`t-morph-in/out-fwd/bwd`, `620ms`) | 표지, 마무리, 맥락이 이어지는 개념 설명 |
| `cube3d` | 3D 큐브 | 원근 입체 회전 (`t-cube3d-in/out-fwd/bwd`, `680ms`) | 단원·섹션 전환, 조작법·개요 안내 |
| `flip3d` | 3D 플립 | 세로축 카드 뒤집기 (`t-flip3d-in/out-fwd/bwd`, `680ms`) | 3단계 절차 카드, 문제/정답 전환 |
| `mask` | 마스크 리빌 | 대각선 `clip-path` 와이프 (`t-mask-in/out-fwd/bwd`, `680ms`) | 쇼케이스, 새 주제 도입, 전환 강조 |
| `iris` | 렌즈 아이리스 | 중앙 원형 `clip-path` 확장 (`t-iris-in/out-fwd/bwd`, `700ms`) | 관찰·비교, 핵심 현상 집중 |
| `particle` | 파티클 버스트 | 흐림·밝기 + `#fxCanvas` 입자 확산 (`t-particle-in/out-fwd/bwd`, `680ms`) | 실험 결과 공개, 하이라이트 표 |
| `slide` | 공간 슬라이드 | 가로 밀기 + 깊이 축소 (`t-slide-in/out-fwd/bwd`, `560ms`) | 탐구 질문, 연속된 단계별 흐름 |

- 보조 값: `none` (`즉시 전환`) — 애니메이션 없이 즉시 전환합니다.
- 슬라이드 내부 버튼에 `data-demo-fx="<값>"`을 달면 클릭 시 해당 전환 모드를 저장하고 다음 슬라이드로 즉시 미리보기 전환합니다(`lessons/example-guide/index.html` 3번 슬라이드 참고).
- 상단 `#transitionBadge`에 현재 적용된 전환 이름이 표시됩니다.

### 요소 순차 등장 (Staggered Reveal)
`assets/js/slides.js`의 `prepareRevealItems()`가 슬라이드 입장 시 자동으로 `.reveal-item`과 `--stagger` CSS 변수를 부여합니다. 각 요소는 `calc(var(--stagger, 0) * 75ms + 110ms)` 지연 후 등장합니다.

1. **자동 적용 (기본)**: 슬라이드 안에 `[data-reveal]`이 하나도 없으면 아래 요소에 순서대로 자동 적용됩니다(최대 `--stagger: 8`).
   - `.slide-body h1`
   - `.slide-body h2`
   - `.slide-body .cover-badge-row`
   - `.slide-body .slide-lead`
   - `.slide-body .panel-box`
   - `.slide-body .fx-card`
   - `.slide-body .slide-table tbody tr`
2. **명시 지정**: 순서를 직접 제어하려면 슬라이드 안에서 원하는 요소에만 `data-reveal` 속성을 붙입니다. 한 슬라이드에 `[data-reveal]`이 하나라도 있으면 자동 대상 대신 `[data-reveal]` 요소만 순차 등장합니다.

```html
<div class="cols-2">
  <div class="panel-box accent-left" data-reveal>...</div>
  <div class="panel-box teal-left" data-reveal>...</div>
</div>
```

---

## 3. 슬라이드 레이아웃 마크업 예시 및 `data/lessons.json` 스키마

모든 슬라이드는 `.deck-shell` → `main.deck-stage` → `.slides-viewport` 내부의 `<section class="slide">`로 구성합니다. 첫 슬라이드에만 `is-active` 클래스를 붙입니다.

### 3-1. 표지 (`.slide-cover`)
```html
<section class="slide slide-cover is-active" data-title="표지" data-transition="morph">
  <svg class="cover-orb" viewBox="0 0 360 360" fill="none" aria-hidden="true">...</svg>
  <div class="slide-header" style="border-color: rgba(255,255,255,0.18);">
    <span class="slide-kicker">UNIT · 단원명</span>
    <span class="slide-num-tag" style="color:#cbd5e1;">01 / 04</span>
  </div>
  <div class="slide-body">
    <div class="cover-badge-row">
      <span class="cover-tag cover-tag-example">예시 자료</span><!-- 예시일 때만 -->
      <span class="cover-tag">중1 · 과학</span>
    </div>
    <h1>수업 제목</h1>
    <p class="slide-lead">핵심 학습 목표나 수업 한 줄 소개</p>
  </div>
  <div class="slide-footer">
    <span>과학 수업 발표자료실</span>
    <span>← / → · Space · O(개요) · F(전체화면) · N(메모) · T(테마)</span>
  </div>
  <aside class="slide-notes">표지 교사용 메모</aside>
</section>
```

### 3-2. 2단 개념 비교 (`.cols-2`)
강조 테두리 변형: `.accent-left`(코발트), `.teal-left`(틸), `.warn-left`(앰버).
```html
<section class="slide" data-title="2단 개념 비교" data-transition="iris">
  <div class="slide-header">
    <span class="slide-kicker">01 · CONCEPT</span>
    <span class="slide-num-tag">02 / 04</span>
  </div>
  <div class="slide-body">
    <h2>두 개념을 나란히 비교</h2>
    <div class="cols-2">
      <div class="panel-box accent-left">
        <h3>항목 A</h3>
        <ul class="slide-list">
          <li>핵심 설명 <span class="kbd-chip">→</span></li>
        </ul>
      </div>
      <div class="panel-box teal-left">
        <h3>항목 B</h3>
        <ul class="slide-list">
          <li>비교 설명</li>
        </ul>
      </div>
    </div>
  </div>
  <div class="slide-footer">
    <span>단원명</span>
    <span>핵심 개념 정리</span>
  </div>
  <aside class="slide-notes">교사용 메모</aside>
</section>
```

### 3-3. 3단 절차 카드 (`.cols-3`)
```html
<div class="cols-3">
  <div class="panel-box accent-left"><h3>1단계</h3><p style="margin:0;">문제 인식</p></div>
  <div class="panel-box teal-left"><h3>2단계</h3><p style="margin:0;">실험 설계</p></div>
  <div class="panel-box warn-left"><h3>3단계</h3><p style="margin:0;">결론 도출</p></div>
</div>
```

### 3-4. 실험 관찰 표 (`.slide-table`)
3~4열, 4~5행 이내로 간결하게 작성합니다.
```html
<table class="slide-table">
  <thead>
    <tr><th>구분</th><th>특징</th><th>예시</th></tr>
  </thead>
  <tbody>
    <tr><td>볼록 렌즈</td><td>빛을 모음</td><td>돋보기, 현미경</td></tr>
    <tr><td>오목 렌즈</td><td>빛을 퍼지게 함</td><td>근시 교정용 안경</td></tr>
  </tbody>
</table>
```

### 3-5. 탐구 질문 / 정리 단일 박스
```html
<h2>함께 생각해 볼 탐구 질문</h2>
<div class="panel-box warn-left">
  <h3>생각해 보기</h3>
  <p style="margin:0;">학생들과 토의할 핵심 발문을 작성하세요.</p>
</div>
<p class="slide-lead">모둠 토의 안내 문구</p>
```

### 3-6. 전환 미리보기 버튼 그리드 (`.fx-grid`)
```html
<div class="fx-grid">
  <button type="button" class="fx-card" data-demo-fx="morph">
    <strong>모프 (morph)</strong>
    <span>깊이감 있는 확대·흐림 교차</span>
  </button>
</div>
```

### 3-7. `data/lessons.json` 필드 설명
최상위 구조는 배열(`[]`)입니다. 포털(`assets/js/portal.js`)과 검증 도구(`scripts/pages_tool.py`)가 아래 필드를 사용합니다.

| 필드 | 필수 | 타입 | 규칙·설명 |
|---|---|---|---|
| `id` | 예 | string | 고유 식별자(중복 금지, `add-lesson`은 `slug`와 동일하게 기록) |
| `title` | 예 | string | 발표자료 제목 (빈 값 불가) |
| `grade` | 예 | string | `"중1"`, `"중2"`, `"중3"`, `"공통"` 중 하나 |
| `subject` | 예 | string | 과목명 (예: `"과학"`) |
| `slideCount` | 예 | integer | 1 이상의 정수 (실제 `<section class="slide">` 개수와 일치) |
| `updated` | 예 | string | 최종 수정일 (`YYYY-MM-DD`) |
| `url` | 예 | string | 사이트 루트 기준 상대 경로 (예: `"lessons/<slug>/index.html"`) |
| `summary` | 예 | string | 포털 카드 요약 문구 |
| `coverTheme` | 아니오 | string | `"cobalt"`, `"teal"`, `"amber"`, `"slate"` 중 하나 (미지정·비허용 값 시 포털 기본 `"cobalt"`) |
| `isExample` | 아니오 | boolean | `true`면 카드에 `예시` 배지(`.cover-pill-example`) 표시 |
| `tags` | 아니오 | string[] | 검색 및 카드 해시태그 칩 목록 |
| `objectives` | 아니오 | string[] | 개요 모달의 "학습 목표" 목록 |
| `slides` | 아니오 | string[] | 개요 모달의 "슬라이드 구성" 번호 목록 |
| `teacherTip` | 아니오 | string | 개요 모달 하단 "수업 운영 메모" |

---

## 4. 품질 기준 및 금지 사항

### 품질 기준
- **글자 크기 (`slides.css`)**:
  - 표지 `h1`: `clamp(1.75rem, 4.3vw, 3.6rem)`
  - `min-width: 768px` 이상: `h2` `clamp(2.25rem, 3.1vw, 2.75rem)` (`1280×720` 기준 `≥ 36px`), `p`/`li`/`td`/`th` `clamp(1.25rem, 1.62vw, 1.42rem)` (`1280×720` 기준 `≥ 20px`)
- **오버플로 방지**: `.slide`는 `overflow: hidden`이므로 16:9 무대 안에서 글·표가 잘리지 않도록 문장을 간결하게 작성합니다. 표는 3~4열, 4~5행 이내를 권장합니다.
- **반응형**: **360px ~ 1920px** 범위에서 가로 스크롤이 없어야 합니다. `max-width: 760px`에서는 `.cols-2`, `.cols-3`, `.fx-grid`가 1열로 바뀌고 `.ctrl-label`, `.transition-badge`, `.example-pill`, `.deck-title-bar`가 숨겨집니다.
- **다크·라이트 테마**: `<html data-theme="light|dark">`와 `localStorage` 키 `science-deck-theme`으로 유지합니다(단축키 `T`, 버튼 `#deckThemeBtn`). 하드코딩된 색 대신 CSS 변수(`--slide-bg`, `--slide-surface`, `--ink`, `--ink-2`, `--ink-3`, `--accent`, `--accent-2`, `--accent-3`, `--line`, `--line-strong`)를 사용합니다.
- **`prefers-reduced-motion: reduce`**: CSS에서 모든 애니메이션·전환이 `0.01ms`로 줄고 `.cover-orb`가 정지합니다. `slides.js`는 전환을 `"none"`으로 강제하고 파티클을 실행하지 않으며, `portal.js`는 히어로 Canvas 루프와 View Transitions를 생략합니다.
- **인쇄·PDF**: `@page`는 `A4 landscape`, `margin: 8mm`입니다. `@media print`에서 `.progress-track`, `.deck-topbar`, `.deck-controls`, `.notes-drawer`, `.overview-overlay`, `.fx-canvas`가 숨겨지고 모든 `.slide`가 정지 상태(`height: 185mm`)로 1장씩 출력되며 `.slide-notes`가 표시됩니다. `?print=1` 쿼리로 열면 로드 직후 `window.print()`가 자동 호출됩니다.
- **연타 안전**: `slides.js`는 `transitionToken`, `cleanupTimer`, `snapAllToCurrent()`로 이전 전환 클래스·타이머·파티클을 즉시 정리하므로 키/버튼 연타 시에도 화면이 겹치지 않습니다.
- **저사양 성능**: `#fxCanvas` 파티클은 `particle` 전환 순간(최대 `740ms`, DPR 최대 `1.5`, 폭 640px 미만 `34`개 / 이상 `58`개)에만 동작하고 종료 시 정지합니다. 포털 `#heroCanvas`는 `IntersectionObserver`와 `visibilitychange`로 화면 밖·비활성 탭에서 자동 정지합니다.
- **조작·접근성**: 단축키(`ArrowRight`/`PageDown`/` `, `ArrowLeft`/`PageUp`/`Backspace`, `Home`/`End`, `O`/`G` 개요, `N` 메모, `F` 전체화면, `T` 테마, `Escape` 닫기), 터치 좌우 스와이프, `:focus-visible` 포커스 링, `role="dialog"` 개요 모달(`#overviewOverlay`)을 유지합니다.

### 금지 사항
- 공개 저장소이므로 **개인정보·학생 정보·비밀번호·API 키**를 절대 포함하지 않습니다.
- **Pretendard 웹폰트**(`https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css`) 외의 외부 CDN, 외부 이미지, 외부 아이콘 폰트, 트래커, 프레임워크를 추가하지 않습니다.
- 단일 파일 용량 **5MiB**(`MAX_ASSET_BYTES`)를 초과하는 에셋을 넣지 않습니다.
- `git push --force`, `--no-verify` 등 강제 푸시·훅 우회를 하지 않습니다.
- 새 수업 추가 시 `assets/`, `index.html`, `scripts/`를 임의로 수정하지 않습니다.

---

## 5. 완료 전 체크리스트

- [ ] `lessons/<slug>/index.html`이 `templates/slide-deck-template.html` 또는 `pages_tool.py add-lesson` 기반으로 생성되었고, 상대 경로(`../../assets/css/slides.css`, `../../assets/js/slides.js`, `../../index.html`)가 올바르다.
- [ ] 첫 `<section class="slide">`에만 `is-active`가 있고, 모든 슬라이드에 `data-title`과 허용된 `data-transition`(`morph`, `cube3d`, `flip3d`, `mask`, `iris`, `particle`, `slide`, `none`)이 지정되어 있다.
- [ ] `<meta charset="UTF-8">`, `<meta name="viewport" ...>`, 비어 있지 않은 `<title>`이 있다.
- [ ] `data/lessons.json`에 필수 8개 키(`id`, `title`, `grade`, `subject`, `slideCount`, `updated`, `url`, `summary`)가 올바르게 등록되었고 `slideCount`가 실제 슬라이드 수와 일치한다.
- [ ] 1280×720에서 오버플로가 없고, 360px~1920px에서 가로 스크롤 없이 동작하며, 다크·라이트 테마 모두 대비가 충분하다.
- [ ] Pretendard 외 외부 의존성, 개인정보·학생 정보, 5MiB 초과 파일이 없다.
- [ ] `python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null` 통과.
- [ ] `python3 scripts/pages_tool.py check` 통과.
- [ ] `python3 scripts/run_tests.py yangseonghwa.github.io` 통과.
- [ ] 해당 작업 파일만 스테이징해 `<type>(yangseonghwa.github.io): 요약 [agent:<에이전트명>]` 형식으로 커밋하고 `origin main`에 푸시했다.
