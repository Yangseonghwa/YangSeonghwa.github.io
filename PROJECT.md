# PROJECT.md — 과학 수업 발표자료실

마지막 갱신: 2026-12-31 by gemini

## 목적
`education` v3.0(제너럴리스트를 위한 연결 중심 5구간) 프리젠테이션 프롬프트(`/슬라이드`·`/슬라이드-수정`·`/슬라이드-외부`)를 16:9(1920×1080) 교실 수업 발표자료 덱으로 정확하고 효과적으로 구현하는 포털 및 슬라이드 뷰어 파이프라인을 제공합니다.

## 현재 상태
- **에이전트 파이프라인 문서(`AGENTS.md`, `GUIDELINES.md`)**: `education` v3.0 프롬프트 파싱 규칙, 슬라이드 아키타입 매핑표, 장수/분할/출처 조율 규칙, `교과서 p.xx 참고`·`[제안]`·`교육적 추정` 표기 규칙, `add-lesson` 스캐폴딩부터 검증까지의 실행 절차를 체계화했습니다.
- **포털(`index.html`, `assets/css/portal.css`, `assets/js/portal.js`)**: 5구간 흐름 소개, `data/lessons.json` 기반 수업 목록·과목 필터·검색, 다크/라이트 전환.
- **슬라이드 엔진(`assets/css/slides.css`, `assets/js/slides.js`)**: `1920×1080` 고정 무대 + `ResizeObserver`/`visualViewport` 자동 축소(Windows 100%·125% 배율 대응), 키보드/마우스/터치 조작, URL 해시(`#3`) 바로 이동, 전체화면, 개요 모달, 원형 타이머, `[data-reveal-step]` 단계 공개 힌트, `?debug=1`, `?print=1`, `?lite=1`, A4 가로 인쇄 지원.
  - **v3.0 프롬프트 전용 컴포넌트 추가**: 이중 `압력 vs 의도` 막대 비교(`.pressure-intent-grid`), 3분야 나란히 비교(`.lens-trio-grid`), 정답 비노출 옮기기 대화 토픽 카드(`.topic-grid`), 실시간 판서 빈칸 상자(`.live-input-slot[contenteditable="true"]` — 편집 중 단축키 충돌 방지), `교과서`/`[제안]` 배지(`.source-ref-pill`), 단계 등장 모션(`.stagger-in`).
- **수업 덱**: `lessons/haber-ammonia/index.html` (20장, 화학 스킨), `lessons/earth-revolution-constellations/index.html` (9장, 지구과학 스킨).
- **템플릿**: `templates/slide-deck-template.html` (9장, v3.0 5구간 전용 컴포넌트 전부 반영, `scripts/pages_tool.py add-lesson` 호환).
- 외부 의존성은 Pretendard CDN 단일 유지.

## 검증 명령
```bash
node --check projects/yangseonghwa.github.io/assets/js/portal.js
node --check projects/yangseonghwa.github.io/assets/js/slides.js
python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null
python3 scripts/pages_tool.py check
python3 scripts/pages_tool.py validate
```

## 알려진 한계
- 서버(2코어·RAM 1GB)에 브라우저가 설치되어 있지 않아 실기 브라우저 렌더링·Windows 100%/125% 배율·PDF 인쇄 미리보기는 정적 코드 검증까지만 수행되었습니다.
