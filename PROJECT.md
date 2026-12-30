# PROJECT.md — 과학 수업 발표자료실

마지막 갱신: 2026-12-30 by antigravity

## 목적
`education` v3.0(제너럴리스트를 위한 연결 중심 5구간) 구조에 맞춘 16:9(1920×1080) 교실 수업 발표자료 포털 및 슬라이드 뷰어를 제공합니다.

## 현재 상태
- 기존 사이트 파일(`index.html`, `assets/`, `data/`, 기존 `lessons/` 3종, `templates/`)을 정리하고 처음부터 새로 제작했습니다.
- **포털(`index.html`, `assets/css/portal.css`, `assets/js/portal.js`)**: 5구간 흐름 소개, `data/lessons.json` 기반 수업 목록·과목 필터·검색, 다크/라이트 전환.
- **슬라이드 엔진(`assets/css/slides.css`, `assets/js/slides.js`)**: `1920×1080` 고정 무대 + `ResizeObserver`/`visualViewport` 기반 자동 축소(Windows 100%·125% 배율 대응), 키보드/마우스/터치 조작, 전체화면, 개요 모달, 원형 타이머, `[data-reveal-step]` 단계 공개 힌트, `?debug=1`, `?print=1`, `?lite=1`, A4 가로 인쇄 지원.
- **수업 덱**: `lessons/haber-ammonia/index.html` (하버의 암모니아 합성, 12장, 화학 스킨, 움직이는 인라인 SVG 도식 2종 포함).
- **템플릿**: `templates/slide-deck-template.html` (7장, `scripts/pages_tool.py add-lesson` 호환).
- 외부 의존성은 Pretendard CDN 단일 유지, 외부 이미지 없음.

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
