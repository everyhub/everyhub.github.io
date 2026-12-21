# EveryHub 작업 인수인계

최종 기록: 2026-12-21 KST (UTC+9). 최신 상태는 문서 하단의 2026-12-21 기록 참조. 작업 교대 시 GitHub 실제 상태 재확인 필수.

## 최초 기록 당시 운영 및 순서 (과거 이력)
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


## 2026-12-21 운영 재검증 및 뉴스 배포 누락 수정 후보
- main `5d839ab20e22945dd473c71b79f148bdc9ce209f` (#26) [배포 50636106283](https://github.com/everyhub/everyhub.github.io/actions/runs/50636106283) 성공. 7종 스튜디오 소스, 기능 16,780건, 레이아웃 1,988건, 대표 화면 56개 및 전수 캡처 1,335개 통과. 이전 320px 오류 20건은 최신 운영에서 267/267, 오류 및 findings 0으로 해결.
- [운영 상세 50690619958](https://github.com/everyhub/everyhub.github.io/actions/runs/50690619958) 5폭 1,335개 오류/findings 0. [품질 50696200208](https://github.com/everyhub/everyhub.github.io/actions/runs/50696200208) 배포 SHA 일치, 12화면 lab 검사 및 5개 프로필 성공, npm 취약점 0. [개인정보/성능 50795608416](https://github.com/everyhub/everyhub.github.io/actions/runs/50795608416) 성공. CSP 차단 canary는 의도된 검사이며 전송 0; LightCraft focus 권한 경고는 기능 실패로 확인되지 않음. 실제 GPU/물리 기기 및 필드 CWV는 미검증.
- 뉴스 갱신 50660597449, 50682466225, 50702738316, [50743463278](https://github.com/everyhub/everyhub.github.io/actions/runs/50743463278): 준비/빌드 성공, 캐시 재사용으로 studio-source 생략, deploy 역시 생략. 최신 build 로그는 뉴스 재생성, 브라우저 82건 성공 및 Pages artifact 업로드를 확인. build.mjs 재사용 분기는 publish=true를 기록. deploy의 암묵적 success() 의존성 전파가 원인 후보.
- 수정 브랜치 `fix/news-deploy-skip-20261221` 커밋 `359b6a220dbd83546d5714ee1e8bda20f8a06d3f`: deploy 조건에 !cancelled() 및 build.result == success 명시, PR 제외와 publish 조건 유지. 뉴스 게시 요청 시 deploy 성공을 강제 확인하는 job 추가. 기존 검사/권한 정책 유지. 신규 CI 통과 및 병합 후 일반 배포와 캐시 재사용 뉴스 배포의 실제 성공 확인 전 해결 완료 처리 금지. 기존 운영 유지.
