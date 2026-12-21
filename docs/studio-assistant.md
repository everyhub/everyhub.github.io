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
