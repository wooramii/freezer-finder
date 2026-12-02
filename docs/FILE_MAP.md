# 파일 배치와 GitHub 배포

저장소 루트는 `gelato-project/freezer-finder` 폴더입니다. 상위 `research`와 다른 프로젝트 파일은 업로드 대상이 아닙니다.

```text
freezer-finder/
├─ index.html                 웹 화면
├─ assets/
│  ├─ style.css               화면 디자인
│  ├─ app.mjs                 검색·비교·업로드 미리보기
│  ├─ catalog.mjs             공통 필터·가격환산·검증 규칙
│  ├─ workbook.mjs            Excel 읽기
│  └─ photos/                 기기 사진
├─ data/
│  └─ freezers.xlsx           모델·가격·전기옵션·환율 마스터
├─ vendor/
│  ├─ xlsx.mjs                SheetJS CE Excel 파서
│  └─ SheetJS-LICENSE.txt
├─ scripts/
│  ├─ build.mjs               Excel 검증 → dist 생성
│  └─ serve.mjs               로컬 확인 서버
├─ tests/catalog.test.mjs     필터·환산·추가행·오류 검증
├─ .github/workflows/deploy.yml  자동 검증·Pages 배포
├─ docs/                     데이터 안내·파일 배치·출처
├─ package.json
├─ README.md
├─ LICENSE
└─ dist/                     자동 생성, Git에 올리지 않음
```

## 수정할 파일

- 모델/가격/환율 추가: `data/freezers.xlsx`만 수정.
- 사진 추가: `assets/photos/`에 사진 추가 후 Excel 사진경로 입력.
- 문구/디자인: `index.html`, `assets/style.css`.
- 검색 조건 동작: `assets/app.mjs`, `assets/catalog.mjs`.

## 배포 과정

`main`에 Commit → GitHub Actions 테스트 → Excel 검증/JSON 생성 → GitHub Pages 배포.

Settings → Pages → Source는 GitHub Actions입니다. Actions가 초록색 성공이면 https://wooramii.github.io/freezer-finder/ 를 새로고침하세요. 이전 배포로 되돌리려면 수정한 커밋을 revert합니다. 업로드 오류는 Actions 실행 로그를 확인하세요.

빌드 결과 `dist/data/catalog.json`과 `dist/data/exchange-rates.json`은 Excel에서 자동 생성됩니다. 생성물 수정은 다음 빌드 때 사라지므로 마스터를 수정하세요. 서버 DB, 유료 호스팅, API 키 없이 동작합니다.
