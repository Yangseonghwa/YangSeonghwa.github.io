# AGENTS.md — `yangseonghwa.github.io` 에이전트 시작 문서

이 저장소는 **`education` v3.0 프로젝트에서 생성된 프리젠테이션 프롬프트(`/슬라이드` · `/슬라이드-수정` · `/슬라이드-외부`)를 교실용 16:9 웹 슬라이드 덱으로 구현하는 공개 채널**입니다.

공통 규칙은 워크스페이스 루트 `AGENTS.md`를 따르며, 작업 시작 시 반드시 아래 순서로 문서를 읽습니다.

1. **[GUIDELINES.md](GUIDELINES.md)** — 프롬프트 파싱 · 레이아웃 매핑 · 글자 크기 · 사진 라이선스 · SVG · 검증 파이프라인 단일 기준서
2. **[PROJECT.md](PROJECT.md)** — 현재 배포 상태 및 알려진 한계
3. **[templates/slide-deck-template.html](templates/slide-deck-template.html)** — v3.0 5구간 마스터 템플릿

## 빠른 작업 파이프라인

```text
[1] education 프롬프트 수신 (/슬라이드 · /슬라이드-수정 · /슬라이드-외부)
      ↓
[2] 머리말(총 장수·강조 조건·빈칸 판서·정답 노출 금지) + 슬라이드별 명세 파싱
    (번호 | 제목 | 화면 글자 | 그림 지시)
      ↓
[3] 새 수업이면 pages_tool.py add-lesson 으로 스캐폴딩 (수정이면 기존 HTML의 해당 슬라이드만 편집)
      ↓
[4] GUIDELINES.md §2 매핑표에 따라 assets/css/slides.css 전용 컴포넌트·애니메이션 SVG·자유 이용 사진으로 구현
      ↓
[5] data/lessons.json (slideCount 포함) · assets/img/CREDITS.md 갱신
      ↓
[6] 검증 명령 전체 통과 (check · validate · node --check · json.tool)
```

## 핵심 가드레일

- **단방향 격리**: `projects/education`은 읽기 전용으로만 참조하며 수정·삭제하지 않습니다.
- **즉시 공개**: 푸시하면 GitHub Pages에 바로 반영됩니다. 개인정보·학생 정보·시크릿을 넣지 않습니다.
- **프롬프트 충실도**: 발표자 노트·교사 대본을 넣지 않고, 질문/옮기기 대화 슬라이드에 예시 답을 미리 노출하지 않습니다.
- **가독성 절대 기준**: 제목 56px+, 본문 32px+, 어떤 텍스트도 24px 미만 금지. 넘치면 글자를 줄이지 말고 슬라이드를 분할합니다.
