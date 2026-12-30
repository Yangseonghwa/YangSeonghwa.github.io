# GUIDELINES.md — 과학 수업 발표자료실 제작 규격서 (education v3.0)

이 문서는 `projects/yangseonghwa.github.io`에 새 수업 발표자료를 추가·수정할 때 따르는 단일 기준 문서입니다.

> **단방향 격리 원칙**: `projects/education`은 읽기 전용으로만 참조하며 수정·삭제하지 않습니다.

## 1. 엔진 규격 (1920×1080 고정 무대)
- **논리 좌표계**: 모든 `<section class="slide">`는 `1920×1080px` 고정 크기이며 내부 안전 여백은 `padding: 76px 96px`입니다.
- **DPI 안전 자동 축소**: `assets/js/slides.js`가 `ResizeObserver`·`visualViewport`·`resize` 이벤트마다 `Math.min(vw / 1920, vh / 1080)` 배율을 계산해 중앙 정렬(`translate(-50%, -50%) scale(...)`)합니다. Windows 노트북 100%·125% 배율에서도 스크롤바 없이 맞춰집니다.
- **고정 바 없음**: 최하단 `4px` 진행바만 기본 노출되며, 마우스 이동 또는 `H` 키 입력 시 플로팅 HUD가 나타났다가 2.2초 뒤 숨겨집니다.
- **테마·과목 스킨**:
  - 기본 테마: `<html lang="ko" data-theme="dark">` (`T` 키로 다크/라이트 전환, `localStorage` 저장)
  - 과목 스킨: `<body data-subject="physics|chemistry|biology|earth|general" data-home="../../index.html">`
- **URL 파라미터**:
  - `?debug=1`: 전 슬라이드 오버플로 자동 진단 배지 및 콘솔 리포트
  - `?print=1`: 숨김 힌트(`[data-reveal-step]`) 자동 펼침 + A4 가로 PDF 인쇄용 레이아웃
  - `?lite=1`: 저사양 교실 PC 모드(전환 효과 비활성화)
  - `?t=<effect>`: 전환 효과 강제 지정

## 2. education v3.0 5구간 매핑
| 구간 | 아키타입 클래스 | 핵심 요구 |
| :--- | :--- | :--- |
| 표지 | `.arch-cover` | 학년·과목 배지, 제목, 한두 줄 리드, 5구간 미니 요약 |
| ① 진짜 문제 | `.arch-divider` + `.arch-intent` | 핵심 질문 먼저 제시, 환경적 압력과 과학자의 의도를 각각 강/중/약으로 분리 표시, 근거 구분(“수업 이해를 돕기 위한 교육적 추정”) 명시 |
| ② 개념 = 렌즈 | `.arch-diagram`, `.arch-contrast`, `.principle-hero` | 인라인 SVG 도식(외부 이미지 금지), 오개념 대조, 교과 용어 없는 한 줄 원리 정리 |
| ③ 렌즈 바꾸기 | `.arch-spectrum` | 서로 다른 분야 3가지를 우열·단계 표현 없이 나란히 배치, 각각 `새로 보이는 것` / `오늘 개념만으로 안 풀리는 것` |
| ④ 옮기기 대화 | `.arch-dialogue` | 정답·예시 답 미리 노출 금지, 모둠 역할 4가지(질문·연결·반박·정리), `data-timer`, `data-reveal-step` 힌트 |
| ⑤ 연결 기록 | `.lens-card-frame` + `.arch-bridge` | 오늘의 렌즈 카드 + E1 문장틀(“나는 ○○(오늘 개념)과 △△(다른 분야)를 엮어 □□ 문제를 풀고 싶다.”) |

## 3. 금지 사항
- 구버전 고정 바 클래스(`.deck-header`, `.deck-footer`, `.deck-topbar`, `.deck-toolbar`, `.deck-title-bar`) 사용 금지
- Pretendard CDN 외 외부 프레임워크·이미지·폰트 CDN 추가 금지
- `data/lessons.json`의 `slideCount`와 실제 `<section class="slide">` 개수 불일치 금지
- 확인되지 않은 수치·인용·교과서 쪽수 작성 금지

## 4. 새 수업 추가 절차
```bash
# 루트에서 스캐폴딩 (미리보기는 --dry-run)
python3 scripts/pages_tool.py add-lesson \
  --slug my-lesson \
  --grade 고1 \
  --subject 화학 \
  --theme teal \
  --title "수업 제목" \
  --summary "수업 한 줄 요약"
```
생성 후 `lessons/my-lesson/index.html` 내용을 채우고, `data/lessons.json`의 `slideCount`를 실제 `<section class="slide">` 수와 맞춘 뒤 검증합니다.
