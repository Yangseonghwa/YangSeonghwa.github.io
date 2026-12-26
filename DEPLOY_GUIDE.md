# GitHub Pages 배포 가이드 (`yangseonghwa.github.io`)

이 문서는 `projects/yangseonghwa.github.io` 정적 웹사이트를 GitHub Pages로 배포하는 절차를 안내합니다.

## 1. 유지되는 설정 파일
- `.nojekyll`: Jekyll 빌드를 건너뛰고 정적 HTML/CSS/JS/JSON을 그대로 서빙합니다.
- `.gitignore`: `.DS_Store`, `Thumbs.db`, `*.log` 등 불필요한 파일을 제외합니다.
- `no-windows-build.txt`: Windows 빌드 대상이 아닌 정적 웹 프로젝트임을 표시합니다.

## 2. 배포 전 로컬 검증
```bash
node --check projects/yangseonghwa.github.io/assets/js/portal.js
node --check projects/yangseonghwa.github.io/assets/js/slides.js
python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null
python3 scripts/pages_tool.py check
python3 scripts/run_tests.py yangseonghwa.github.io
```

## 3. Git 커밋 및 푸시
```bash
git -C projects/yangseonghwa.github.io status -sb
git -C projects/yangseonghwa.github.io add -A
git -C projects/yangseonghwa.github.io commit -m "feat(yangseonghwa.github.io): redesign portal and 7-FX slide viewer [agent:gemini]"
git -C projects/yangseonghwa.github.io push origin main
```
강제 푸시(`--force`)나 훅 우회(`--no-verify`)는 사용하지 않습니다.

## 4. 배포 확인
1. GitHub 저장소 **Settings → Pages**에서 Source가 `Deploy from a branch` (`main` / `/ (root)`)인지 확인합니다.
2. 푸시 후 1~2분 뒤 `https://yangseonghwa.github.io/` 가 HTTP `200`으로 새 버전을 응답하는지 확인합니다.
3. 공개 저장소이므로 개인정보·학생 정보·비밀번호·API 키는 절대 포함하지 마세요.
