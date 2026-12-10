# GitHub Pages 배포 및 원격 푸시 가이드 (`yangseonghwa.github.io`)

이 문서는 `projects/yangseonghwa.github.io` 저장소를 GitHub 원격 저장소(`https://github.com/Yangseonghwa/YangSeonghwa.github.io.git`)에 푸시하고 GitHub Pages로 배포·확인하는 방법을 안내합니다.

## 1. 포함 설정 파일
- `.nojekyll`: GitHub Pages가 Jekyll 빌드를 건너뛰고 정적 HTML/CSS/JS/JSON 파일을 그대로 서빙하도록 하는 설정 파일입니다.
- `.gitignore`: OS 임시 파일, 에디터 설정, 로컬 시크릿 파일 등이 실수로 커밋되지 않도록 제외합니다.
- `no-windows-build.txt`: GitHub Pages 전용 정적 웹 프로젝트임을 표시합니다.

## 2. 배포 전 로컬 검증
저장소 루트(`/home/mcp/workspace`)에서 다음 명령으로 HTML 메타 태그, 내부 링크, JSON 스키마(`sims.json`, `lessons.json`)를 검증할 수 있습니다.

```bash
python3 scripts/pages_tool.py check
```

로컬 브라우저 미리보기는 아래 명령으로 실행합니다(`file://` 직접 열기 시 `fetch("sims.json")`이 차단될 수 있습니다).

```bash
cd projects/yangseonghwa.github.io
python3 -m http.server 8000
```

## 3. Git 커밋 및 원격 저장소 푸시
```bash
# 1. 상태 확인
git -C projects/yangseonghwa.github.io status

# 2. 원격 저장소 확인 (origin -> Yangseonghwa/YangSeonghwa.github.io.git)
git -C projects/yangseonghwa.github.io remote -v

# 3. 변경 사항 스테이징 및 커밋
git -C projects/yangseonghwa.github.io add -A
git -C projects/yangseonghwa.github.io commit -m "Final program class: My dream and SDGs web page"

# 4. 원격 저장소(main 브랜치)로 푸시
git -C projects/yangseonghwa.github.io push origin main
```

## 4. GitHub Pages 확인
1. GitHub 저장소(`https://github.com/Yangseonghwa/YangSeonghwa.github.io`) → **Settings → Pages**에서 Source가 **Deploy from a branch (`main` / `/ (root)`)** 로 설정되어 있는지 확인합니다.
2. 푸시 후 1~2분 뒤 `https://yangseonghwa.github.io/` 에서 반영된 웹페이지를 확인할 수 있습니다.
3. 공개 저장소이므로 개인정보, 비밀번호, API 키 등 민감 정보는 절대 커밋하지 마세요.
