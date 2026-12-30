# GUIDELINES.md — 과학 수업 발표자료실 제작 규격서 (education v3.0)

이 문서는 `projects/yangseonghwa.github.io`에 새 수업 발표자료를 추가·수정할 때 따르는 단일 기준 문서입니다.

> **단방향 격리 원칙**: `projects/education`은 읽기 전용으로만 참조하며 수정·삭제하지 않습니다.

## 1. 글자 크기 및 슬라이드 분할 규칙 (1920×1080 고정 무대)
- **최소 글자 크기**:
  - 제목(`h1`, `h2`, `.slide-title`): **56px 이상**
  - 본문·카드·목록·힌트: **32px 이상**
  - 캡션·배지·출처·페이지 번호·버튼·HUD: **24px 이상 (어떤 글자도 24px 미만 금지)**
  - SVG 내부 `<text>`: 화면 실제 표시 크기 **28px 이상**
- **넘치면 분할**: 글자를 줄여서 맞추지 말고 **슬라이드를 나눕니다.** 한 슬라이드에 생각 하나를 담습니다.
  - 예: 렌즈 바꾸기는 분야별 1장씩(+비교 표 1장), 옮기기 대화는 발문·역할 / 힌트·체크리스트로 분할.
- **DPI 안전 스케일링**: `assets/js/slides.js`가 Windows 100%·125% 배율에서도 `ResizeObserver`·`visualViewport`·`resize`로 자동 축소·중앙 정렬합니다.
- **고정 바 없음**: 최하단 `4px` 진행바만 기본 노출, 마우스 이동 또는 `H` 키로 플로팅 HUD 표시.

## 2. 사진 라이선스 및 저장 규칙
- **허용 라이선스**: Wikimedia Commons 등에서 파일별 `extmetadata`(`LicenseShortName`, `Artist`, `LicenseUrl`)를 직접 확인한 **Public domain / CC0** 우선. 적절한 자료가 없을 때만 **CC BY / CC BY-SA** 사용.
- **금지**: 출처/라이선스 불명, NC·ND, 검색엔진 결과 이미지, 식별 가능한 일반인·학생 사진, 잔혹한 전쟁/부상 장면.
- **로컬 저장**: 핫링크 금지. `assets/img/<slug>/`에 내려받아 저장(파일당 400KB 안팎 이하 권장).
- **표기 의무**:
  - 모든 `<img>`에 한국어 `alt`
  - 사진이 들어간 슬라이드에 짧은 출처 표기(작성자·라이선스, 24px 이상)
  - 덱 마지막에 `사진 출처` 슬라이드(제목·작성자·라이선스·원본 URL·변경 여부)
  - `assets/img/CREDITS.md`에 동일 내역 기록

## 3. SVG 도식 주의사항
- 수평·수직 직선 `<path>`에 `url(#linearGradient)`를 `stroke`로 주면 `objectBoundingBox` 높이/너비가 0이 되어 선이 보이지 않을 수 있습니다. 단색 CSS 변수(`stroke="var(--accent-2)"` 등)를 사용합니다.

## 4. 검증 명령
```bash
node --check projects/yangseonghwa.github.io/assets/js/portal.js
node --check projects/yangseonghwa.github.io/assets/js/slides.js
python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null
python3 scripts/pages_tool.py check
python3 scripts/pages_tool.py validate
```
