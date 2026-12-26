# 과학 수업 발표자료실 (`yangseonghwa.github.io`)

중학교 과학 수업을 위한 **16:9 발표자료 배포 포털 및 뷰어**입니다. 교실에서 웹 브라우저만으로 바로 발표하고, 전 슬라이드를 PDF로 정지 상태 출력·배포할 수 있습니다.

## 주요 기능
- **배포 포털 (`index.html`)**
  - **히어로 연출**: 테마 연동 HTML5 Canvas(궤도·파동·별자리 노드) + 마우스 반응형 CSS 3D 미리보기 무대
  - **스크롤·필터 모션**: 스크롤 진행바, 히어로 패럴랙스, 카드 3D 틸트·호버 광택, 학년 필터 슬라이딩 인디케이터, **View Transitions API**(테마 원형 리빌·필터 전환, 미지원 브라우저 자동 폴백)
  - **검색 및 접근성**: 실시간 검색(`/`), 학년·과목 필터, 개요 모달, 라이트/다크 모드, 키보드 포커스 링, `prefers-reduced-motion` 존중, 360px~1920px 반응형
  - **저사양 교실 PC 최적화**: 히어로가 화면 밖으로 나가거나 탭이 비활성화되면 Canvas 애니메이션 자동 정지
- **16:9 발표 뷰어 (`assets/js/slides.js`, `assets/css/slides.css`)**
  - **7종 전환 효과**: 모프(`morph`), 3D 큐브(`cube3d`), 3D 플립(`flip3d`), 마스크 리빌(`mask`), 렌즈 아이리스(`iris`), 파티클 버스트(`particle`), 공간 슬라이드(`slide`) + 자동 쇼케이스·즉시 전환
  - **연타 안전**: 토큰 기반 전환 관리로 키/버튼을 빠르게 연타해도 슬라이드가 겹치거나 깨지지 않음
  - **요소별 순차 등장**: 슬라이드 입장 시 제목·카드·표 행이 차례대로 등장
  - **교실 조작**: 방향키·`Space`·터치 스와이프 이동, 개요(`O`/`G`), 교사용 메모(`N`), 전체화면(`F`), 테마 전환(`T`), 전 슬라이드 PDF 인쇄(`?print=1` 또는 인쇄 버튼)
- **단일 외부 의존**: Pretendard 웹폰트 CDN만 사용하며, 외부 이미지·트래커·프레임워크 없이 순수 HTML/CSS/JS로 구성

## 로컬 미리보기
`fetch("data/lessons.json")`을 사용하므로 로컬 HTTP 서버로 실행합니다.
```bash
python3 -m http.server 8000
```
브라우저에서 `http://127.0.0.1:8000`으로 접속합니다.

## 새 발표자료 추가 방법
1. `templates/slide-deck-template.html`을 `lessons/<폴더명>/index.html`로 복사하고 `../` 경로를 `../../`로 수정합니다.
2. `data/lessons.json` 배열에 항목 1개를 추가하면 포털 메인에 카드가 자동으로 생성됩니다.
3. 또는 저장소 루트에서 `python3 scripts/pages_tool.py add-lesson --slug <슬러그> --grade 중1 --title "<제목>" --summary "<요약>"` 명령으로 파일 생성과 목록 등록을 한 번에 할 수 있습니다.

자세한 설계 규칙은 [GUIDELINES.md](GUIDELINES.md), 구조·검증은 [PROJECT.md](PROJECT.md), 배포 절차는 [DEPLOY_GUIDE.md](DEPLOY_GUIDE.md)를 참고하세요.
