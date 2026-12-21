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

## 13:33 KST 이후 재검사 및 후속 수정
- #19의 실패 job 재실행(동일 run #50579147710 attempt 2)도 실패: PhotoCraft filechooser, VectorCraft detach, DesignCraft canvas invisible. 단순 통신 재시도로 해결되지 않음. 기본 렌더러의 실제 작업 장애가 반복되며 정확한 하드웨어 원인은 아직 미확정.
- #23에서 실제 일반 열기 동작을 수정: WebGL2 지원 편집기는 로컬 WebGPU adapter 확인 후 명시적으로 하드웨어라고 확인되는 경우만 WebGPU 유지, 소프트웨어/미지원/미확인/시간초과는 WebGL2. 외부 전송/저장/adapter 식별자 로깅 없음. 명시적 호환 모드 유지. 일반 열기와 명시 호환 모드 모두 실제 작업 전체 검증을 후보 CI에 추가. 배포 후 두 경로 모두 실제 검사. 하드웨어 WebGPU는 실제 GPU에서 별도 검증 필요. 기존 운영 baseline 실패는 후보 검증 성공과 구분.
- #22 신규 HEAD 77cb9bbaf2511f731576edce851dcef7a57d98fb: 7종 고유 활용 예시·결과 확인·제약 안내 및 실제 운영 SHA/소유권 메타 기록. #20 이후 최신 main 통합 시 src/studio-pages.mjs의 현재 창·렌더러·광고 격리 기능을 보존하면서 practicalGuide를 적용할 것. 신규 CI 미완료.

