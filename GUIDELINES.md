# GUIDELINES.md — 디자인 시스템 및 제작 규칙

## 1. 시각 콘셉트: Lab Paper & Observatory
- **라이트 모드(Lab Paper)**: 미네랄 아이보리(`#f6f5f0`) 배경, 로열 코발트(`#1456d9`)·에메랄드 틸(`#0c8a7b`)·앰버(`#c26a0a`) 포인트, 미세한 헤어라인 격자.
- **다크 모드(Observatory)**: 딥 네이비(`#050911`) 배경, 루미너스 애저(`#5ba8ff`)·틸(`#2dd4bf`)·솔라 앰버(`#fbbf24`) 포인트.
- `<html data-theme="light|dark">` 및 `localStorage("science-deck-theme")`로 테마를 유지합니다.
- 이모지 카드 나열을 피하고 인라인 SVG 아이콘과 타이포그래피 위주로 구성합니다.

## 2. 외부 의존성 및 보안
- 외부 CDN은 **Pretendard 웹폰트**(`cdn.jsdelivr.net/gh/orioncactus/pretendard`)만 허용합니다.
- 외부 이미지, 외부 아이콘 폰트, 분석 스크립트, API 키, 학생·개인정보는 절대 포함하지 않습니다.

## 3. 타이포그래피 및 가독성 기준
- **포털 UI**: 본문 `16px`(`1rem`).
- **16:9 슬라이드 뷰어 (1280×720 기준)**:
  - 표지 제목(`h1`): `clamp(1.75rem, 4.3vw, 3.6rem)`
  - 슬라이드 제목(`h2`): `min-width: 768px` 이상에서 `clamp(2.25rem, 3.1vw, 2.75rem)` (`≥ 36px`)
  - 본문(`p`, `li`, `td`, `th`): `min-width: 768px` 이상에서 `clamp(1.25rem, 1.62vw, 1.42rem)` (`≥ 20px`)
  - 16:9 무대 내부에서 오버플로가 생기지 않도록 문장은 간결하게 작성합니다.

## 4. 전환 효과 및 성능 규칙
- 지원 전환: `morph`, `cube3d`, `flip3d`, `mask`, `iris`, `particle`, `slide`, `none`.
- 슬라이드 전환은 토큰 기반으로 관리해 연타 시에도 이전 타이머와 클래스가 즉시 정리되어야 합니다.
- 히어로 Canvas는 `IntersectionObserver`·`visibilitychange`로 화면 밖 또는 비활성 탭에서 자동 정지합니다.
- 파티클 캔버스는 `particle` 전환 순간에만 동작하고 유휴 시 정지합니다.
- `prefers-reduced-motion: reduce`에서는 모든 장식 애니메이션과 전환을 비활성화합니다.

## 5. 반응형·접근성·인쇄 규칙
- 지원 해상도: **360px ~ 1920px** 가로 스크롤 없음.
- 스킵 링크(`.skip-link`), `:focus-visible` 포커스 링, `role="dialog"` 모달 및 `Esc` 닫기를 제공합니다.
- `@media print`에서는 모든 상·하단 바, 진행바, 개요, 파티클 캔버스를 숨기고 **A4 가로(`A4 landscape`)** 기준으로 모든 `.slide`를 정지 상태로 1장씩 출력합니다.
- URL 뒤에 `?print=1`을 붙여 열면 로드 직후 자동으로 인쇄 다이얼로그를 호출합니다.
