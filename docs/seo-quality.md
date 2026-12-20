# 검색 유입 및 AdSense 개선 기준

2026-12-20 기준. [Google AdSense 준비 안내](https://support.google.com/adsense/answer/7299563), [게시자 정책](https://support.google.com/publisherpolicies/answer/48182), [Google Search Central 페이지 경험](https://developers.google.com/search/docs/appearance/page-experience), [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).

## 작업 우선순위
1. 기존 사용 목적에 맞는 독창적 내용: 계산기마다 공식 적용 기준, 입력 예시, 계산식, 실제 사용 범위와 예외, 관련 도구 링크를 확인. 기사 원문 복제·자동 요약 대량 게시 금지. 실제 검색 수요를 확인하지 못하면 기능 수만 늘리지 않음.
2. 메타데이터: 사이트맵의 모든 URL HTTP 200, 유일한 제목·설명, self canonical, 모바일 viewport, 구조화 데이터, 명확한 h1. 반복 수치 상세/뉴스 및 독립 편집 창의 기존 noindex 정책 유지. 폐기 관리자 주소는 사이트맵과 내부 링크 및 공개 빌드에서 제거.
3. 성능: 데스크톱 및 모바일 브라우저의 초기 로딩, LCP 및 레이아웃 이동과 외부 요청 기록. 실험실 측정과 실제 사용자 지표를 구분. 스튜디오 대용량 프로그램은 선택 시만 로드하고 사용자 파일 외부 전송 금지.
4. 광고: 소유권 확인 메타, ads.txt, 개인정보 안내, 사용자 탐색, 광고 SDK 미실행 검사. 계정 승인 전 광고 추가하지 않음. 편집기/독립 작업창에 광고를 추가하지 않음.
5. 실제 승인·색인·검색 실적: 공개 페이지 확인 및 자동 테스트만으로 확정하지 않음. Google Search Console/AdSense 및 네이버 계정 상태는 별도 권한 필요.

## 현재 근거
기존 운영 품질 검사 [#50576032916](https://github.com/everyhub/everyhub.github.io/actions/runs/50576032916): 113개 sitemap URL, 대표 6개 × PC/Pixel 검사 오류·경고 0건. 이는 PR #19 신규 배포 전 검사. PR #22 통합 후 최신 운영 사이트에서 다시 확인해야 함.
