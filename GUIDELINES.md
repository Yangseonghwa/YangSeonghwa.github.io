# GUIDELINES.md — 과학 수업 발표자료실 v3.0 제작 규격서

이 문서는 **`gemini-helium` 에이전트와 교사**가 `projects/education`의 `/시나리오`·`/슬라이드` 원문을 받아 **`yangseonghwa.github.io` v3.0 풀스크린 엔진(1920×1080 고정 스테이지)** 으로 짤림 없고 화려한 수업 발표자료를 제작하기 위한 단일 기준 문서입니다.

> **단방향 격리 원칙**: `projects/education`은 읽기 전용으로만 참조하며 어떤 파일도 수정·생성·삭제하지 않습니다.

---

## 1. 엔진 핵심 규격 (v3.0 Clean Rewrite)

- **논리 좌표계**: 모든 `<section class="slide">`는 정확히 `width: 1920px; height: 1080px;`이며 내부 안전 여백은 `padding: 82px 101px`입니다(**안전 영역 `1718 × 916px`**).
- **자동 스케일링**: `assets/js/slides.js`가 뷰포트 크기에 맞춰 `Math.min(vw / 1920, vh / 1080)` 배율을 실시간 계산해 중앙 정렬(`transform: scale`)합니다.
- **고정 바 없음**: 상·하단 고정 헤더/푸터를 두지 않습니다. 기본 상태에서는 최하단 `3px` 글로우 진행바만 노출되며, 마우스 이동 또는 `H` 키 입력 시 플로팅 글래스 HUD가 나타났다가 2.2초 뒤 자동 숨김됩니다.
- **기본 테마 & 과목 스킨**:
  - 기본 테마: `<html lang="ko" data-theme="dark">` (시네마틱 다크, `T` 키로 라이트 전환)
  - 과목 스킨: `<body data-subject="physics|chemistry|biology|earth|general" data-home="../../index.html">`
- **전환 효과 7종 + `none`**:
  `morph` · `cube3d` · `flip3d` · `iris` · `mask` · `particle` · `zoom3d` (구버전 `slide`는 자동으로 `zoom3d`로 매핑)
- **진단 · 인쇄 URL 파라미터**:
  - `?debug=1`: 전 슬라이드 및 주요 카드의 `scrollHeight/Width` 오버플로와 `1920×1080` 경계 이탈을 자동 검사해 배지 및 콘솔 리포트 출력
  - `?print=1`: 숨김 단계(`[data-reveal-step]`)를 모두 펼치고 A4 가로(`297mm × 210mm`) 1:1 인쇄 레이아웃으로 표시
  - `?lite=1`: 저사양 교실 PC 안전 모드(Canvas·파티클·애니메이션 비활성화)
  - `?t=cube3d`: URL로 전환 효과 강제 지정

---

## 2. `education` v3.0 → 슬라이드 입력 매핑표

수업의 목표는 제너럴리스트(개념을 다른 분야로 옮기고 관점을 엮어 문제를 정하는 사람)를 기르는 것입니다.

| v3.0 5구간 | 권장 아키타입 클래스 | 권장 전환 | 글자수 / 줄 수 상한 |
| :-- | :-- | :-- | :-- |
| 표지 | `.arch-cover` | `morph` | 제목 18자 이내, 리드 2줄 이내 |
| ① 진짜 문제 (구간 표지) | `.arch-divider` | `zoom3d` | 문제 질문 2줄 이내, 설명 2줄 이내 |
| ① 환경적 압력 vs 과학자의 의도 | `.arch-intent` | `iris` | 카드당 설명 3줄(65자) 이내, 강/중/약 + 추정 배지 필수 |
| ② 개념 렌즈 (원리·도식) | `.arch-diagram` | `morph` / `particle` | SVG 좌측 62% + 콜아웃 3개(각 2줄 이내), 끝에 한 줄 원리 |
| ② 개념 렌즈 (오개념 대조) | `.arch-contrast` | `flip3d` | 인용구 2줄 이내, 본문 3줄 이내 |
| ② 개념 렌즈 (관찰 표) | 기본 `.slide` + `.data-table` | `cube3d` | 최대 4열 × 4행 |
| ③ 렌즈 바꾸기 | `.arch-spectrum` | `zoom3d` | 분야 3가지 나란히, 카드당 `새로 보이는 것`·`안 풀리는 것` |
| ④ 옮기기 대화 | `.arch-dialogue` | `mask` | 발문 2줄 이내, 같은 점·다른 점, 힌트 `[data-reveal-step]` 2~3개, 정답 미리 노출 금지 |
| ⑤ 렌즈 카드 & E1 연결 기록 | `.arch-bridge` | `iris` | 요약 3줄 + E1 문장틀 1~2줄 |

