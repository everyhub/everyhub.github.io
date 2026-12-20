# 운영 사이트 품질 점검

- 모든 XML 사이트맵 주소를 실제 운영에서 읽고 HTTP 응답, canonical, 검색 제외 여부, 제목·설명, 반응형 viewport, CSP, 구조화 데이터, 공유 정보, 중복 제목·설명을 확인합니다.
- 홈의 기존 개인정보처리방침 링크, AdSense 소유권 확인 메타 및 ads.txt를 검증합니다. 기존 사용자 결정에 따라 개인정보처리방침 링크는 홈 하단에 유지하고 광고 SDK는 승인 전 설치하지 않습니다.
- 대표 6개 화면의 Chromium 데스크톱 및 Pixel 에뮬레이션에서 가로 넘침, 외부 요청, 런타임 오류, 초기 스튜디오 자원 요청, 실험실 LCP 및 레이아웃 이동 합계를 기록합니다. 레이아웃 이동 합계는 정식 CLS 세션 창 계산이 아니며 INP·실사용자 데이터·실제 모바일 GPU와 구분합니다.
- 매주 및 수동 실행 시 기존 5개 프로필 전체 운영 회귀 검사도 실행합니다. npm 취약점 보고서는 vendored JS/WASM 및 upstream Cargo 의존성을 포괄하지 않습니다.
- 보고서는 합성 테스트와 공개 HTML만 사용하며 사이트에 방문자 분석이나 데이터 수집 코드를 넣지 않습니다.
- Google AdSense의 고유하고 유용한 콘텐츠, 명확한 탐색, 게시자 정책은 사람이 함께 확인해야 합니다. 승인 여부 및 색인 결과는 계정 접근 없이는 확인할 수 없습니다.
- 기존 PR #19와 #20의 편집기·복구 검사 및 배포와 별도 검증합니다. 이 PR의 검사 성공도 배포 성공을 뜻하지 않습니다.

참조: https://support.google.com/adsense/answer/7299563 · https://developers.google.com/search/docs/appearance/core-web-vitals · https://support.google.com/adsense/answer/48182