## 2026-12-20 14:13 KST 운영 배포 차단 및 LightCraft 재열기 후속
- #23 후보 HEAD d73f18c8d69bc9668cb4fa8177eda1a481fcb93d [전체 CI #50581510907](https://github.com/everyhub/everyhub.github.io/actions/runs/50581510907) 성공(일반 열기/명시 호환 7종 실제 작업, 16,682 기능 사례, 1,988 레이아웃, 오류 0), main 9fc3152283d1095e4c8aeff3fc0e84c4b4691fa3 병합 성공. [main #50584054562](https://github.com/everyhub/everyhub.github.io/actions/runs/50584054562) 소스 7종 및 명시 호환 전체 성공, 일반 열기 LightCraft 재열기에서 파일선택 timeout 1건으로 배포·운영 감사 미실행. PhotoCraft/VectorCraft/DesignCraft 일반 열기는 software 자동 호환 모드로 실제 작업 성공. 이전 운영 revision 6c01ac0 유지. 관리 페이지 폐기/MD는 main 소스 반영, 운영 폐기 미확인.
- [합성 실패 화면](https://github.com/everyhub/everyhub.github.io/actions/runs/50584054562/artifacts/17349380672)의 auto/lightcraft-failure.png에서 실제 편집된 이미지, 노출 0.7, 가져오기 + 버튼 확인. export JPEG 검사 뒤 두 번째 filechooser에서 실패한 것으로 좁힘. 고정 upstream [topbar.rs](https://github.com/storytold/lightcraft/blob/4ddea79fae78d10b3d2b86ac108a26fa9ed01581/crates/ui-egui/src/panels/topbar.rs)에서 +가 file.addPhotos를 실행함을 확인. 새 후보 fix/lightcraft-reopen은 처음 가져오기 단축키를 유지하고 저장본 재열기에 실제 toolbar 클릭, native filechooser, 한글 이름과 80x60 재열기 검사를 요구. 원래 보정/undo/redo/저장/개인정보 검사 유지. 실제 원인이 포커스인지 확정하지 않으며 후보 CI 후 검증. #20/#22는 선행 main 배포와 운영 감사 성공 전 병합하지 않음.

## 2026-12-20 15:07 KST 운영 정상화 및 #20 통합
- #24 후보 5c35cadd509ff7612b2e474263b1e1fc4a511d92 [CI 50585034577](https://github.com/everyhub/everyhub.github.io/actions/runs/50585034577) 성공, main 1d6225cdc71828498cb8233351a73a98d749332f [배포 및 운영 감사 50587222550](https://github.com/everyhub/everyhub.github.io/actions/runs/50587222550) 전체 성공. 실제 운영 revision 일치, 일반 자동 및 명시 WebGL2 각각 7종 실제 편집/개인정보 확인, LightCraft JPEG 재열기 모두 성공. 하드웨어 WebGPU 실기기 미검증.
- #20 최신 main 통합: 그래픽 자동 선택, native LightCraft 재열기, 관리 UI 폐기, 운영 revision 및 기존 감사 모두 보존. 준비 자원 256MiB 한도/정확한 스트림 길이/종료 경고, 합성 부하 및 수동 복구 안전장치 추가. 과거 관리 UI 기록 변경은 이 Markdown으로 대체하며 관리 UI 복원하지 않음. 새 HEAD 전체 CI 및 부하 검사/운영 검증 대기. 정상 운영에서 실제 롤백 실행 금지. #22는 #20 배포 확인 후 통합.

## 2026-12-20 15:46 KST #20 재검사 수정
- [후보 50591809925](https://github.com/everyhub/everyhub.github.io/actions/runs/50591809925): 7종 소스·단위·명시 호환 성공, 일반 실행 PhotoCraft filechooser timeout, 나머지 6종 실제 작업 성공. 운영 baseline [50591809918](https://github.com/everyhub/everyhub.github.io/actions/runs/50591809918) 성공. [합성 실패 화면](https://github.com/everyhub/everyhub.github.io/actions/runs/50591809925/artifacts/17351947636) auto/photocraft-failure.png는 검정 초기화 실패가 아닌 정상 홈 화면의 Open 버튼을 표시. 기존 focus 클릭 (130,130)이 Open 버튼 영역에 포함되어 picker 등록 전 클릭할 수 있음을 확인. 초기 PNG 열기는 picker 이벤트를 먼저 등록하고 Open 버튼 클릭으로 직접 실행하도록 변경, 후속 JPEG/PSD 열기 및 저장/레이어/undo·redo 검증 유지. 이 수정의 CI 성공은 아직 미확인.

## UI 개선 요청 — 2026-12-20
- 스튜디오의 별도 창/새 탭 링크를 언어·그래픽 옵션별 2열 버튼으로 그룹화, 아이콘/44px 터치 영역/정렬/호환 창 새 탭 대체 링크 및 접근성 이름 추가. 상단 놀이 링크만 제거, 사이드바·홈·사이트맵·기존 URL 유지. 공통 헤더 좁은 화면/편집기 상태·도구 모음 개선.
- 기존 5개 프로필 전체 회귀에 상단 메뉴 겹침, 버튼 크기, 스튜디오 그룹별 링크 대상 및 분리 창 보안 속성 검증 추가. 320/390/768/1440px 대표 화면 스크린샷과 검사 결과 artifact 보관. 실제 시각 검수 및 후보 CI, 운영 배포 전 완료 처리 금지.
- 선행 #20 운영 반영 후 최신 main 통합(메모리·부하·복구 보존), #22 SEO 실용 가이드와 충돌 시 양쪽 내용 보존. 관리 UI 복원 금지.

- 2026-12-20 15:46 KST: [UI 후보 50591772743](https://github.com/everyhub/everyhub.github.io/actions/runs/50591772743) 7종 소스 성공, npm test 1건 실패. 기존 pages.test.mjs가 상단 놀이 링크 존재를 강제하여 새 요청과 충돌. 상단 링크 부재 및 사이드바/사이트맵/검색 경로 보존을 검증하도록 변경. 실제 브라우저/스크린샷 검수는 아직 미실행. 운영 baseline [50591772725](https://github.com/everyhub/everyhub.github.io/actions/runs/50591772725) 성공.

- 2026-12-20 16:16 KST: #25 [후보 50593002981](https://github.com/everyhub/everyhub.github.io/actions/runs/50593002981) 단위 검사 성공, [UI artifact 17353225302](https://github.com/everyhub/everyhub.github.io/actions/runs/50593002981/artifacts/17353225302) 56개 화면 자동 검사 오류 0건. 4개 폭의 대표 화면 모음 시각 확인: 상단 놀이 제거, 버튼 그룹 정렬 정상; 320px 버튼 아이콘으로 인해 줄바꿈, 실행 후 PhotoCraft 안내 영역이 길어 iframe이 첫 화면 아래로 밀림. [실패 화면 17353205327](https://github.com/everyhub/everyhub.github.io/actions/runs/50593002981/artifacts/17353205327) 초기화 180초 초과, CSP/runtime/console 오류 없음. iframe 위치가 직접 원인인지 확정되지 않음. 활성 편집기에서 부가 실행 옵션/설명 숨김, 작업 영역 스크롤 후 iframe 시작, 닫을 때 실행 버튼 복원, 320px 아이콘 간소화 및 활성 작업 공간 viewport 검사 추가. 수정 후 전체 CI 및 실제 검증 필요. #20 후보 50592970388/기존 운영 baseline 50592970348 성공, main 39122e8ba709bba9d9cc5212d52f2fe822b06ed7 병합. #20 운영 확인 후 #25 최신 main 통합.

- 2026-12-20 16:52 KST: main 39122e8ba709bba9d9cc5212d52f2fe822b06ed7 [50595424256](https://github.com/everyhub/everyhub.github.io/actions/runs/50595424256) 두 번째 시도 전체 성공. 첫 운영 명시 호환 VectorCraft HTTP 503/준비 시간 초과 재검사 성공. #20 메모리·부하·복구 운영 검증 완료(실제 롤백 미실행). #25 최신 main 통합: 메모리 한도, beforeunload, PhotoCraft 실제 열기, 부하 및 UI 스크린샷 검사를 모두 보존. 새로운 통합 HEAD 전체 CI 성공과 운영 배포 검증 필요. #22 후속.

- #25 통합 HEAD 146be3f03d226196fdd7a02754b87609a76f7de1의 [운영 baseline 50598762831](https://github.com/everyhub/everyhub.github.io/actions/runs/50598762831)에서 기존 배포의 .studio-window-actions에 신규 활성 작업 공간 숨김 조건을 잘못 적용해 7종 실패. 기존 운영은 #50595424256 attempt 2 통과. 수정: 신규 .studio-window-groups 마크업 존재 또는 requireSource(로컬/배포 후 필수)에서 신규 UI 검사 수행; 로컬/배포 후 신규 마크업 자체도 필수로 검사. 기존 운영 baseline의 개인정보/기능 검사는 유지. 새 후보 전체 CI/운영 검증 대기.

## 2026-12-20 18:15 KST — UI 운영 완료 및 #22 통합
- #25 후보 6b918b5d51a8c8f91ec943e399f86396daa734a4 [50599003214](https://github.com/everyhub/everyhub.github.io/actions/runs/50599003214) 전체 성공, 16,780 기능 검사/1,988 레이아웃/56 UI 화면 자동 오류 0, 4개 폭 대표 화면 몽타주 시각 확인. main c4664aafe56f6390f909709c5eb0fdf787073bb1 [50604072489](https://github.com/everyhub/everyhub.github.io/actions/runs/50604072489) 전체 성공(18:15:25 KST). 실제 배포 revision 일치 및 일반·명시 WebGL2 7종 실제 편집/저장 검증 완료. 상단 놀이 링크 제거 및 사이드바 보존, 버튼 그룹/활성 작업 공간 개선 반영 완료.
- #22 최신 main 통합: 독립 창/렌더러/UI/메모리/부하/개인정보/복구 검사 보존, 일반 페이지에만 7종 활용 예시 추가, 운영 SEO·성능·광고 정책 검사 추가 및 배포 후 정확한 SHA 검증 연결. 최신 후보 CI/품질 검사와 실제 main 운영 확인 전 미완료. 계정 승인·색인·실기기 GPU/필드 지표 미확인, 실제 롤백 미실행.

## UI·성능 전수 검토 요청 — 2026-12-20
# UI·성능 전수 점검

- 모든 생성 index.html을 320/390/768/1024/1440px에서 Chromium으로 열고 화면 캡처와 전체 DOM을 검사합니다. 운영 baseline은 sitemap + noindex 계산 예시/뉴스/분리 편집기/누끼 프레임을 포함합니다. 기존 5개 브라우저 프로필 기능 검사, 실제 스튜디오 파일/부하/개인정보 검사, 56개 full-page 캡처를 유지합니다.
- 실패 조건: 가로 넘침, 깨진 이미지, 실행 전 스튜디오 리소스, 비정상 HTTP/외부 요청/런타임, 신규 후보의 본문 바로가기·초기 편집 버튼 가시성, 모바일 메뉴 및 Escape 포커스. 이전 운영 baseline의 신규 기능 미존재는 review finding으로 기록합니다. 작은 대상/이름 없는 컨트롤 후보/중복 ID/alt 누락/잘린 컨트롤/성능 예산은 검토 목록으로 별도 기록하며, 결과를 읽고 수정 또는 근거를 남겨야 합니다.
- viewport 캡처는 전수 검사 대상별 기록이지 사람이 모든 화면을 검토한 증거는 아닙니다. DOM 검사 외에도 실제 캡처 및 개선 전후 결과 비교가 필요합니다. 짧은 관측창의 lab LCP/CLS/TBT/transferSize는 실제 사용자 Core Web Vitals나 Lighthouse 점수와 다릅니다. 원본 편집기 내부·모든 상호작용·물리 기기·완전한 WCAG 적합성은 별도 범위입니다.
- 초기 확인: 성공 운영 c2e76cef30547d711a5ff4fdc61651a6b5f184bc #50610074722 attempt 2, 16,780건/1,988 레이아웃/56 화면 성공, 113 sitemap 오류·경고 0. 기존 320/390/1440px 대표 캡처 검토에서 초기 스튜디오 설명 과다 및 코드상 skip link 부재 확인. 수정: 공통 키보드 본문 이동, 초기 작업 버튼 우선, 상세 환경/보호 안내 접기, 상위 스튜디오 링크 aria-current location. 기존 저장 주의·언어·호환·개인정보 내용 유지.
- 이번 PR의 전수 검사 결과와 실제 운영 배포는 아직 확인 전입니다. 이전 운영 baseline과 후보 결과를 구분하고, 발견 사항별로 조치한 뒤 정상 전체 CI를 요구합니다.

## 2026-12-20 전수 검사 첫 결과 및 추가 개선
- 운영 baseline #50619678894 (revision c2e76cef30547d711a5ff4fdc61651a6b5f184bc): 267개 경로 × 5폭 = 1,335개 캡처 성공. 390/768/1024/1440px 오류 0; 320px 연봉 상세 20개(10500~20000만원) 문서 가로 넘침 9~18px. 검토 findings 1,727건(중복 폭 포함): skip-link 부재 1,330, lab 성능 387, 배경 제거 작은 range 5 및 접근성 이름 5. 성능 findings는 320/390/768px의 레이아웃 이동으로 집중(대표 CLS 약 0.53~0.56). 초기 sidebar 표시 후 JS 숨김이 원인 후보이며 확정은 수정 전후 수치/shift source로 검증.
- 수정: 초소형 연봉 상세 표에 고정 레이아웃·긴 숫자 줄바꿈·셀 여백 조정(숫자 삭제/overflow 숨김 금지), 초기 nav 버튼 표시 및 aria-expanded 기반 모바일 sidebar 초기 CSS 접힘, JS 미사용 시 사이트맵 링크, 누끼 custom radio 이름 및 range 44px. 전수 보고서에 실제 overflow 노드/CLS shift sources 추가. 이전 운영의 320px 실패는 기존 버전의 문제 기록으로 남기고, 후보 전수 검사와 운영 재검증 통과 전 완료 금지. 기존 운영 LightCraft HTTP 503은 별도 재검사 중.

- 이전 후보 2718613 #50619678765: 5개 브라우저 프로필 모두 /privacy/의 신규 본문 바로가기 #main-content를 개인정보처리방침 링크로 잘못 집계한 동일 HTML 검사 1건씩 실패. 실제 정책 페이지 링크 위치 조건은 보존하며 문서 내부 fragment-only 링크만 집계에서 제외. 이전 후보 전수 1,335개 캡처, 320px 오류 20건/검토 findings 627건; 최신 e2845df 수정본과 혼동하지 않음. 기존 운영 baseline #50620427138은 여전히 320px 20건 실패, 기존 운영 privacy/SEO/recovery 성공. 최신 수정 후보의 전체 검사 및 운영 배포 전 완료 처리 금지.

## 2026-12-20 22:15 전수 후보 결과 및 남은 성능 디테일
- 후보 0e2cce23705a2c7c0a7b99d6bb53c20ed4087bfb #50625968646 SUCCESS(22:09 KST). 16,780 기능/1,988 레이아웃/56 full-page/1,335 전수 캡처, 오류 0. 기존 320px 20건 해결. 기존 운영 baseline #50625968652는 이전 배포본 c2e76ce의 20건으로 실패(재검사해도 수정 반영 전에는 동일). 운영 개인정보·SEO·단위 검사 성공.
- artifact 17367332266 보고서의 768px 6건 CLS 0.1058~0.1362: 뉴스 AI/국내/보안/세계 목록의 아래 이동(267.6~319.6px), 예금/대출 금액 입력 행·안내 이동(22.4px). 초기 뉴스 검색 영역을 inert 상태로 렌더링한 후 이벤트 준비 완료 시 활성화하고 초기 결과 수를 미리 표시. 금액 미리보기는 num() 생성 시부터 렌더링·공간 확보 후 기존 JS로 갱신, 계산식 변경 없음. 실제 수정 효과는 새 CI 보고서에서 확인 필요.
- main 배포 후 정확한 github.sha로 5폭 운영 전수 검사 live-detail을 추가. PR baseline과 달리 신규 배포에서 실제 적용된 코드의 검사 결과를 요구. 기존 실패를 숨기지 않음. 모든 결과와 남은 성능 findings 검토 후 배포 완료로 기록.

## 로컬 작업 도우미 요청 (2026-12-20)
# 로컬 작업 도우미 — 1차 범위와 검증

사용자 요청: 외부 연동·LLM 없이 7개 편집기 공통 명령 및 현재 선택에 맞는 추천, 저부하/누수 검증, 실제 배포 후 검증.

- 기본 편집기와 동일한 로컬 JavaScript/WASM. 외부 API/AI/모델/저장소/웹워커 추가 없음. 자연어는 규칙 기반, 240자/최대 4단계, 모든 단계 검증 후 미리보기, 명시적 적용. 제한된 수치와 고정 명령만 격리 iframe에서 재검증. 파일명/파일 내용/선택 ID/원본 명령 텍스트는 부모에 반환하지 않음. 선택 ID는 iframe 메모리의 최대 100개, 요청 시 확인. 폴링하지 않음. 단일 MessagePort, 요청 1개, 타임아웃 15초, 타임아웃 후 자동 재실행 금지. 닫으면 port/timer/event listeners/입력/미리보기 해제. 기존 256MiB 자원 예산은 별도이며 전체 프로세스 메모리 제한이 아님.
- 자동 명령 후보: VectorCraft 사각형/선택 이동·회전·비율 변경/undo/redo, FilmCraft 선택 클립 속도 50~200%/undo/redo, LightCraft 노출 절대값 -3~3EV/undo/redo, EffectCraft 단색 레이어 1920×1080 이하/undo/redo. 실제 고정 upstream source에서 확인한 인터페이스만 사용. 선택 상태에 맞는 예시는 사용자가 열기/갱신/실행할 때 업데이트. 선택 변경 시 거부. PDFCraft control opt-in은 프레임별 접근성 tree 유지 부담이 있어 기본 활성화하지 않음. PhotoCraft/DesignCraft 현재 web 공개 명령 API 확인되지 않음. 세 편집기는 안내 및 명령 예시만 제공하고 자동 적용으로 표시하지 않음. 임의 AI 명령/자유 텍스트/파일 삭제·내보내기 자동화/무제한 메모리/실기기 지원 보장 없음.
- 테스트: 32KiB 전체 source/8KiB inline bridge 상한, 2만회 parser 반복 5초 상한(실측 로그), 범위/부정/미지원 문장 거부. 기존 offline 실제 7종 파일 감사에 도우미 UI 적용/undo/선택 상태 추천/3회 재열기·닫기와 네트워크 0 검사 추가. 브라우저 전체 heap/WASM/GPU 물리 누수 증명은 별도 CDP/실기기 측정 필요; 단위 상한 및 수명주기 검사는 이를 대체하지 않음. 최초 PR은 아직 CI/운영 검증 전. 검증 전 완료 주장 금지.

추가 구현: EffectCraft 선택 레이어 좌우 반전, 선택 ID 일치 검증. 단위 검증에 가짜 부모/origin, 허용되지 않는 명령, 결과 최소화, port 해제 검사와 10만회 강제 GC 후 parser heap delta 2MiB 상한 추가. 실제 Chromium 도우미 열기·닫기 9회와 단일 port/pending/preview/input 정리, worker 수 불변, 강제 GC 후 JS heap delta 8MiB 상한 추가. CDP renderer heap은 전체 WASM/GPU나 실제 사용자의 메모리 소비량을 뜻하지 않는다. 실제 편집 작업의 메모리 증가와 UI 도우미의 추가 비용을 구분한다.
## 2026-12-21 07:20 KST — 도우미 장시간 검사 중단 후속
- 운영 main 5d839ab20e22945dd473c71b79f148bdc9ce209f #50636106283 attempt 2 전체 성공(00:03 KST), 운영 UI 전수 5폭 성공. 뉴스 갱신도 성공. PR #27 후보 6a7a637 #50640172178은 단위/7종 소스/빌드 성공, 첫 명시 WebGL2 검사에서 Photo/PDF/Vector/Film/Light/Design 6종 도우미 실제 기능·9회 수명주기 통과(JS heap delta 21,240~61,020 bytes), EffectCraft 기존 가져오기·편집·프로젝트 저장 성공 직후 추가 로그 없이 약 6시간 대기 후 취소. 정확한 대기 API는 미확정. 파서 20,000회 49ms, 100,000회 GC heap delta -3,080 bytes(해당 CI 실측, 전체 WASM/GPU 누수 증명 아님).
- 도우미 전체 acceptance 180초, EffectCraft inspect 직접 probe 20초, 실제 단계 로그 추가; 기존 명시/일반/부하 audit step 각각 20분 제한. 타임아웃을 성공으로 취급하지 않으며 실제 편집기 동작/개인정보/누수 검사 유지. 새 후보 CI 및 배포 전 완료 금지.

## 2026-12-21 — EffectCraft GPU 장치 소실 진단
- 후보 591fc93 #50687998049: 단위/7종 소스/빌드/대표 UI/5폭 1,335 캡처 모두 정상(전수 오류·findings 0). 명시 WebGL2 audit에서 나머지 6종 도우미 성공, EffectCraft 실제 가져오기·편집·저장 성공 직후 도우미 context 15초 대기 및 직접 선택 조회 20초 timeout. artifact 17391083271의 effectcraft-failure.png 실제 시각 확인: upstream 'The graphics device was lost', 'GPU device lost (Destroyed): Device was destroyed.' 및 Save Project/Reload 안내 표시. 원본 고정 c9339144의 apps/effectcraft-web/src/api.rs는 request를 큐에 넣고 repaint, 프레임마다 poll_replies로 Promise를 완료함. GPU 소실 후 응답 불가와 일치하지만 장치 소실의 원인 미확정.
- 동일한 Chromium 렌더러/기존 실제 파일·도우미 기능·메모리 검사 유지, EffectCraft 시작 전 기존 Chromium 프로세스 종료 및 새 프로세스 시작(이전 6종과 GPU 프로세스 격리). 도우미 context 직후 GPU 소실 화면 및 ready 상태를 명시 검사하여 조기 실패. 장치 소실 재현 여부 검증 필요; 이 변경은 진단/격리이지 제품 GPU 결함 해결 증명이 아님. 실제 작업 자동 재실행/자동 reload 금지. 운영 main은 정상, PR #27 병합 보류.

## 2026-12-21 — EffectCraft 재현 후 작업 영역 개선 및 분리 진단
- 199a4ee #50690679647에서 새 Chromium/GPU 프로세스에서도 EffectCraft 파일 저장 직후 도우미 context 15초 timeout, 장치 소실 화면 재현. 나머지 6종 및 1,335 전수 캡처 오류·findings 0. artifact 17392560928 실제 화면에서 도우미가 편집기를 약 350px 아래로 밀고 GPU device lost (Destroyed) 표시 확인. 다른 편집기의 GPU 공유만으로는 설명되지 않음. 운영 정기 #50690619958은 768px 배경 제거 리소스 HTTP 503 1건 이후 attempt 2 성공.
- 도우미를 편집기 상단 오른쪽의 제한 높이 오버레이로 변경하여 캔버스 배치/크기 유지(전체 화면 포함); 자동 acceptance에서 열기 전후 iframe 문서 좌표/크기 1px 허용 검증. EffectCraft 저장 후 도우미 열기 이전 직접 inspect 및 장치 소실 확인을 별도 phase로 추가, GPUDevice.destroy 호출이 있다면 검사 전용 stack 로그 기록(실제 호출 동작 유지). 장치 소실 원인 및 이 UI 변경의 효과는 새 후보 검증 전 미확정. 기존 자동 명령, 오프라인 실제 작업 및 메모리 검증을 축소하지 않음. PR #27 병합 보류.

## 2026-12-21 08:29 KST — EffectCraft 포커스/메시지 구간 분리
- #50692715262 (5728304): 기존 6종 도우미 성공, EffectCraft 실제 가져오기/저장과 도우미 열기 전 직접 inspect 성공, 오버레이 열기 전후 iframe 문서 위치·크기 안정 확인, 이후 GPU 장치 소실 재현. 명시적 GPUDevice.destroy 호출 추적 로그 미출력. 1,335 전수 캡처 오류·findings 0, 운영 정기 재검사 성공. GPU 소실의 근본 원인 미확정.
- EffectCraft 도우미는 열 때 자동 상태 조회 대신 기존 '선택 상태 확인' 버튼을 사용하도록 변경(다른 6종 유지). 자동 명령 지원 제거하지 않음. 도우미 오픈·포커스 이동만 수행한 상태에서 직접 inspect 후 실제 메시지 채널 context 요청을 별도 검증, 반복 9회에도 context 성공 요구. 소실 UI가 이미 존재하면 bridge 상태 조회·명령을 거부하고 저장 안내 및 자동 재실행 금지. 대기 중 장치가 소실되면 기존 15초 제한 적용. 새 CI 성공 전 근본 해결로 기록 금지. 운영 병합하지 않음.

## 2026-12-21 — EffectCraft 메시지 작업 분리
- 후보 adf98ce #50695159170 실패: 파일 저장, 도우미 열기 전·후 직접 inspect 및 위치/크기 검증 정상, 명시 context 메시지 직후 GPU device lost 재현. 전수 1,335 캡처 오류·findings 0. 12/21 운영 뉴스 갱신/품질 정상. 근본 원인 미확정.
- EffectCraft에 한해 검증된 context/execute 요청은 MessagePort 콜백 안에서 곧바로 native API 호출하지 않고 다음 requestAnimationFrame 한 번을 기다린 뒤 실행. 포트 해제 시 대기 프레임 취소, 활성 포트 재확인, 명령 검증/응답 최소화/15초 제한/자동 재실행 금지 유지. 잘못된 명령은 프레임을 예약하지 않음. 다른 편집기 경로 유지. 테스트에서 transport-only 잘못된 명령 응답 및 직접 inspect를 실제 context 앞에 추가해 handshake와 API 실행 분리; mock 단위 테스트는 프레임 예약/취소와 무작업 요청 검증. GPU 소실 원인 및 수정 효과는 새 실제 브라우저 CI에서 확인해야 하며 기존 자동 명령 및 파일 검사 축소하지 않음. 운영 병합 보류.

## 2026-12-21 21:12 KST 이후 — 실패 범위 재검토 및 검사 누락 보완
- 후보 86c5571 #50771478678: 188/188 단위, 6종 도우미, 1,335 전수 캡처 오류·findings 0. EffectCraft 파일 저장 및 열기 전 inspect 성공, 패널 위치/크기 정상, 메시지 연결 이전 직접 inspect 20초 초과. 메시지 자체로 원인 확정 불가. 운영 #50795608416은 기존 7종 실제 작업 및 privacy 성공이나 기존 EffectCraft 검사는 저장 직후 종료해 지속 편집 여부를 증명하지 않았음. 운영 정상 범위는 해당 검사 기준.
- 확인된 연결 종료 경쟁 조건 수정: native preflight await 뒤 활성 포트 재확인, 이미 종료된 포트의 mutation 시작 방지. EffectCraft 요청 중 upstream device-lost DOM 발생 시 MutationObserver 한 개로 즉시 최소 오류 응답 및 port 해제, observer/예약 프레임 정리; 진행 중인 native 작업 취소 또는 GPU 자체 복구를 보장하지 않음. 강제 textarea focus 제거(키보드 탭/직접 선택 유지), 초기/종료 상태 데이터 초기화. 종료 경합 및 장치 소실 mock 테스트 추가. 자동 명령 지원 범위 유지.
- 실제 EffectCraft 기존/후보 공통 검사 강화: 프로젝트 저장 이후 2개 화면 프레임, active composition/selection 조회, undo/redo 및 추가 상태 조회까지 통과해야 성공. 각 직접 API 20초 제한. 기본 렌더러/부하/5프로필 검사는 첫 privacy 실패에도 의존 설치 및 빌드 성공 시 별도로 실행; 실패를 무시하거나 병합 게이트 완화하지 않음. 새 CI와 실제 운영 검증 전 근본 원인 해결 주장 금지. PR #27 병합 보류.

## 2026-12-21 22:40 KST — EffectCraft 원본 설정 불일치 확인 및 호환 렌더러 후보
- c7b6dfb #50808620286 첫 privacy/일반/부하 모두 실패, 5브라우저 회귀 성공(확인 시 상세 마지막 로그 공개 전). 원본 c9339144 apps/effectcraft-web/src/app.rs의 query_value("storage"), query_flag("noworkers"), query_flag("nogpuworkers"), 기본 frameworkers 2 확인. 기존 wrapper의 store=memory/workers=0은 EffectCraft가 읽지 않는 옵션이었음(실제 소스 확인). 원본 docs/web.md도 WebGL2/CPU fallback 및 해당 플래그 명시. 따라서 메모리 전용/worker 비활성 의도와 실행 설정 사이 확실한 결함 존재. GPU 소실의 단일 인과관계는 아직 재현 비교 미완료. 외부 이슈 #1590의 Chrome WebGPU watchdog/컴파일 부하 사례는 다른 환경 및 다른 loss reason으로 참고만 함; #225는 의도적 장치 파괴 재현임.
- EffectCraft 실제 upstream 옵션 storage=memory/noworkers/nogpuworkers 적용. 나머지 편집기 변경 없음. 원본 고정 blob 444b8c0...의 WebOptions 기본 생성 지점에 webgl 플래그가 있을 때 eframe WgpuSetup CreateNew의 instance_descriptor.backends=GL 지정(원본 eframe b9770908 web_painter_wgpu.rs의 동일 API 확인). 기존 하드웨어 판별 사용, software/미확인 WebGPU는 WebGL2 호환으로 실행, 실제 하드웨어는 WebGPU 기본. 수동 호환 버튼도 지원. 단순 검사에서 GPU를 숨기거나 실패를 제외하지 않음. 효과 엔진 GPU 가속은 WebGL2에서 CPU fallback(성능 차이 가능, noworkers는 백그라운드 작업을 줄임; 영상 출력 등 모든 기능 완전성 검증 별도). 실제 backend/storage/frameWorkers 확인 및 저장 이후 sustained edit/도우미 모든 검사 필수. 기존 운영 baseline에는 이전 호환 버튼/옵션이 없음을 구분, actual runtime info 로그 유지. 소스 원문 고정 SHA와 정확한 패치 context 일치 확인 및 단위 테스트 추가. 로컬 Chromium은 localhost 접근이 ERR_BLOCKED_BY_ADMINISTRATOR로 차단돼 실제 A/B 실행 불가. 새 후보 CI 빌드 및 브라우저 검증 전 GPU 원인 해결/운영 배포 주장 금지. PR #27 운영 병합 보류.