---

## 3. 7대 아키타입 HTML 스니펫

### ① 구간 표지 (`.arch-divider`)
```html
<section class="slide arch-divider" data-transition="zoom3d">
  <div class="divider-ghost-num" aria-hidden="true">01</div>
  <div class="slide-meta-row">
    <span class="badge-pill is-amber">STAGE 01 · 진짜 문제</span>
    <span class="slide-num-pill">02 / 10</span>
  </div>
  <div class="divider-center">
    <h2 class="divider-title">과학자는 어떤<br><span class="grad-text">문제 앞에 있었을까?</span></h2>
    <p class="divider-desc">환경적 압력과 과학자의 호기심을 각각 살펴봅니다.</p>
  </div>
  <div class="stage-roadmap">
    <div class="roadmap-step is-current"><span class="rm-idx">01</span><span>진짜 문제</span></div>
    <div class="roadmap-step"><span class="rm-idx">02</span><span>개념 렌즈</span></div>
    <div class="roadmap-step"><span class="rm-idx">03</span><span>렌즈 바꾸기</span></div>
    <div class="roadmap-step"><span class="rm-idx">04</span><span>옮기기</span></div>
    <div class="roadmap-step"><span class="rm-idx">05</span><span>연결 기록</span></div>
  </div>
</section>
```

### ② 과학자의 의도 카드 (`.arch-intent`)
```html
<section class="slide arch-intent" data-transition="iris">
  <div class="slide-head">
    <div class="slide-meta-row">
      <span class="slide-kicker">01 · 압력과 의도</span>
      <span class="slide-num-pill">03 / 10</span>
    </div>
    <h2 class="slide-title">환경적 압력 vs 과학자의 의도</h2>
  </div>
  <div class="slide-body">
    <div class="intent-stage">
      <div class="intent-card is-pressure">
        <div><span class="badge-pill is-amber">환경적 압력</span><h3 class="intent-card-title" style="margin-top:16px;">시대적 요구</h3></div>
        <p class="intent-card-desc">설명 2~3줄</p>
        <div class="intent-meter-row">
          <span class="intent-meter-label">압력 강도</span>
          <div class="intent-meter-track"><div class="intent-meter-fill" data-level="high"></div></div>
          <span class="intent-meter-value">강</span>
        </div>
      </div>
      <div class="intent-arrow-core"><div class="intent-arrow-badge">→</div></div>
      <div class="intent-card is-curiosity">
        <div><span class="badge-pill">과학자의 의도</span><h3 class="intent-card-title" style="margin-top:16px;">순수한 호기심</h3></div>
        <p class="intent-card-desc">설명 2~3줄</p>
        <div class="intent-meter-row">
          <span class="intent-meter-label">의도 강도</span>
          <div class="intent-meter-track"><div class="intent-meter-fill" data-level="mid"></div></div>
          <span class="intent-meter-value">중</span>
        </div>
      </div>
    </div>
    <div class="evidence-strip">
      <span class="badge-pill is-teal">교육적 추정 안내</span>
      <span>역사적 사실과 교육적 추정을 한 줄로 구분해 안내합니다.</span>
    </div>
  </div>
</section>
```
> `data-level` 값은 `high`(강, 92%) · `mid`(중, 58%) · `low`(약, 26%) 중 하나를 사용합니다.

