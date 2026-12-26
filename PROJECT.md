# PROJECT.md — 과학 수업 발표자료실

마지막 갱신: 2026-12-26 by gemini

## 목적
중·고등 과학 교사가 교실 스크린에서 별도 프로그램 없이 바로 발표하고 전 슬라이드를 PDF로 배포할 수 있는 **1600×900 풀스크린 16:9 슬라이드 덱 배포 포털 및 뷰어(v3.0)**를 제공합니다.

## 현재 상태
- v3.0 클린 재작성으로 `assets/css/slides.css`, `assets/js/slides.js`, 포털(`index.html`, `portal.css`, `portal.js`), 예시 쇼케이스(`lessons/example-guide/index.html`, 12장), 마스터 템플릿(`templates/slide-deck-template.html`, 10장), 규격서(`GUIDELINES.md`), `data/lessons.json`을 전면 재구축했습니다.
- 상·하단 고정 바를 완전히 삭제하고 `100vw × 100dvh` 풀스크린 무대 + `1600×900` 비례 스케일링 + 자동 숨김 플로팅 HUD(`H`) + `?debug=1` 오버플로 감지기를 도입했습니다.
- 외부 의존성은 Pretendard 웹폰트 CDN 하나만 유지합니다.

## 실행 방법
```bash
cd projects/yangseonghwa.github.io
python3 -m http.server 8000
```
검증:
```bash
node --check assets/js/portal.js
node --check assets/js/slides.js
python3 -m json.tool data/lessons.json > /dev/null
python3 ../../scripts/pages_tool.py check
python3 ../../scripts/run_tests.py yangseonghwa.github.io
```

## 구조
```text
yangseonghwa.github.io/
├── .gitignore
├── .nojekyll
├── no-windows-build.txt
├── index.html                          # 발표자료 배포 포털 (히어로 Canvas·3D 무대·필터·모달)
├── assets/
│   ├── css/
│   │   ├── portal.css                  # 포털 디자인 토큰·모션·View Transitions·반응형 스타일
│   │   └── slides.css                  # 16:9 뷰어·7종 전환·순차 등장·인쇄(@media print) 스타일
│   └── js/
│       ├── portal.js                   # data/lessons.json 로드, Canvas, 틸트, 스크롤 연출, 필터·모달
│       └── slides.js                   # 7종 전환 엔진(연타 안전), 파티클 FX, 개요·메모·전체화면·인쇄
├── data/
│   └── lessons.json                    # 발표자료 카탈로그 (예시 1개 포함)
├── lessons/
│   └── example-guide/
│       └── index.html                  # 사용법·7종 전환 효과 쇼케이스 예시 (8장)
├── templates/
│   └── slide-deck-template.html        # 새 발표자료 제작용 템플릿 (4장)
├── README.md
├── PROJECT.md
├── GUIDELINES.md
└── DEPLOY_GUIDE.md
```

### `data/lessons.json` 스키마
> **필독**: 수업을 추가하기 전에 단일 기준 문서인 [**GUIDELINES.md**](GUIDELINES.md)를 먼저 읽으세요.

필드 상세, 레이아웃 마크업, 전환 7종, 품질 기준 및 완료 전 체크리스트는 모두 [GUIDELINES.md](GUIDELINES.md)를 따릅니다.

## 기술 스택
- 순수 HTML5 / CSS3 / Vanilla JavaScript (빌드 단계 없음)
- HTML5 Canvas 2D (히어로 궤도·파동·노드, 파티클 전환 오버레이)
- View Transitions API (미지원 브라우저 자동 폴백)
- 웹폰트: Pretendard (`cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9`)
- 배포: GitHub Pages (`main` 브랜치 루트, `.nojekyll`)

## TODO
- 실제 수업 발표자료가 준비되면 `templates/slide-deck-template.html`을 복사하거나 `scripts/pages_tool.py add-lesson`으로 추가합니다.
- 실제 교실 전자칠판·저사양 PC 및 주요 브라우저(Chrome/Edge/Safari/Firefox)에서 3D 전환 프레임률과 인쇄 결과(PDF 페이지 나눔)를 시각적으로 최종 점검합니다.

## 알려진 문제
- 서버에는 헤드리스 브라우저 시각 점검 도구가 없어 실기 브라우저 렌더링·인쇄 레이아웃은 코드/정적 검사 수준으로만 검증되었습니다.
- View Transitions API를 지원하지 않는 구형 브라우저에서는 필터·테마 전환이 즉시 전환으로 폴백됩니다.
