# 과학 수업 발표자료실 (`yangseonghwa.github.io`)

**education v3.0 연결 중심 5구간** 구조에 맞춰 제작한 16:9(1920×1080) 교실 수업 발표자료 포털입니다. 빌드 단계 없는 순수 HTML/CSS/JS로 동작하며, 외부 의존성은 Pretendard 웹폰트 CDN 하나만 사용합니다.

## 주요 특징
- **5구간 수업 구조**: ① 진짜 문제 → ② 개념=렌즈 → ③ 렌즈 바꾸기 → ④ 옮기기 대화 → ⑤ 연결 기록
- **교실 환경 최적화**: 1920×1080 고정 무대 + 자동 축소(Windows 100%·125% 배율 대응), 다크/라이트 전환, `prefers-reduced-motion` 및 `?lite=1` 저사양 모드
- **편리한 수업 조작**: 키보드(`←`/`→`/`Space`/`F`/`O`/`R`/`T`/`H`/`P`), 마우스, 터치 스와이프, 원형 토론 타이머, 단계 공개 힌트, A4 가로 PDF 인쇄

## 디렉터리 구조
```text
yangseonghwa.github.io/
├── index.html                           # 발표자료 포털 (data/lessons.json 연동)
├── assets/
│   ├── css/portal.css                   # 포털 스타일
│   ├── css/slides.css                   # 1920×1080 슬라이드 엔진 스타일
│   ├── js/portal.js                     # 카탈로그 로드·필터·검색·테마
│   └── js/slides.js                     # 스케일링·내비게이션·타이머·힌트·진단
├── data/lessons.json                    # 발표자료 목록
├── lessons/haber-ammonia/index.html     # 하버의 암모니아 합성 (12장)
├── templates/slide-deck-template.html   # 새 수업용 5구간 마스터 템플릿
├── GUIDELINES.md                        # 제작 규격서
├── PROJECT.md                           # 프로젝트 현황 및 검증 기록
└── DEPLOY_GUIDE.md                      # GitHub Pages 배포 안내
```

## 로컬 미리보기 & 검증
```bash
cd projects/yangseonghwa.github.io
python3 -m http.server 8000
```
```bash
node --check assets/js/portal.js
node --check assets/js/slides.js
python3 -m json.tool data/lessons.json > /dev/null
cd ../.. && python3 scripts/pages_tool.py check
```
