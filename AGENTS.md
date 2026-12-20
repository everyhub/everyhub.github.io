# EveryHub 작업 규칙

작업 시작 전에 [docs/HANDOFF.md](docs/HANDOFF.md)를 먼저 읽고 GitHub의 실제 main HEAD, 열린 PR, Actions 결과를 다시 확인하세요. 문서의 상태가 최신이라고 가정하지 마세요.

- 모든 작업은 시작/변경/종료 시 HANDOFF.md에 KST 시각, 범위, 상태, 정확한 SHA, 검사/배포 URL, 미완료 원인과 다음 단계를 기록합니다.
- 기존 PR의 순차 병합: #19의 배포 및 운영 검사 복구 → #20 최신 main 통합·전체 CI/합성 부하 → #22 최신 main 통합·전체 품질 및 배포 후 확인. 별도 수정 PR은 해당 선행 장애 해결에만 사용합니다.
- 필수 검사 삭제·완화·강제 병합 금지. 실제 운영 반영은 main의 배포 성공 및 운영 감사로 확인합니다. 정상 운영 중 롤백 금지.
- 광고 승인 전 광고 실행 금지, 편집기와 파일 도구의 개인정보 격리 유지, 외부 전송·방문자 추적 금지.
- 기존 관리 페이지는 폐기합니다. 운영 상태와 요청 이력은 Markdown에 기록하고 HTML을 재생성하거나 상태 기록만 위해 배포하지 않습니다. 이전 기록은 src/admin-log.mjs, src/admin-audit-items.mjs, src/admin-proposals.mjs에 보존합니다.
- 실제 모바일 GPU/실사용 Core Web Vitals/AdSense 승인/색인 등 미확인 결과는 완료라고 표시하지 않습니다.
