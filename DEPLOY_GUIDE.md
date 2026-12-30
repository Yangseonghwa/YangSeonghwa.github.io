# DEPLOY_GUIDE.md — GitHub Pages 배포 안내

`yangseonghwa.github.io`는 빌드 단계가 없는 정적 사이트입니다. `origin main`에 푸시하면 GitHub Pages를 통해 즉시 공개됩니다.

## 1. 배포 전 확인
저장소 루트에서 아래 검증을 실행합니다.
```bash
node --check projects/yangseonghwa.github.io/assets/js/portal.js
node --check projects/yangseonghwa.github.io/assets/js/slides.js
python3 -m json.tool projects/yangseonghwa.github.io/data/lessons.json > /dev/null
python3 scripts/pages_tool.py check
python3 scripts/pages_tool.py validate
```

## 2. GitHub Pages 설정
- Repository: `yangseonghwa.github.io`
- Source: `Deploy from a branch` (`main` / `/(root)`)
- `.nojekyll` 파일이 유지되어 Jekyll 빌드 없이 그대로 서빙됩니다.

## 3. 공개 후 점검 체크리스트
- [ ] 포털(`https://yangseonghwa.github.io/`)에서 `data/lessons.json` 목록이 정상 표시되는지 확인
- [ ] Windows 노트북 브라우저 100%·125% 배율에서 슬라이드 잘림·넘침이 없는지 확인
- [ ] `lessons/haber-ammonia/index.html?debug=1`으로 오버플로 0건 확인
- [ ] `T` 키 다크/라이트 전환, `R` 키 힌트 단계 공개, 타이머 작동, `?print=1` PDF 인쇄 확인
