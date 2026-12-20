# EveryHub 작업 인수인계

최종 기록: 2026-12-20 13:28 KST 이후 확인 (UTC+9). 작업 교대 시 GitHub 실제 상태 재확인 필수.

## 현재 운영 및 순서
| 항목 | 상태 | 근거 / 남은 작업 |
| --- | --- | --- |
| PR #19 | 병합 및 Pages 배포 성공, 운영 감사 실패 | main merge `6c01ac026df1c38bc2286e030276c1946e60eab7`, [배포/감사 #50579147710](https://github.com/everyhub/everyhub.github.io/actions/runs/50579147710). PhotoCraft 파일선택 timeout, VectorCraft canvas detach, DesignCraft fetch failed. 실패 job 재실행 요청 성공. 운영 기본 렌더러 전체 검사는 유지. |
| 현재 수정 브랜치 | 진행 중, 미배포 | `fix/production-audit-handoff`: 온라인 원본 라이선스 선확인 후 오프라인 비교, 제한된 transport 재시도/캔버스 재탐색, 배포 revision 검증, 기본+WebGL2 별도 실제 검증 및 합성 진단. 관리 페이지 폐기/작업 MD 전환. 신규 CI/운영 검증 필요. |
| PR #20 | 대기 | HEAD `a9eccd7940bb1ef1f40d8b08e30df40026017b54`, [단위 검사](https://github.com/everyhub/everyhub.github.io/actions/runs/50579257012) 성공. #19 운영 감사 복구 및 선행 수정 main 반영 후 base main, 최신 main 병합, 전체 CI 및 합성 부하 검증, 배포. |
| PR #22 | 대기 | HEAD `2e42e7774f571add4728b8fa13db0803e601f174`, [기존 CI](https://github.com/everyhub/everyhub.github.io/actions/runs/50576032825) 성공. #20 이후 최신 main 통합 및 전체 재검사. |
| 관리 페이지 | 제거 구현 중 | HTML 두 개 및 admin-browser.mjs를 공개 빌드에서 제외. 과거 렌더링/이력 단위 검사는 보존. 전체 브라우저에서 이전 주소 및 자산 미게시, 링크 단절 검사. 배포 후 404/410 확인 전 완료 아님. |
| SEO/AdSense | 지속 검증 | [품질 계획](seo-quality.md). 실제 승인/색인/검색 유입 및 필드 성능 미확인. |

## 증거 및 검증 범위
- #19 후보 [전체 CI](https://github.com/everyhub/everyhub.github.io/actions/runs/50576754653): 실제 편집 7종, 5개 프로필 기능 사례 16,878건, 레이아웃 2,016건, 오류 0건. PhotoCraft/VectorCraft/DesignCraft는 WebGL2 호환 경로. 기본 WebGPU 실제 편집은 별도.
- #19 운영 실패 로그에서도 7종 초기화 수치 기록, CSP 이미지 canary 전송 0. PhotoCraft/VectorCraft/DesignCraft의 실제 기능은 실패 처리. [실패 job](https://github.com/everyhub/everyhub.github.io/actions/runs/50579147710/job/156072538073).
- #22 기존 [운영 품질 검사](https://github.com/everyhub/everyhub.github.io/actions/runs/50576032916): 사이트맵 113개, 대표 화면 12건, 오류/경고 0건, npm 감사 성공. 이전 배포 기준임.
- 운영 홈과 스튜디오 공개 페이지 접근 확인. 배포 후 7종 완전 정상이라는 의미는 아님.
- #20 복구/부하: 256 MiB 준비 자산 예산, beforeunload, 합성 2048×1536 PNG 및 720p24fps 2초 H.264/MJPEG 필수 검사. 실제 정상 운영 중 롤백 금지.
- 과거 작업 이력은 src/admin-log.mjs, src/admin-audit-items.mjs, src/admin-proposals.mjs에 보존. 기존 전체 감사 Markdown은 `node --input-type=module -e "import { renderRequirementsAudit } from './src/admin-log.mjs'; process.stdout.write(renderRequirementsAudit())"`로 출력 가능.

## 다음 작업 (순서 준수)
1. main 실패 job 재실행 및 새 수정 PR CI 로그 확인. 운영 기본 WebGPU 실패를 호환 모드 성공으로 바꾸어 기록하지 않음. 실패 시 캔버스/그래픽 진단과 합성 스크린샷으로 최소 수정.
2. 선행 수정 PR은 최신 HEAD 필수 검사 성공 후 병합. 새 main SHA로 Pages 배포 및 실제 운영 감사 확인.
3. #20 base main 변경, 최신 main 변경을 보존하며 통합(특히 audit-studio-privacy.mjs, pages.yml, admin 이력 모듈), 부하/회귀/복구 검사 성공 후 병합 및 운영 확인.
4. #22 최신 main 통합 후 SEO/성능/광고 정책 검사 및 전체 CI 확인, 병합 후 운영 품질·회귀 검사. 뉴스 갱신 워크플로 정상 여부 확인.
5. 모든 단계의 SHA·Actions URL·실제 검증 범위 및 미완료 항목을 이 문서에 갱신. 완료된 작업만 완료 표시.

## 업데이트 형식
- KST 시각 / 작업 / 상태(진행·검증대기·완료·실패) / 브랜치·HEAD / 실행 근거 / 다음 단계.
- 상태 기록 자체는 사이트에 배포할 필요 없음. 문서만 변경할 경우 불필요한 배포를 피할 방법을 검토하고 기존 CI 정책은 임의로 약화하지 않음.
