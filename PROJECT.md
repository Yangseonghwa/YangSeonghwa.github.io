# PROJECT.md — 과학 수업 발표자료실

마지막 갱신: 2027-01-01 by gemini

## 목적
`education` v4.0(제너럴리스트를 기르는 수업, 개념 중심 4단계) 프리젠테이션 프롬프트(`/슬라이드`·`/슬라이드-수정`·`/슬라이드-외부`)를 16:9(1920×1080) 교실 수업 발표자료 덱으로 정확하고 효과적으로 구현하는 포털 및 슬라이드 뷰어 파이프라인을 제공합니다.

## 현재 상태
- **에이전트 파이프라인 문서(`AGENTS.md`, `GUIDELINES.md`, `README.md`)**: `education` v4.0 교육적 의도(3대 인간 역량·AI 긍정 원칙·다차시/`/종합` 비중), 프롬프트 파싱 규칙, 4단계 흐름, `확인`/`추정` 배지, 판서 분량 제한(일반 `최대 3줄·줄당 25자`, ③·④만 `최대 5줄`), 정답 비노출 `③ 거짓말 가려내기`·`④ 의도 펼치기`, 신규 컴포넌트 매핑표, Do/Don't, 완료 전 의도 부합 체크리스트, 포인터 텍스트 강조(`G` 키) 규칙을 반영했습니다.
- **포털(`index.html`, `assets/css/portal.css`, `assets/js/portal.js`)**: `v4.0` 4단계 흐름 레일(`① 과학자의 의도와 책임` → `② 개념 수업 = 프레임` → `③ 거짓말 가려내기` → `④ 의도 펼치기`), 포인터 텍스트 강조 안내 카드, `data/lessons.json` 기반 수업 목록·과목 필터·검색, 다크/라이트 전환.
- **슬라이드 엔진(`assets/css/slides.css`, `assets/js/slides.js`)**: `1920×1080` 고정 무대 + `ResizeObserver`/`visualViewport` 자동 축소(Windows 100%·125% 배율 대응), 키보드/마우스/터치 조작, URL 해시(`#3`) 바로 이동, 전체화면, 개요 모달, 원형 타이머, `[data-reveal-step]` 단계 공개 힌트, `?debug=1`, `?print=1`, `?lite=1`, A4 가로 인쇄 지원.
  - **v4.0 전용 컴포넌트 추가**: `확인`/`추정` 배지(`.evidence-badge.is-verified`/`.is-estimated`), 선택·책임 단계 카드(`.responsibility-grid`/`.resp-step`), 선수 개념·이해 확인(`.prereq-grid`/`.checkpoint-box`), 프레임 카드(`.frame-card-frame`/`.frame-card-principle`/`.frame-card-tags`), 정답 비노출 주장 판별(`.claim-grid`/`.claim-card`/`.claim-check-strip`), 의도 문장틀·되말하기(`.intent-statement-box`/`.echo-activity-strip`). 기존 5열 `.stage-roadmap`은 `.stage-roadmap:has(> :nth-child(5))`로 하위 호환됩니다.
  - **포인터 텍스트 강조 효과 추가**: 제목 발광 밑줄 스윕(`.text-focus-inline`), 본문 블록 좌측 강조 레일 + 은은한 베일(`.text-focus-block`), 배경 미세 스포트라이트(`--mx`/`--my`), HUD `강조` 버튼 및 `G` 키 토글(기본 ON, `?lite=1`·`prefers-reduced-motion`·인쇄 시 자동 해제).
- **수업 덱 (기존 보존)**: `lessons/haber-ammonia/index.html` (20장, 화학 스킨), `lessons/earth-revolution-constellations/index.html` (9장, 지구과학 스킨). 검증된 출처 URL을 임의로 지어내지 않기 위해 본문은 보존했으며, 포인터 텍스트 강조 효과와 5열 하위 호환 스타일이 자동 적용됩니다.
- **템플릿**: `templates/slide-deck-template.html` (9장, v4.0 4단계 전용 컴포넌트 반영, `scripts/pages_tool.py add-lesson` 호환).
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