### ③ 애니메이션 SVG 과학 도식 (`.arch-diagram`)
- `<svg viewBox="0 0 800 480" fill="none">` 고정 비율을 권장합니다.
- 그려지는 경로에 `.svg-draw` 클래스를 붙이면 슬라이드 진입 시 `stroke-dashoffset` 애니메이션이 자동 재생됩니다.
- 강조 원/노드에는 `.svg-pulse` 클래스를 사용할 수 있습니다.
- 글로우 필터(`<feGaussianBlur>`)와 CSS 변수 색상을 활용해 다크/라이트 양쪽에서 선명하게 보이도록 합니다.

### ④ 오개념 vs 과학 개념 대조 (`.arch-contrast`)
- `.contrast-stage` 안에 `.contrast-card.is-myth`, `.contrast-vs-core > .contrast-vs-badge`, `.contrast-card.is-science`를 배치합니다.

### ⑤ 세 가지 렌즈 비교 (`.arch-spectrum`)
- `.spectrum-grid` 안에 `.spectrum-card.is-tier-1`, `.is-tier-2`, `.is-tier-3`에 서로 다른 분야(예: 환경·경제·역사·윤리)를 하나씩 배치합니다. 순서나 우열은 없습니다.

### ⑥ 대화 토픽 무대 + 원형 타이머 + 단계 공개 (`.arch-dialogue`)
- 타이머: `<div class="timer-widget" data-timer="180"></div>` (초 단위)
- 단계 공개 힌트: `<div class="hint-card" data-reveal-step="1">...</div>` (`R` 키 또는 클릭으로 순차 공개, `?print=1` 인쇄 시 자동 펼침)

### ⑦ 렌즈 카드 & E1 연결 기록 브릿지 (`.arch-bridge`)
- 좌측 `.summary-stack`에 `.summary-row` 3개, 우측 `.bridge-panel`에 `E1 연결 기록란` 문장틀(`.bridge-prompt-box`)을 배치합니다.

---

## 4. 금지 사항 (validate 자동 검사 대상)

- 구버전 고정 상·하단 바 마크업(`.deck-header`, `.deck-footer`, `.deck-topbar`, `.deck-toolbar`) 사용 금지
- 슬라이드 HTML 안에 `assets/css/slides.css` / `assets/js/slides.js` 외 외부 프레임워크 CDN 추가 금지 (Pretendard CDN 단일 의존 유지)
- `data/lessons.json`의 `slideCount`와 실제 `<section class="slide">` 개수 불일치 금지

---

## 5. `gemini-helium` 복붙용 차시 생성 프롬프트

```text
아래 education v3.0 /시나리오(또는 /슬라이드) 내용을 바탕으로
projects/yangseonghwa.github.io/GUIDELINES.md v3.0 규격에 맞춰
새 수업 발표자료 lessons/<slug>/index.html 을 만들고 data/lessons.json 에 등록해줘.

필수 조건:
1. templates/slide-deck-template.html 구조를 기반으로 1920×1080 고정 스테이지 안에서 짤림 0%로 작성.
2. body[data-subject] 를 과목에 맞게 지정(physics|chemistry|biology|earth|general).
3. v3.0 5구간과 7대 아키타입(.arch-divider, .arch-intent, .arch-diagram, .arch-contrast, .arch-spectrum, .arch-dialogue, .arch-bridge)을 적절히 배분.
4. 대화 토픽에는 정답 미리 노출 금지, data-timer="180" 및 data-reveal-step 적용.
5. 완료 후 python3 scripts/pages_tool.py validate 를 통과시키고 ?debug=1 오버플로 0건을 확인.
```
