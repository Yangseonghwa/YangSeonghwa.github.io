# yangseonghwa.github.io

## 목적
Beflower(중학교 과학 교사)의 GitHub Pages 홈페이지. 학년별 과학 시뮬레이션과 프로그램(바이브 코딩) 수업 자료를 정적 웹페이지로 공개한다. **웹페이지만 있는 Pages 전용 프로젝트**이며 Windows exe는 만들지 않는다.

## 현재 상태
- 진행도: 운영 중 (https://yangseonghwa.github.io/)
- 마지막 갱신: 2026-12-17 by antigravity
- 지금 되는 것:
  - **프로그램 수업 마무리 종합 웹페이지 (`index.html`)**: '나의 꿈(My Dream)' 비전 카드·선언문 빌더, 'UN 지속가능발전목표(SDGs) 17개 목표' 5Ps 필터·구현 및 실행 강화 전략 패널, 6대 실천 미션 트래커(`localStorage` 영속성), 과학 시뮬레이션 아카이브(`sims.json` 연동), 라이트/다크 모드 지원
  - **GitHub Pages 배포 설정 및 가이드**: `.nojekyll`, `DEPLOY_GUIDE.md`
  - **과거 실습/프로그램 수업 파일 정리 완료**: `rainy-autumn/`, `snake-game/`, `programming/` 제거 및 `lessons.json` 초기화(`[]`)
  - **전 과학 시뮬레이션 9개 페이지 교실용 16:9 한 화면 맞춤(fit-to-screen) 발표 모드 개편(2026-12-17)**:
    - 공통 레이어(`assets/css/presentation.css`, `assets/js/presentation.js`) 및 중1(3종)·중2(6종) 9개 페이지(총 161개 발표 화면) 전면 개편
    - `1280×720` 및 `1920×1080`에서 상·하단 크롬/배지 숨김, 60px 슬림 하단 컨트롤 바, 2단 시뮬레이션 배치, 밀집 화면 분할(퀴즈·관측일지·비교표·도감)·교사 메모 `<details>` 접기로 **전 화면 스크롤 없는 0px 오버플로** 달성
    - `📽️ 발표 모드` 버튼·전체화면(Fullscreen API + pseudo-fullscreen 폴백)·한 화면씩 전환(`◀ 이전`/`다음 ▶`/진행률/키보드 `←`/`→`/`Space`/`PageUp`/`PageDown`/`ESC`, 슬라이더·입력창 키 충돌 방지), 종료 시 이전 탭·슬라이드·스크롤 복원
    - `1280×720` 기준 제목 ≥36px, 소제목 ≥26px, 본문 ≥20px, UI/라벨 ≥18px(컨트롤 높이 ≥44px), Canvas 내부 라벨(≥16px Pretendard) 타이포그래피 하한 준수
- **메인 히어로 배경 교체 및 디자인 다듬기(2026-12-17)**: 벚꽃잎이 별·은하수로 이어지는 새 히어로 일러스트(`images/hero.webp`, 1920×1080, 약 0.2MB — 기존 `hero.png` 1.9MB 대체)를 생성해 메인 히어로와 서브페이지 공통 헤더(`.bf-page-header`) 배경으로 적용, 느린 줌·반짝이는 별·떨어지는 꽃잎 애니메이션(모바일 꽃잎 축소, `prefers-reduced-motion` 존중), 섹션/카드 상단 그라데이션 포인트, 포커스 링·스크롤바·푸터 그라데이션 경계 추가. 공유 미리보기 이미지는 `images/hero-og.jpg`(1200×675)
  - **Beflower 공통 디자인 시스템 v2.0(`assets/css/beflower.css`) 및 메인 포털·서브페이지 전면 개편 완료**:
    - 라이트/다크 모드 양방향 테마 시스템(`html.bf-theme-dark`, `prefers-color-scheme: dark`, `localStorage` 영속성 및 원클릭 토글 버튼 `.bf-theme-toggle`)
    - Pretendard Variable 기반 모던 타이포그래피, 유동적 `clamp()` 스케일, 한글 `word-break: keep-all` 가독성 최적화
    - 반응형 벤토 그리드(학년별 탐색 카드, 시뮬레이션 허브, 프로그램 수업, 교사 소개), 학년×영역 복합 필터 및 실시간 키워드 검색(`#simSearch`)
    - 플로팅 글래스모피즘 네비게이션, 앰비언트 오브 히어로, `IntersectionObserver` 스크롤 리빌(`.bf-reveal`) 및 스프링 호버 애니메이션(`prefers-reduced-motion` 접근성 준수)
  - **제작 지침서(`GUIDELINES.md`), 표준 템플릿 3종(`templates/`)** 구축 및 전 페이지 디자인/네비게이션/폰트/컬러 팔레트 통일 완료
  - **스네이크 미니게임(`snake-game/index.html`)**: 60fps `requestAnimationFrame` + 보간 이동, 네온 글로우/입자/충격파/화면 흔들림 이펙트, 콤보·보너스 오브, 속도 선택·일시정지·효과음 토글·모바일 스와이프 및 D-pad 지원
  - 과학 시뮬레이션 목록(sims.json, 중1·중2), 프로그램 수업 목록(lessons.json), 프로그램 수업 발표 페이지(15장), 학생용 인쇄 활동지(worksheet.html), 중학교 2학년 「별의 밝기와 등급」 발표 자료 및 역제곱 법칙 시뮬레이션(`grade2/star-brightness/`), 중학교 2학년 「천체의 색깔과 별까지의 거리 판별」 발표 자료 및 인터랙티브 시뮬레이션(`grade2/star-color-distance/`), 중학교 2학년 「우리은하의 구조와 크기」 발표 자료 및 인터랙티브 시뮬레이션(`grade2/milky-way/`), 중학교 2학년 「성간 물질, 성운과 성단」 발표 자료 및 인터랙티브 시뮬레이션(`grade2/nebula-cluster/`), 「비 오는 가을」 랜딩 페이지(`rainy-autumn/`), 중학교 1학년 「태양계 구성 천체 탐구」 발표 자료 및 인터랙티브 궤도 시뮬레이션(`grade1/solar-system/`), 중학교 2학년 5대 성운·성단 관측 활동(`grade2/deep-sky-observation/`, 관측 링크는 Stellarium Web·Aladin Lite), 프로그램 수업 「AI 바이브 코딩 구조와 인증 마스터 클래스」 발표 자료·학생 활동지(`programming/github-concept-mastery/`)
- 아직 안 되는 것: 중학교 3학년 시뮬레이션, 바이브 코딩 수업의 실제 학생별 배포 실습 검증
- 저장소: 이 프로젝트는 전용 GitHub 저장소(`Yangseonghwa/YangSeonghwa.github.io`, **public**)를 가진다 (D-007). 서버의 `projects/yangseonghwa.github.io/`가 그 저장소의 작업 폴더이다. 공개 저장소이고 푸시하면 Pages가 곧바로 공개하므로 개인정보·비밀·학생 정보를 절대 넣지 않는다.

## 실행 방법
```
설치: 필요 없음 (순수 HTML/CSS/JavaScript)
무결성 검증: python3 scripts/pages_tool.py check   (또는 python3 scripts/run_tests.py yangseonghwa.github.io)
새 항목 스캐폴딩:
  python3 scripts/pages_tool.py add-sim --grade 2 --area 물리 --slug my-sim --title "제목" --desc "설명"
  python3 scripts/pages_tool.py add-lesson --slug my-lesson --title "제목" --desc "설명"
미리보기: python3 -m http.server   (저장소 폴더에서 실행하고 브라우저에서 localhost:8000 열기)
푸시:   git -C projects/yangseonghwa.github.io push
```
- 배포: `main` 브랜치 최상위 폴더를 GitHub Pages가 그대로 공개한다 (Settings → Pages → Deploy from a branch). 별도 빌드 단계가 없다.
- Windows exe·CI 워크플로는 없다. 대신 `python3 scripts/run_tests.py yangseonghwa.github.io`를 실행하면 `scripts/pages_tool.py check`가 `sims.json`·`lessons.json` 스키마와 모든 HTML의 메타 태그·내부 링크·용량(5MiB 이하)을 자동으로 검증한다 (D-012).

## 구조
```
projects/yangseonghwa.github.io/
  PROJECT.md             ← 이 문서
  GUIDELINES.md          ← [필수] Beflower 디자인 시스템 및 새 페이지 제작 지침서
  README.md              ← 사이트 소개와 추가 방법 (저장소 방문자용)
  no-windows-build.txt   ← Pages 전용 프로젝트 표시 (D-018 이후 예외 사유 파일은 필요 없고 표시로만 남음)
  assets/css/beflower.css     ← 전 페이지 공통 디자인 시스템 스타일시트 (Light/Dark 토큰·헤더·푸터·컴포넌트)
  assets/css/presentation.css ← 교실 전자칠판용 발표 모드 공통 스타일시트 (1280×720/1920×1080 타이포그래피 하한·화면 전환)
  assets/js/presentation.js   ← 교실 전자칠판용 발표 모드 공통 컨트롤러 (`📽️ 발표 모드` 진입/종료, 전체화면 폴백, 키보드·어댑터)
  templates/             ← 신규 페이지 표준 템플릿 3종 (simulation, lesson-slides, worksheet)
  index.html             ← 메인 페이지
  sims.json              ← 과학 시뮬레이션 목록
  lessons.json           ← 프로그램 수업 목록
  grade1/ grade2/        ← 학년별 과학 시뮬레이션 및 수업 발표 자료 (grade3는 아직 없음)
  grade1/solar-system/index.html        ← 중1 태양계 구성 천체 탐구 수업 발표(10장) + 궤도 시뮬레이션·퀴즈
  grade1/sun-surface-atmosphere/index.html ← 중1 태양의 표면(광구·쌀알 무늬·흑점)과 대기(채층·코로나·홍염·플레어) 시뮬레이션·퀴즈·관측 링크
  grade1/star-diurnal-motion/index.html    ← 중1 별의 일주운동(지구의 자전·방위별 궤적·15°/시간·비교표·퀴즈 + 탭 ⑤⑥⑦ 수업 발표용 슬라이드 덱·전체화면·전체 보기·인쇄) 인터랙티브 시뮬레이션
  grade2/star-brightness/index.html     ← 중2 별의 밝기와 등급 수업 발표(11장) + 역제곱 법칙·등급 비교 시뮬레이션
  grade2/star-color-distance/index.html ← 중2 천체의 색깔과 별까지의 거리 판별 수업 발표(10장) + 색깔·절대등급·10pc 거리 시뮬레이션
  grade2/milky-way/index.html           ← 중2 우리은하의 구조와 크기 수업 발표(10장) + 위/옆 입체 구조·여름/겨울 은하수 시뮬레이션
  grade2/nebula-cluster/index.html      ← 중2 성간 물질, 성운(방출·반사·암흑)과 성단(산개·구상) 수업 발표(7장) + 빛 작용 원리·우리은하 위치 분포 시뮬레이션
  grade2/deep-sky-observation/index.html ← 중2 5대 성운·성단(초승달·마귀할멈·측상어·M44·M5) 프로그램 관측 활동(Stellarium Web·Aladin Lite) + 관측 일지 + 수업 발표(9장)
  programming/chatgpt-github-vibe/index.html     ← ChatGPT+GitHub 바이브 코딩 수업 발표(15장)
  programming/chatgpt-github-vibe/worksheet.html ← 학생 활동지(인쇄 가능)
  programming/github-concept-mastery/index.html     ← AI 바이브 코딩 구조(웹 LLM vs 로컬 Copilot)와 GitHub 인증(웹 로그인·2FA·gh CLI Device Flow) 발표
  programming/github-concept-mastery/worksheet.html ← 위 수업 학생 활동지
  rainy-autumn/index.html                        ← 「비 오는 가을」 랜딩 페이지
  images/                ← 이미지
```

## 기술 스택 / 핵심 결정
- 순수 HTML/CSS/JavaScript, 외부 라이브러리·외부 폰트 없음 (오프라인에서도 동작). 데이터는 sims.json과 lessons.json 한 줄씩 추가하는 방식.
- Pages 전용: Windows exe를 만들 수 없고 필요도 없어 빌드 설정(`build.json`·워크플로)을 두지 않는다. Windows 빌드는 프로젝트별 선택이다 (D-018). 다른 프로젝트와 의존성·빌드를 공유하지 않는다.
- 발표 페이지는 슬라이드 형식(방향키·터치·전체화면·교사 메모·인쇄). ChatGPT의 GitHub 연결 화면은 업데이트로 바뀔 수 있어 「메뉴 이름이 다를 수 있다」고 적어 둔다.

## TODO
- [x] 홈페이지에 프로그램 수업 섹션 추가 (lessons.json)
- [x] ChatGPT+GitHub 바이브 코딩 수업 발표 페이지 추가
- [x] 학생용 활동지(프롬프트 작성·수정 기록·공개 전 점검·자기 평가) 추가
- [x] 중학교 2학년 과학 「별의 밝기와 등급」 발표 자료 및 인터랙티브 시뮬레이션 추가 (`grade2/star-brightness/index.html`)
- [x] 중학교 2학년 과학 「천체의 색깔과 별까지의 거리 판별」 발표 자료 및 인터랙티브 시뮬레이션 추가 (`grade2/star-color-distance/index.html`)
- [x] 중학교 2학년 과학 「우리은하의 구조와 크기」 발표 자료 및 인터랙티브 시뮬레이션 추가 (`grade2/milky-way/index.html`)
- [x] 중학교 2학년 과학 「성간 물질, 성운과 성단」 발표 자료 및 인터랙티브 시뮬레이션 추가 (`grade2/nebula-cluster/index.html`)
- [x] 중학교 1학년 과학 「태양계 구성 천체 탐구」 발표 자료 및 시뮬레이션 추가 (`grade1/solar-system/index.html`)
- [x] 중학교 1학년 과학 「태양의 표면과 대기 탐구」 인터랙티브 시뮬레이션 추가 (`grade1/sun-surface-atmosphere/index.html`)
- [x] 중학교 1학년 과학 「별의 일주운동 탐구」 인터랙티브 시뮬레이션 추가 (`grade1/star-diurnal-motion/index.html`)
- [x] 프로그램 수업 「AI 바이브 코딩 구조와 인증 마스터 클래스」 발표 자료·활동지 추가
- [ ] 중학교 3학년 과학 시뮬레이션 추가
- [ ] 실제 수업 전 ChatGPT의 GitHub 연결 화면을 확인하고 발표 자료의 메뉴 이름·스크린샷 보강

## 알려진 문제 / 주의사항
- 전 페이지 상단 메뉴는 `🏠 홈 / 🧪 시뮬레이션 / 💻 프로그램 수업` 3개로 통일했고(게임 탭·`games/`는 제거), 스크롤형 페이지 푸터는 GUIDELINES 3.3 형식이다(홈 `index.html`의 푸터만 템플릿 링크·연도 스크립트 때문에 별도). 탭형 3개 페이지(`grade1/solar-system`, `grade2/deep-sky-observation`, `grade2/nebula-cluster`)는 자체 `.top-header`에 표준 메뉴만 넣었고 `.bf-topbar` 브랜드 바로의 완전 전환은 아직 안 했다. `rainy-autumn/`은 공통 CSS를 쓰지 않는 독립 랜딩 페이지다.
- `index.html`을 파일로 직접 열면(file://) 브라우저가 sims.json·lessons.json 불러오기를 막을 수 있다. 미리보기는 간단한 웹 서버(`python3 -m http.server`)로 한다.
- 이 저장소는 public이다. 시뮬레이션이나 수업 자료에 학생 개인정보·비밀번호·API 키를 넣지 말 것.
- 발표 자료는 2차시 90분 운영표와 학생 활동지를 포함한다.
- 학생 계정 사용은 연령·보호자 동의·학교 지침을 확인한다. 만 13세 미만 학생은 교사 시연과 모둠 활동으로 진행한다.
- 발표 자료의 ChatGPT 연결 메뉴는 계정·화면에 따라 바뀔 수 있으므로 실제 수업 전 교사가 확인한다.

- 2026-12-18: 기체 법칙(샤를의 법칙) 수업 페이지(`grade1/charles-law/`)를 사용자 요청으로 삭제 (수준 미달 판단). `sims.json` 등록 3건과 검색 예시 문구도 함께 제거.
