import { auditItems, sharedWishTree, unconfirmed } from './admin-audit-items.mjs';

// Times are KST; when unavailable, use the nearest known milestone.
const requests = [
  { time: "2026-12-18 23:47", id: "background-removal-performance-2026-12-18", request: "누끼 처리 속도와 경계 품질 개선, 사진 외부 전송 및 학습 금지", status: "부분", reflection: "빠른 일반 모델, 정밀 보정 미리보기와 결과 재사용, 색상 경계 보정, 오프라인 준비를 추가했습니다. 외부 앱 공유를 제거하고 브라우저에서 추론만 수행합니다. 로컬 Chromium·Firefox·WebKit에서 오프라인 정밀 보정과 PNG 저장까지 HTTP 요청 0건을 확인했습니다.", reason: "배포 후 운영 주소의 오프라인 처리와 저장을 확인합니다.", links: ["https://everyhub.github.io/tools/background-removal/", "https://github.com/xuebinqin/U-2-Net/issues/208"] },
  { time: "2026-12-18 22:10", id: "adsense-review-followup-2026-12-18", request: "애드센스 심사 통지 후 전체 콘텐츠 보완", status: "부분", reflection: "기존 도구 32곳의 이용 예시·결과 확인 방법, 놀이 9곳과 홈의 활용 안내, 정책 안내의 저장 및 호스팅 정보 보강. 광고 스크립트 자동 삽입 경로를 제거하고 국민연금의 2027년 상반기 공식 고시 출처를 추가했습니다. 로컬 단위 테스트 152건과 Windows의 필수 5개 브라우저 프로필 감사를 통과했습니다.", reason: "변경 사항의 운영 배포 및 확인, AdSense 재검토 결과와 실제 검색 성과는 별도 확인이 필요합니다.", links: ["https://support.google.com/adsense/answer/7584263", "https://support.google.com/adsense/answer/10502938", "https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000274228"] },
  {
    time: "2026-12-07 09:13", id: "daily-feature-review-2026-12-07-morning",
    request: "자동 기능 점검(12월 7일 09:13 예약)", status: "부분",
    reflection: "추가 없음. 최근 한국 검색 수요 집계에 접근하지 못했고 보리·밀 정부보급종 추가 공급 도구는 너무 좁음으로 제외했습니다. 기존 PDF 페이지 추출에서는 파일 첫 장 기준과 중복 페이지 처리 방식을 입력란에 안내합니다. 추출 로직은 그대로입니다. 필수 검사, Pages 배포, 운영 PDF 동작과 관리 기록을 확인했습니다. 09:39 KST 확인 시 최신 성공 뉴스 예약(07:54 KST)이 직전 30분 밖이어서 수동 보완했습니다. 뉴스 Chromium 감사와 배포가 성공했고 운영 뉴스 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "검색 집계·PDF 및 QR 공식 원문 일부·뉴스 원본 빌드 로그는 접근 불가입니다. 뉴스 수집 결과는 Actions 빌드 주석과 운영 스냅샷에서 확인했습니다.",
    links: ["https://trends.google.com/trends/explore?date=2026-11-06%202026-12-06&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EC%B6%94%EC%B6%9C,QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792477", "https://everyhub.github.io/tools/pdf-split/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47722814956", "https://github.com/everyhub/everyhub.github.io/actions/runs/47712973376", "https://github.com/everyhub/everyhub.github.io/actions/runs/47723876341"],
  },
  { time: "2026-12-06 12:39", id: "homepage-privacy-notice", request: "메인 화면 맨 아래에만 정책 안내 링크 추가", status: "완료", reflection: "사용자 요청으로 한 페이지에 입력값 처리, 광고와 쿠키, 시행일만 안내합니다. 링크는 메인 하단에만 두고 확인 버튼이나 팝업을 넣지 않았습니다.", links: ["https://everyhub.github.io/"] },
  { time: "2026-12-06 11:25", id: "adsense-content-quality", request: "애드센스 ‘가치가 별로 없는 콘텐츠’ 조치", status: "부분", reflection: "숫자별 상세 주소 140개와 뉴스 5개는 유지하되 검색 색인 대상과 XML 사이트맵에서 제외하고, 대표 계산기 10곳에 공식 기준과 단계별 풀이 예시를 추가했습니다.", reason: "사이트 검토 결과와 실제 이용자 관심은 운영 배포와 별개이며 아직 확인하지 못했습니다.", links: ["https://support.google.com/adsense/answer/12176698", "https://everyhub.github.io/sitemap.xml", "https://everyhub.github.io/tools/electricity-bill/"] },
  { time: "2026-11-24 22:04", id: "business-model", request: "기존 프로젝트 무관하게 자동화 수익형 모델을 고민해서 알려줘", status: "완료", reflection: "아이디어 비교 후 별도 정적 정보·도구 허브를 선택했습니다. 수익이나 광고 승인을 보장하지 않습니다.", links: ["https://everyhub.github.io/","https://github.com/everyhub/everyhub.github.io/blob/main/README.md"] },
  { time: "2026-11-24 22:04", id: "search-visibility", request: "국내에서 사용자들이 네이버나 구글 검색을 활용할텐데 거기 노출될거라고 보는지", status: "부분", reflection: "검색 요건과 한계를 안내했습니다. 운영 사이트의 인증 태그·canonical·구조화 데이터·사이트맵을 확인했습니다.", reason: "검색 서비스의 실제 색인·순위·노출 수는 공개 사이트에서 확인할 수 없습니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/sitemap.xml","https://search.google.com/search-console/","https://searchadvisor.naver.com/"] },
  { time: "2026-11-24 22:04", id: "pages-start", request: "그럼 깃허브 페이지 기준으로 진행해봐", status: "완료", reflection: "정적 사이트와 GitHub Pages 배포를 확인했습니다.", links: ["https://everyhub.github.io/","https://github.com/everyhub/everyhub.github.io/actions/workflows/pages.yml"] },
  { time: "2026-11-24 22:29", id: "anonymous-title", request: "페이지 이름 변경해줘 이름 안들어가고 좀 깔끔하게 (앞으로도 유지)", status: "완료", reflection: "개인이 아닌 에브리허브 브랜드를 제목·헤더·공유 정보에 사용합니다.", links: ["https://everyhub.github.io/"] },
  { time: "2026-11-24 22:29", id: "official-materials", request: "최신 상태 맞는지 확인 되어야 하고 공식 자료만 사용해서 유입 가능한 형태를 다 자연스럽게 탭별로 모아서 이것저것 다 추가해줘", status: "부분", reflection: "급여·근로·복지·주거 등 분야를 나누고 계산기와 정보 페이지에 기관 출처와 적용 기준을 안내합니다.", reason: "미확정 연도별 공식 값은 임의 산정하지 않으며 앞으로의 공고까지 자동 반영하지는 않습니다.", links: ["https://everyhub.github.io/sitemap/","https://everyhub.github.io/tools/minimum-wage/","https://everyhub.github.io/tools/public-rent-conversion/","https://everyhub.github.io/info/yearly-rates/"] },
  { time: "2026-11-24 22:29", id: "organization-choice", request: "무료: 이름 없는 GitHub 조직(예: paycalc-kr)을 내가 만들고 저장소를 이전할게", status: "완료", reflection: "예시 이름 대신 사용자가 선택한 everyhub 조직과 루트 사이트를 사용합니다.", links: ["https://github.com/everyhub","https://everyhub.github.io/"] },
  { time: "2026-11-24 22:29", id: "organization-url", request: "https://github.com/everyhub", status: "완료", reflection: "지정한 조직과 현재 배포 저장소가 일치합니다.", links: ["https://github.com/everyhub","https://github.com/everyhub/everyhub.github.io"] },
  { time: "2026-11-24 22:29", id: "rename-request", request: "해줘", status: "완료", reflection: "관리자 작업 안내 후 사용자 변경을 반영하여 조직 루트 주소에 배포했습니다.", links: ["https://everyhub.github.io/","https://github.com/everyhub/everyhub.github.io/actions/runs/45403381289"] },
  { time: "2026-11-24 22:29", id: "rename-confirmed", request: "해뒀음", status: "완료", reflection: "저장소 이름 변경 결과와 운영 주소를 확인했습니다.", links: ["https://github.com/everyhub/everyhub.github.io","https://everyhub.github.io/"] },
  { time: "2026-11-24 22:29", id: "github-instructions", request: "방법 자세히 알려줘", status: "완료", reflection: "조직 GitHub 연동·저장소 선택 방법을 답변했고, 이후 승인된 토큰을 이용한 배포 방법도 문서화했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/blob/main/README.md","https://app.devin.ai/settings/integrations/github"] },
  { time: "2026-11-24 22:29", id: "integration-confirmed", request: "완료", status: "부분", reflection: "사용자의 앱 설치 완료 알림을 받았으나 당시 앱 연결로 쓰기가 되지 않아 승인된 토큰 경로로 운영 배포를 완료했습니다.", reason: "당시 앱 자체의 조직 쓰기 권한은 검증되지 않았습니다. 현재 사이트 배포에는 더 이상 막힘이 없습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45403381289","https://everyhub.github.io/"] },
  { time: "2026-11-24 22:29", id: "token-choice", request: "2번", status: "완료", reflection: "승인된 토큰 방식으로 푸시·배포했고 토큰 값은 문서와 운영 사이트에 포함하지 않습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45403381289","https://github.com/everyhub/everyhub.github.io/blob/main/README.md"] },
  { time: "2026-11-24 22:30", id: "site-verification", request: "사이트 소유확인", status: "완료", reflection: "사용자가 제공한 구글·네이버 소유권 확인 태그가 운영 HTML에 존재합니다.", links: ["https://everyhub.github.io/"] },
  { time: "2026-11-24 22:31", id: "after-verification", request: "소유확인 누름 그럼 끝?", status: "완료", reflection: "소유 확인과 별도로 사이트맵 제출 및 색인 확인이 필요하다고 안내했습니다.", links: ["https://everyhub.github.io/sitemap.xml","https://search.google.com/search-console/","https://searchadvisor.naver.com/"] },
  { time: "2026-11-24 22:32", id: "sitemap-submitted", request: "했음", status: "미확인", reflection: "사용자가 제출했다고 알렸으며 공개 XML 사이트맵이 응답합니다.", reason: "계정 전용 제출 처리 결과와 실제 색인 상태는 확인할 수 없습니다.", links: ["https://everyhub.github.io/sitemap.xml","https://search.google.com/search-console/","https://searchadvisor.naver.com/"] },
  { time: "2026-11-24 22:51", id: "year-2027", request: "최신화 반영해주고 27년포함 (공식문서 기준이어야함)", status: "부분", reflection: "공식 발표가 확인된 2027년 최저임금·보험료율·기준 중위소득을 표시하고 미확정 항목을 구분합니다.", reason: "구직급여 상한·일부 보험 상하한·산재 요율·간이세액표는 적용 가능한 공식 원문 확인 전까지 미반영합니다.", links: ["https://everyhub.github.io/info/yearly-rates/","https://everyhub.github.io/tools/insurance-rates/","https://everyhub.github.io/tools/unemployment-pay/","https://everyhub.github.io/median-income/2027/4/"] },
  { time: "2026-11-24 22:51", id: "korean-wording", request: "단어들이 어색한곳은 없는지 전체적으로 확인 해주고", status: "완료", reflection: "영역 이름과 설명을 한국어의 일관된 용어로 정리하고 운영 페이지의 주요 제목·안내를 대조했습니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/sitemap/","https://everyhub.github.io/info/yearly-rates/"] },
  { time: "2026-11-24 22:51", id: "panel-and-content", request: "탭을 좌측 패널처럼 볼수있도록 사이트맵처럼해서 이런 연봉계산 외 유입이 될만한거 이것저것 많이 공식적인거 가져다가 많이많이 넣어줘", status: "완료", reflection: "분야별 왼쪽 탐색과 세금·복지·주거·노동·생활 정보 및 도구를 제공합니다.", links: ["https://everyhub.github.io/sitemap/","https://everyhub.github.io/housing/","https://everyhub.github.io/hours/","https://everyhub.github.io/info/","https://everyhub.github.io/tools/"] },
  { time: "2026-11-24 22:59", id: "maintain-readme", request: "리드미도 최신화 해주고 (다른 ai도 그 리드미 읽고 바로 이어서 작업 가능하도록 항상 업데이트)", status: "완료", reflection: "작업 구조·검증·권한·배포·예약 운영을 README에 문서화했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/blob/main/README.md"] },
  { time: "2026-11-24 22:59", id: "news-categories", request: "뉴스 페이지 (국내,국외) IT(요즘 AI등 모델이나 이슈 많을테니), 핫이슈 등", status: "완료", reflection: "국내 IT·해외 IT·AI·핫이슈 피드별 페이지와 출처를 공개했습니다.", links: ["https://everyhub.github.io/news/korea/","https://everyhub.github.io/news/world/","https://everyhub.github.io/news/ai/","https://everyhub.github.io/news/trending/"] },
  { time: "2026-11-24 22:59", id: "news-cadence", request: "별도 10분정도? 추천하는 주기로 업데이트 하는 페이지도 있으면 좋겠고", status: "부분", reflection: "첫 Refresh news 예약 실행은 2026-11-25 09:04 KST에 시작해 빌드와 Pages 배포에 성공했습니다.", reason: "성공한 예약 실행 1건을 확인했습니다. 이후에도 30분 주기로 계속 실행되는지는 미확인입니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/workflows/news.yml","https://github.com/everyhub/everyhub.github.io/actions/runs/45515165966","https://everyhub.github.io/news/"] },
  { time: "2026-11-24 22:59", id: "non-calculators", request: "계산이 아니더라도 뭔가 유입 될만한것들이 있다면 별도 사이트맵 탭 을 두고 추가", status: "완료", reflection: "생활 정보와 사진·문서·글쓰기 도구를 분야별로 추가하고 HTML 사이트맵을 제공합니다.", links: ["https://everyhub.github.io/sitemap/","https://everyhub.github.io/info/","https://everyhub.github.io/tools/"] },
  { time: "2026-11-24 23:06", id: "background-tool", request: "누끼 프로젝트에서 하던것도 별도 툴 탭 같은식으로 거기에 추가해주고 별도로 있으면 좋을만한것도 추가해줘", status: "완료", reflection: "브라우저 누끼 편집기와 이미지·텍스트·날짜 도구를 도구 허브에 제공합니다.", links: ["https://everyhub.github.io/tools/background-removal/","https://everyhub.github.io/tools/image-pdf/","https://everyhub.github.io/tools/"] },
  { time: "2026-11-24 23:06", id: "shortcut-home", request: "기본 메인페이지로 버튼형태도 좋으니 한눈에 바로가기 형태의 페이지도 있으면 좋을듯함", status: "완료", reflection: "홈을 분야별 바로가기 카드·검색 화면으로 구성했습니다.", links: ["https://everyhub.github.io/#shortcuts"] },
  { time: "2026-11-24 23:06", id: "old-home-name", request: "메인페이지 [일과 급여](https://everyhub.github.io/) 이거 이름좀 어떻게 해봐", status: "완료", reflection: "홈 제목과 서비스 표기를 새 브랜드로 바꿨습니다.", links: ["https://everyhub.github.io/"] },
  { time: "2026-11-24 23:06", id: "chosen-brand", request: "에브리허브 (EveryHub) — 주소와 일치, 추천", status: "완료", reflection: "표기와 운영 주소를 에브리허브로 통일했습니다.", links: ["https://everyhub.github.io/"] },
  { time: "2026-11-24 23:17", id: "housing-tools", request: "전세·보증금 월세 전환 한도 계산기 이건 lh sh 등 전환보증도 넣는걸로하자 유입있을듯 이런거처럼 좀 고민해줘봐", status: "완료", reflection: "민간 전월세·LH 국민임대/행복주택·SH 공고 예시 및 보증·대출·취득·중개·청약·갱신 도구를 제공합니다. 공식 근거가 없는 SGI 자동요율 등은 범위 밖입니다.", links: ["https://everyhub.github.io/housing/","https://everyhub.github.io/tools/rent-conversion/","https://everyhub.github.io/tools/public-rent-conversion/"] },
  { time: "2026-11-24 23:21", id: "compact-nav", request: "사이트맵이나 탭은 좀 줄여봐 너무 보기 힘듬", status: "완료", reflection: "메뉴와 HTML 사이트맵을 8개 분야로 압축했습니다. 금액별 페이지는 상세 바로보기와 XML 사이트맵에 유지합니다.", links: ["https://everyhub.github.io/sitemap/","https://everyhub.github.io/sitemap.xml","https://everyhub.github.io/tools/salary-calculator/#salary-index"] },
  { time: "2026-11-24 23:24", id: "github-permission", request: "깃허브 퍼미션 업데이트는 해뒀음", status: "완료", reflection: "후속 푸시와 수동 워크플로 실행 권한이 동작했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45413563090","https://github.com/everyhub/everyhub.github.io/actions/runs/45426475348"] },
  { time: "2026-11-24 23:30", id: "writing-tools", request: "글자수 계산기 같은게 있으면 좋지 않을까 싶음 툴에 이런거 좀 고민해봐 더없을지", status: "완료", reflection: "글자·UTF-8 바이트, 자소서 목표값과 텍스트·PDF·이미지·시간·생활·개발 도구를 추가했습니다. 근거가 없는 서비스별 글자 가중치는 포함하지 않습니다.", links: ["https://everyhub.github.io/tools/character-count/","https://everyhub.github.io/tools/"] },
  { time: "2026-11-24 23:35", id: "sidebar-redesign", request: "좌측 메뉴탭도 좀 보기 편하게 바꿔주고", status: "완료", reflection: "분야 아이콘·활성 상태·접기·펼치기·모바일 메뉴를 확인했습니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/tools/age/"] },
  { time: "2026-11-24 23:35", id: "header-home", request: "우측상단 사이트맵보다는 메인 페이지로 가는걸로 보여주는게 더 나을듯함", status: "완료", reflection: "헤더는 홈, 사이트맵은 메뉴 하단과 푸터에 있습니다.", links: ["https://everyhub.github.io/tools/age/","https://everyhub.github.io/sitemap/"] },
  { time: "2026-11-24 23:36", id: "salary-removed", request: "메인 페이지에서 바로가기만 있는것도 좋을거 같은데 내 연봉 계산하기 이게 같이 포함되어 나오고있음", status: "완료", reflection: "홈 입력 폼을 제거하고 옛 쿼리·해시 링크는 전용 계산기로 연결합니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/?salary=4000#calculator","https://everyhub.github.io/tools/salary-calculator/"] },
  { time: "2026-11-24 23:37", id: "standalone-admin", request: "별도로 요청사항은 어떤게 있었고 어떻게 반영했고 타임라인 볼수있는 지금 에브리허브와 연결되지않은 어드민같은 페이지 하나 놔줘", status: "완료", reflection: "이 타임라인은 메뉴·사이트맵에서 연결하지 않고 noindex 처리합니다. 인증으로 보호되는 페이지는 아닙니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://everyhub.github.io/sitemap.xml"] },
  { time: "2026-11-24 23:45", id: "visitor-count", request: "페이지 접속자수도 알수잇는지? 그 관리페이지에서", status: "제외", reflection: "사이트에는 방문자 집계를 연결하지 않았습니다.", reason: "개인정보·동의·운영 정책과 집계 방식이 승인되지 않았습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://github.com/everyhub/everyhub.github.io/blob/main/README.md"] },
  { time: "2026-11-24 23:45", id: "all-chip", request: "각 바로가기마다 전체보기는 카드 우측상단에 작게? 좀 다른 느낌으로 있는게 좋지 않을까 싶은데", status: "완료", reflection: "8개 카드 오른쪽 위에 전체 → 링크가 있습니다.", links: ["https://everyhub.github.io/#shortcuts"] },
  { time: "2026-11-24 23:45", id: "convenience", request: "이런 사소한 편의성도 좀 고려해보고 전체적으로 좀 해줘", status: "완료", reflection: "빠른 검색, 최근 도구, 복사·초기화, 금액 표시, 맨 위로와 키보드·모바일 탐색을 추가했습니다.", links: ["https://everyhub.github.io/#shortcuts","https://everyhub.github.io/tools/salary-calculator/","https://everyhub.github.io/tools/character-count/"] },
  { time: "2026-11-24 23:48", id: "geek-news", request: "뉴스는 좀 더 긱뉴스든 이런게 더 낫지않을까 싶은데 좀 고민좀해보고 반영해봐", status: "완료", reflection: "긱뉴스를 앞에 배치하고 출처 필터와 토스·GitHub Changelog·LY·Google DeepMind를 추가했습니다. NASA는 제외했습니다.", links: ["https://everyhub.github.io/news/korea/","https://everyhub.github.io/news/world/","https://everyhub.github.io/news/ai/","https://everyhub.github.io/news/trending/"] },
  { time: "2026-11-24 23:53", id: "date-four-digit", request: "만 나이 계산기 연도 6자리가 들어가는데 4자리만 있는게 맞지않나", status: "완료", reflection: "도구가 지원하는 연도 범위를 적용하고 여섯 자리 연도의 계산 제출을 거부합니다.", links: ["https://everyhub.github.io/tools/age/","https://everyhub.github.io/tools/date-difference/"] },
  { time: "2026-11-24 23:53", id: "quality-privacy", request: "기능 추가할땐 버그가 없는지 외부 정보 전송은 없는지 잘 파악해서좀해 지금 있는것들도 한번 싹 훑어놔주고", status: "완료", reflection: "운영 템플릿에서 비정상 입력·브라우저 오류·네트워크를 점검했습니다. 합성 자료만 사용하고 도구의 외부 요청·폼 전송을 차단합니다.", links: ["https://everyhub.github.io/tools/","https://everyhub.github.io/tools/background-removal/","https://github.com/everyhub/everyhub.github.io/blob/main/audit.mjs"] },
  { time: "2026-11-24 23:59", id: "holiday-calendar", request: "2026년 공휴일·연휴 이런건 달력표시도 같이 있으면 보기 좋지 않겠니?", status: "완료", reflection: "2026·2027년 12개월 달력·연휴·대체공휴일·연도 전환과 목록을 제공합니다.", links: ["https://everyhub.github.io/info/holidays/2026/","https://everyhub.github.io/info/holidays/2027/"] },
  { time: "2026-11-24 23:59", id: "info-visuals", request: "이런 편의성좀 잘 챙겨 다른거 할때도", status: "완료", reflection: "세금 일정은 타임라인, 연도별 요율은 작은 화면에도 맞는 표로 표시합니다.", links: ["https://everyhub.github.io/info/tax-calendar/","https://everyhub.github.io/info/yearly-rates/"] },
  { time: "2026-11-25 00:02", id: "original-images", request: "에브리허브에 맞는 저작권없는 이미지를 좀 괜찮은느낌으로 만들고 반영시켜줘", status: "완료", reflection: "직접 제작한 CC0 SVG, 앱 아이콘, 소셜 공유 이미지와 홈 일러스트를 반영했습니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/assets/brand/hero.svg","https://github.com/everyhub/everyhub.github.io/blob/main/src/brand/LICENSE.txt"] },
  { time: "2026-11-25 00:07", id: "fuzzy-search", request: "바로가기 검색은 비슷한거 찾기 안되나? 예를들면 나이 치면 비슷한게 나와야하고 집 치면 관련 나오게?", status: "완료", reflection: "나이·집 같은 관련어, 초성·한 글자 오타와 키보드 검색을 확인했습니다.", links: ["https://everyhub.github.io/#shortcuts"] },
  { time: "2026-11-25 00:09", id: "search-release", request: "Commit+push the search change, verify deploy.", status: "완료", reflection: "검색 커밋 0aa3dbe 배포와 운영 검색을 확인했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45422534123","https://everyhub.github.io/#shortcuts"] },
  { time: "2026-11-25 00:09", id: "previous-briefs", request: "report concisely the status of each earlier brief this handoff (with commit/run)", status: "완료", reflection: "이전 요청의 기능별 배포를 별도 답변으로 제공했고 이 표에 최신 검증 근거를 연결했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions","https://everyhub.github.io/ops-7f3a9c2d/"] },
  { time: "2026-11-25 00:09", id: "schedule-recheck", request: "Re-check schedule runs.", status: "완료", reflection: "수동 실행의 배포 건너뛰기와 별도로, 2026-11-25 09:04 KST에 시작한 실제 뉴스 예약 실행의 빌드·배포 성공을 확인했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45426026991","https://github.com/everyhub/everyhub.github.io/actions/runs/45515165966"] },
  { time: "2026-11-25 00:13", id: "admin-address", request: "관리페이지 주소 줘 반영한사항들 모아보는", status: "완료", reflection: "운영 관리 페이지 주소를 제공하고 응답을 확인했습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/"] },
  { time: "2026-11-25 00:13", id: "leftover-link", request: "메인 페이지에 이건 왜 계속 있는지? [연봉 실수령액 계산기와 공식 계산 기준 보기]", status: "완료", reflection: "독립 연봉 안내 링크를 제거했습니다. 카드와 전용 계산기는 유지합니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/tools/salary-calculator/","https://github.com/everyhub/everyhub.github.io/commit/3a9b437"] },
  { time: "2026-11-25 00:15", id: "truthful-status", request: "내가 요청한것들 다 반영되었는지 전체적으로 다시 훑어봐 점검 (프로그레스 실패인데 왜 종료처리 되는건지 이런건 다시 봐야하지 않니? 전체적으로)", status: "완료", reflection: "미검증 예약·색인은 완료로 처리하지 않고 과거 배포 실패 기록을 현재 상태와 구분합니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://github.com/everyhub/everyhub.github.io/actions"] },
  { time: "2026-11-25 00:15", id: "site-layout", request: "페이지 배치가 안맞잖아 좀 잘 반영시켜봐 줄바꿈, 글자크기 등 전체적으로 좀 잘하자", status: "완료", reflection: "공통 프레임, 한글 줄바꿈, 글자 크기 및 좁은 화면의 관리 표를 정리했습니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/sitemap/","https://everyhub.github.io/ops-7f3a9c2d/","https://github.com/everyhub/everyhub.github.io/actions/runs/45424430031"] },
  { time: "2026-11-25 00:21", id: "proposals-feature", request: "다른 웹에서 요즘 뭐가 유행하고 검색이 많은지 찾아보고 어드민 관리자 페이지에 탭하나 두고", status: "완료", reflection: "추천 탭과 출처가 있는 후보를 공개했고, 첫 09:13 자동 조사에서 공개 검색 동향과 정책 공고를 검토해 제안 #4~#6을 등록했습니다. 네이버 비교 수치는 별도 기록에서 추적합니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/recommendations/","https://github.com/everyhub/everyhub.github.io/actions/runs/45517359629"] },
  { time: "2026-11-25 00:21", id: "proposal-approval", request: "내가 승인 누르면 추가해주는걸로 해줘 이건 뭘 추가하고 왜 있으면 좋은지 설명도 잘해줘야함", status: "완료", reflection: "각 제안의 무엇·왜·범위·출처·제외 조건과 권한 있는 GitHub 승인 경로를 제공합니다. 승인된 #1·#2·#4를 운영에서 확인하고 결과를 기록했습니다. 버튼은 승인 검토용 GitHub 이슈를 엽니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/recommendations/","https://github.com/everyhub/everyhub.github.io/blob/main/docs/daily-proposals.md","https://github.com/everyhub/everyhub.github.io/issues/4"] },
  { time: "2026-11-25 00:21", id: "timeline-order", request: "지금 뭘 작업중인지 최신이 제일 위로 진행중인건 더 위에겠지?", status: "완료", reflection: "진행 중 우선, 각 그룹 최신순, 가장 최근 시각 표시를 확인했습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://github.com/everyhub/everyhub.github.io/actions/runs/45425707997"] },
  { time: "2026-11-25 00:23", id: "daily-choice", request: "하루 1번 (추천)", status: "완료", reflection: "매일 09:13 KST에 등록했고 2026-11-25 첫 조사에서 제안 #4~#6의 운영 반영을 확인했습니다. 추가 슬롯은 별도 행에서 추적합니다.", links: ["https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9","https://github.com/everyhub/everyhub.github.io/actions/runs/45517359629","https://everyhub.github.io/ops-7f3a9c2d/recommendations/"] },
  { time: "2026-11-25 00:25", id: "issues-permissions", request: "이슈 권한 추가해줬고 필요한 권한 다 얘기해 미리 추가하게 더 필요하면", status: "완료", reflection: "이슈·라벨 쓰기, 코드 푸시, Actions 확인·수동 실행과 권한 목록을 검증했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/issues/1","https://github.com/everyhub/everyhub.github.io/issues/2","https://github.com/everyhub/everyhub.github.io/issues/3","https://github.com/everyhub/everyhub.github.io/blob/main/docs/daily-proposals.md"] },
  { time: "2026-11-25 00:30", id: "full-audit", request: "enumerate EVERY user request from content.txt + this session (list each verbatim-short), verify each on LIVE site", status: "완료", reflection: "확인 가능한 원문 요청과 선택·확인 답변을 나열했습니다. 운영 확인이 불가능한 항목은 이유와 상태를 따로 표기했습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://everyhub.github.io/sitemap.xml"] },
  { time: "2026-11-25 00:30", id: "audit-saved", request: "Make the admin timeline match this table exactly. Save table to /home/ubuntu/everyhub-requirements-audit.md.", status: "완료", reflection: "동일 데이터에서 관리 타임라인과 로컬 Markdown 표를 생성하고 행·상태·근거를 대조합니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://github.com/everyhub/everyhub.github.io/blob/main/src/admin-log.mjs"] },
  { time: "2026-11-25 00:30", id: "schedule-experiment", request: "Find root cause … move news refresh into its own workflow file news.yml with cron 7,37 * * * * … watch for a schedule run", status: "미확인", reflection: "기본 브랜치의 별도 워크플로가 2026-11-25 00:31 KST에 active로 등록됐고 수동 빌드·배포에 성공했습니다. 등록 45분 후인 01:16까지 00:37·01:07의 예정 시각이 지났으나 예약 실행은 0건입니다.", reason: "세부 Actions 권한 설정 API가 403이며 워크플로 API는 내부 예약 등록 여부를 공개하지 않아 미실행 원인은 확정할 수 없습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/workflows/news.yml","https://github.com/everyhub/everyhub.github.io/actions/runs/45426475348"] },
  { time: "2026-11-25 00:30", id: "publish-audit", request: "Commit/push/verify as usual.", status: "완료", reflection: "요청 감사와 홈 개선을 기본 브랜치에서 배포하고 운영에서 확인합니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/workflows/pages.yml","https://everyhub.github.io/ops-7f3a9c2d/"] },
  { time: "2026-11-25 00:30", id: "home-polish", request: "heading should vertically align with the search input … card category titles … remove underline … hero paragraph wraps “기능을 / 바로” … Recheck 390 too.", status: "완료", reflection: "큰 화면 제목·검색 입력을 가운데로 정렬하고 모바일은 세로로 배치합니다. 카테고리 링크 밑줄은 호버만 켜고 기능을 바로를 한 묶음으로 유지합니다.", links: ["https://everyhub.github.io/#shortcuts"] },
  { time: "2026-11-25 01:18", id: "automation-correction", request: "the daily Devin automation IS registered … Update the “하루 1번” row", status: "완료", reflection: "매일 09:13 KST로 등록한 일일 추천 자동화의 2026-11-25 첫 실행 및 추천 탭 운영 반영을 확인했습니다.", links: ["https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9", "https://github.com/everyhub/everyhub.github.io/actions/runs/45517359629"] },
  { time: "2026-11-25 09:16", id: "daily-proposals-2026-11-25", request: "일일 추천 조사·승인 반영 및 배포 확인", status: "완료", reflection: "첫 실행 당시 미완료 승인 0건, 신규 제안 #4~#6의 운영 반영과 Pages 배포 성공을 확인했습니다. 뉴스 예약 실행도 성공했습니다. 누락됐던 네이버 비교는 같은 날 공식 모바일 양식으로 보완했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45517359629", "https://github.com/everyhub/everyhub.github.io/actions/runs/45515165966", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_5811b2d66f4a46a789f67beafd635709"] },
  { time: "2026-11-25 01:18", id: "strict-audit", request: "잘 반영되었는지 전수조사하고 이렇게 반영되지 않고 중간에 끝나는일은 없도록해줘", status: "진행중", reflection: "요청과 이전 답변의 약속을 세부 항목으로 나누고 완료에는 운영 증거를 요구합니다.", reason: "세부 항목에 남은 확인과 미반영 기능을 기록합니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/"] },
  { time: "2026-11-25 01:38", id: "close-audit-gaps", request: "close every fixable non-완료 item … Only leave items that truly need user/account action or unpublished official data", status: "진행중", reflection: "남은 요청을 다시 분류하고 HEIC, 기관별 공식 신청 일정, X 글자 계산 및 메뉴·뉴스 편의를 보완했습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://everyhub.github.io/tools/image-resize/","https://everyhub.github.io/tools/character-count/","https://everyhub.github.io/info/support-calendar/"] },
  { time: "2026-11-25 01:59", id: "proposal-decisions-review", request: "Implement the approved ones now … #1 … never uploaded … #2 … official sources … #3 … rejected … a full Korean copy and editing review", status: "완료", reflection: "사진 위치정보와 이사 안내를 운영에서 확인하고 세 이슈를 결정대로 종료했습니다. 전 템플릿의 문구와 두 화면 너비의 줄바꿈·글자 크기를 검토했습니다.", links: ["https://everyhub.github.io/tools/photo-location/","https://everyhub.github.io/housing/move-in-checklist/","https://everyhub.github.io/ops-7f3a9c2d/recommendations/"] },
  { time: "2026-11-25 02:02", id: "admin-active-work", request: "관리페이지에 진행중인것도 보여지는게 가능할지?", status: "완료", reflection: "관리 타임라인 위에 지금 작업 중 패널을 추가했습니다. 작업명, 시작 시각, 현재 단계, 마지막 갱신 시각이 배포 후 표시되며, 요청 이력은 상태로 필터링할 수 있습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/","https://github.com/everyhub/everyhub.github.io/actions/runs/45444446999"] },
  { time: "2026-11-25 02:07", id: "site-review-checklist", request: "처음부터 전체적으로 페이지 구성, 버그, 줄바꿈, 보이는 형태 모든걸 검수하고 이상있는건 반영하고 앞으로도 그게 반영되게 리드미에도 반영", status: "완료", reflection: "템플릿·개별 페이지와 반복 상세 표본을 네 너비에서 검수하고 금액 줄바꿈, 관리 표, 입력 높이, 빈 결과 복사 동작을 바로잡았습니다. 내부 링크와 브라우저 점검을 자동화하고 배포 전 검수 절차를 문서화했습니다.", links: ["https://everyhub.github.io/","https://everyhub.github.io/sitemap/","https://github.com/everyhub/everyhub.github.io/actions/runs/45446245464"] },
  { time: "2026-11-25 09:40", id: "site-proposal-news-review", request: "전체적으로 페이지 검수하고 … 기능 넣는거 하루한번말고 그 이상으로 해주고 … 뉴스도 잘 업데이트 되는지 국내 뉴스 가져올만한게 있는지", status: "완료", reflection: "사이트 네 너비 재검수, 추천 3건 등록, 뉴스 예약 및 출처 확인, 과기정통부 보도자료를 반영했습니다. 추천·승인 확인은 09:13·14:13·19:13 KST에 등록했고 추가 슬롯 첫 실행은 별도 행에서 추적합니다.", links: ["https://everyhub.github.io/news/korea/#source-msit","https://github.com/everyhub/everyhub.github.io/actions/runs/45520510235","https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9"] },
  { time: "2026-11-25 10:00", id: "csv-json-converter", request: "#4 has the 승인 label … implement the CSV·JSON 변환기 … check again how many news.yml schedule runs exist since 09:04 KST", status: "완료", reflection: "CSV·JSON 변환기를 브라우저 전용으로 배포·검증하고 이슈 #4에 결과를 남겨 완료 종료했습니다. 뉴스 예약은 2026-11-25 10:00 KST 조회에서 09:04 KST 이후 성공 1건입니다.", links: ["https://everyhub.github.io/tools/csv-json-converter/","https://github.com/everyhub/everyhub.github.io/issues/4#issuecomment-7149108445","https://github.com/everyhub/everyhub.github.io/actions/runs/45521833543","https://github.com/everyhub/everyhub.github.io/actions/runs/45515165966"] },
  { time: "2026-11-25 10:23", id: "remaining-work-review", request: "승인카드는 생성 시 받아볼수있는 알림이 있는지? … 그냥 지금대로두고 남은작업 마저해", status: "진행중", reflection: "알림 설정은 유지했습니다. 추천 예약 세 시간대와 뉴스 보완 갱신을 기록했고, 14:13·19:13 첫 실행은 각각 확인 대기입니다.", links: ["https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9","https://github.com/everyhub/everyhub.github.io/blob/main/docs/daily-proposals.md","https://github.com/everyhub/everyhub.github.io/actions/runs/45525260475"] },
  { time: "2026-11-25 10:40", id: "official-values-browser-matrix", request: "Check every published official value … across 2026 and 2027 … Define the browser support scope as Chromium, Firefox, and WebKit … plus … iPhone and Pixel", status: "부분", reflection: "노동·세금·주거 및 공휴일의 기관 원문·표 근거를 보강했습니다. cf59d3a 운영 배포의 Chromium·Firefox·WebKit 4개 너비 재감사와 로컬 모바일 에뮬레이션을 통과했습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/#official-value-evidence","https://github.com/everyhub/everyhub.github.io/blob/main/README.md#배포-전-검수-체크리스트","https://github.com/everyhub/everyhub.github.io/actions/runs/45527730525","https://github.com/everyhub/everyhub.github.io/actions/runs/45528824434"] },
  { time: "2026-11-25 11:27", id: "qualitative-ux-review", request: "페이지 구조나 부자연스러운 어투 줄바꿈 등 페이지 보기좋은 상태 기능들 괜찮은지 버그는 없는지 uiux 잘 고민해줘봐", status: "부분", reflection: "390·1440px에서 템플릿과 도구의 전체 화면을 감수했습니다. 연봉 비교 표의 금액과 단위를 붙이고 관리 표의 근거 링크를 한 줄 이름으로 줄였습니다. 오류가 발생하면 이전 결과나 안내 문구를 복사하지 않도록 했습니다.", links: ["https://everyhub.github.io/salary/20000/","https://everyhub.github.io/ops-7f3a9c2d/#qualitative-ux-review","https://github.com/everyhub/everyhub.github.io/blob/main/README.md#배포-전-검수-체크리스트"] },
  { time: "2026-11-25 19:13", id: "daily-proposals-2026-11-25-evening", request: "19:13 추천 조사·승인 반영 및 Pages 배포 확인", status: "부분", reflection: "신규 제안 #10~#12와 기존 #5·#7·#9의 거절을 추천 탭에 배포하고 운영 카드와 검색 제외 설정을 확인했습니다. 당시 #8은 로컬 구현과 Chromium 검사까지만 진행했습니다.", reason: "이후 새 선정 기준에서 최근 검색 수요가 부족해 #8을 배포하지 않고 이슈를 종료했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45594658093","https://github.com/everyhub/everyhub.github.io/issues/8"] },
  { time: "2026-11-25 19:13", id: "news-refresh-2026-11-25-evening", request: "뉴스 예약 및 보완 실행 확인", status: "부분", reflection: "17:21 KST 예약은 Pages 배포에 성공했습니다. 직전 30분에 성공한 예약이 없어 19:25 KST에 수동 보완했고 빌드가 성공했습니다. 같은 뉴스와 커밋이라 추가 배포는 생략됐습니다. 운영 스냅샷에서 14개 피드·112건을 확인했습니다.", reason: "Actions 원본 로그의 수집 건수와 피드 실패 건수, 30분 주기의 지속 여부는 미확인입니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/45575503149","https://github.com/everyhub/everyhub.github.io/actions/runs/45594849070","https://everyhub.github.io/news/"] },
  { time: "2026-11-25 22:46", id: "automatic-feature-selection", request: "승인 대신 자동 추가하되 개인에 맞춘 기능은 피하고, 필요성·최근 검색 수요·공식 근거가 있는 기능만 추가", status: "부분", reflection: "방문자 집계는 추가하지 않았습니다. 별도 승인 없이 회당 최대 1건만 선정하며, 적합한 후보가 없으면 유지보수를 우선하도록 절차를 바꿨습니다. 이번에는 신규 기능을 추가하지 않았습니다.", links: ["https://everyhub.github.io/ops-7f3a9c2d/recommendations/","https://github.com/everyhub/everyhub.github.io/blob/main/docs/daily-proposals.md"] },
  { time: "2026-11-26 14:13", id: "daily-feature-review-2026-11-26-afternoon", request: "14:13 자동 기능 점검·구현 및 배포·뉴스 예약 확인", status: "완료", reflection: "네이버 데이터랩 31일 비교와 2026년 현행 법령 원문을 바탕으로 예금·적금 이자 계산기(/tools/deposit-interest/)를 추가하고 Pages 배포(45761588069)와 운영 390·1440px 동작·오프라인 0요청·관리 페이지를 확인했습니다. 최근 30분 내 뉴스 예약이 없어 14:27 KST 보완 실행(45761732433)으로 빌드·배포 성공 및 14개 피드·112건을 확인했습니다.", links: ["https://everyhub.github.io/tools/deposit-interest/","https://everyhub.github.io/ops-7f3a9c2d/recommendations/","https://github.com/everyhub/everyhub.github.io/actions/runs/45761588069","https://github.com/everyhub/everyhub.github.io/actions/runs/45761732433"] },
  { time: "2026-11-26 19:13", id: "daily-feature-review-2026-11-26-evening", request: "19:13 자동 기능 점검·구현 및 배포·뉴스 예약 확인", status: "완료", reflection: "네이버 데이터랩 31일 비교와 공식 법령·기관 근거를 바탕으로 대출 이자 계산기(/tools/loan-interest/)를 추가하고 Pages 배포(45801024297)와 운영 390·1440px 동작·오프라인 0요청·관리 페이지를 확인했습니다. 최근 30분 내 뉴스 예약이 없어 19:25 KST 보완 실행(45801245895)으로 빌드 성공(내용 동일로 배포 생략) 및 운영 14개 피드·112건을 확인했습니다.", links: ["https://everyhub.github.io/tools/loan-interest/","https://everyhub.github.io/ops-7f3a9c2d/recommendations/","https://github.com/everyhub/everyhub.github.io/actions/runs/45801024297","https://github.com/everyhub/everyhub.github.io/actions/runs/45801245895"] },
  { time: "2026-11-26 21:52", id: "christmas-wish-tree", request: "크리스마스 소원 트리 A로 먼저 만들고 B는 나중에", status: "부분", reflection: "개인용(A)은 브라우저에만 소원을 보관합니다. 초록 가지와 별·조명·선물로 꾸민 트리 위로 희미한 소원이 회전하며, 움직임 줄이기 설정을 존중합니다. 공유용(B)은 대기 중입니다.", reason: sharedWishTree.reason, links: ["https://everyhub.github.io/info/christmas-wish-tree/","https://github.com/everyhub/everyhub.github.io/actions/runs/45825119686"] },
  { time: "2026-11-26 21:52", id: "shared-wish-tree", request: "나중에: 여러 방문자가 함께 만드는 소원 트리(B)", status: "대기", reflection: "지금은 개인용(A)만 제공합니다.", reason: sharedWishTree.reason, links: ["https://everyhub.github.io/ops-7f3a9c2d/#christmas-wish-tree"] },
  { time: "2026-11-26 22:50", id: "wish-tree-cache", request: "소원트리 반영 안된거 같고 다시 확인해봐", status: "완료", reflection: "HTML과 중첩 모듈에 내용 기반 자산 버전을 적용했습니다. 운영에서 버전 없는 자산을 차단해도 장식된 트리가 회전했습니다.", links: ["https://everyhub.github.io/info/christmas-wish-tree/", "https://github.com/everyhub/everyhub.github.io/actions/runs/45833273166"] },
  { time: "2026-11-26 22:50", id: "adsense-ownership", request: "AdSense 판매자 인증 정보 게시", status: "부분", reflection: "운영 ads.txt와 소유권 태그를 확인했습니다. 광고와 방문자 분석은 활성화하지 않았습니다.", links: ["https://everyhub.github.io/ads.txt"] },
  { time: "2026-11-26 23:05", id: "play-tools", request: "소원 트리 같은 재미있는 기능을 한 탭에 모으고 괜찮은 것은 더 넣어 줘", status: "완료", reflection: "기존 두 페이지의 주소를 유지하고 놀이 허브와 브라우저 전용 도구 일곱 개를 추가했습니다. 운영 390·1440px에서 도구를 확인했습니다.", links: ["https://everyhub.github.io/play/", "https://github.com/everyhub/everyhub.github.io/actions/runs/45835971327"] },
  { time: "2026-11-26 23:20", id: "prompt-fortune-cookie", request: "포춘쿠키에서 질문을 뽑아 AI에 물어보는 놀이", status: "완료", reflection: "놀이에 한국어 질문 102개를 담은 AI 프롬프트 포춘쿠키를 추가했습니다. 질문은 브라우저에서 뽑고, 복사한 뒤 원하는 AI에 직접 붙여 넣을 수 있습니다.", links: ["https://everyhub.github.io/play/prompt-fortune-cookie/"] },
  { time: "2026-11-26 23:30", id: "remove-unsolicited-site-pages", request: "사용자가 요청하지 않은 공통 안내 페이지와 링크 제거", status: "완료", reflection: "두 페이지와 공통 탐색 링크를 제거했습니다. 자동 운영에도 재추가 금지 기준을 적용하며, ads.txt와 소유권 확인 태그는 유지합니다.", links: ["https://everyhub.github.io/"] },
  { time: "2026-11-26 23:46", id: "play-ux-review", request: "놀이 입력칸·결과 개선, 소원 트리 노출 정리, 포춘쿠키와 새 놀이 후보 검토", status: "완료", reflection: "네 놀이를 개수 선택과 개별 입력칸으로 바꿨습니다. 기존 소원 트리와 사다리 주소를 유지하고 놀이에서만 분류합니다. 포춘쿠키의 평범하거나 모호한 질문을 다듬었습니다. 새 놀이는 추가하지 않았습니다.", links: ["https://everyhub.github.io/play/", "https://everyhub.github.io/tools/ladder-draw/", "https://everyhub.github.io/play/prompt-fortune-cookie/"] },
  { time: "2026-11-27 14:13", id: "daily-feature-review-2026-11-27-afternoon", request: "14:13 자동 기능 점검·구현 및 배포·뉴스 예약 확인", status: "완료", reflection: "네이버 데이터랩 31일 비교와 2026년 현행 지방세법·시행령 원문을 근거로 자동차세 계산기(/tools/car-tax/)를 추가하고 npm test·브라우저 감사(Chromium·Pixel)·Pages 배포(#45946438033) 및 운영 반영을 확인했습니다. 최근 뉴스 예약(#45932922831, 12:13 KST) 이후 30분 내 예약이 없어 수동 보완 실행(#45946650076, 빌드 성공·변경 없음으로 배포 생략)을 완료했습니다.", links: ["https://everyhub.github.io/tools/car-tax/","https://everyhub.github.io/ops-7f3a9c2d/recommendations/","https://github.com/everyhub/everyhub.github.io/actions/runs/45946438033","https://github.com/everyhub/everyhub.github.io/actions/runs/45946650076"] },
  {
    time: "2026-11-28 09:15", id: "daily-feature-review-2026-11-28-morning",
    request: "09:13 자동 기능 점검 및 후속 감사",
    status: "완료",
    reflection: "추가 없음. 당시 타이머·스톱워치·DSR 검색 수요와 DSR 세부 원문을 확인하지 못했고, 전세사기 피해자 최소보장 안내는 너무 좁아 제외했습니다. 12월 1일 후속 점검에서 자동차세 입력 변경 후 이전 결과 복사 차단과 초기화를 5개 브라우저 프로필 감사 및 운영에서 확인했습니다. 11월 28일과 12월 1일 뉴스 예약 원본 로그는 각각 기사 112건·피드 실패 0건입니다.",
    links: ["https://datalab.naver.com/keyword/trendSearch.naver", "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156787525", "https://everyhub.github.io/tools/car-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46631612431", "https://github.com/everyhub/everyhub.github.io/actions/runs/46073373786", "https://github.com/everyhub/everyhub.github.io/actions/runs/46538530869"],
  },
  {
    time: "2026-11-28 19:13", id: "daily-feature-review-2026-11-28-evening",
    request: "19:13 자동 기능 점검 및 후속 감사",
    status: "완료",
    reflection: "추가 없음. ‘이자’는 기존 계산기와 중복이고, 타이머·스톱워치는 당시 최신 검색 추이를 확인하지 못했으며, 공무직·기간제 임금 실태조사 안내는 너무 좁아 제외했습니다. 후속 검수에서 Firefox·WebKit을 설치해 5개 프로필을 모두 통과했고 운영 자동차세의 이전 결과 복사 차단과 초기화를 확인했습니다. 당일 12:50 KST 뉴스 예약은 기사 112건·피드 실패 0건이었으나 점검 직전 30분에는 성공한 예약이 없었습니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_f929c93bf625b3e190287f5f6a50aee0", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791241", "https://everyhub.github.io/tools/car-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46631612431", "https://github.com/everyhub/everyhub.github.io/actions/runs/46104737729"],
  },
  { time: "2026-11-29 09:15", id: "daily-feature-review-2026-11-29-morning", request: "자동 기능 점검(09:13 예약)", status: "미확인", reflection: "네이버 데이터랩 32일 비교와 W3C 표준으로 타이머·스톱워치 1건을 선정·구현했습니다. 연말정산 계산기는 2026년 귀속 국세청 안내 원문 전체 대조 전까지 보류했습니다.", reason: "전체 감사 미완료로 기능을 배포하지 않았습니다. npm test는 통과했고 Chromium 감사 이슈는 0건이었으나 감사용 Firefox·WebKit 다운로드 호스트가 허용되지 않았습니다. 구현은 devin/timer-stopwatch 브랜치에 보존했으며, 다음 실행에서 전체 감사 통과 후 배포합니다.", links: ["https://github.com/everyhub/everyhub.github.io/tree/devin/timer-stopwatch", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f"] },
  { time: "2026-11-29 19:19", id: "daily-feature-review-2026-11-29-evening", request: "자동 기능 점검(19:13 예약)", status: "미확인", reflection: "기존 타이머·스톱워치 한 건을 다시 검수했습니다. 구현의 npm test 121건이 통과했고 Chromium·Pixel 감사에서 문제 0건을 확인했습니다. 기능은 보존 브랜치에만 남겼습니다.", reason: "미완료·미배포: cdn.playwright.dev 및 playwright.download.prss.microsoft.com 네트워크 승인이 도착하지 않아 Firefox·WebKit·iPhone 감사는 미실행입니다. 전체 브라우저 감사와 배포·운영 반영은 미확인입니다. 네이버 데이터랩 지수는 이번에 다시 조회하지 못했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/tree/devin/1795947556-timer-stopwatch-review", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f", "https://www.w3.org/TR/hr-time-3/", "https://www.w3.org/TR/webaudio/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46251133030"] },
  { time: "2026-11-29 14:14", id: "daily-feature-review-2026-11-29-afternoon", request: "자동 기능 점검(14:13 예약) 및 12월 1일 후속 검증", status: "완료", reflection: "추가 없음. QR 코드 읽기는 12월 1일에도 최근 국내 검색 수요를 확인하지 못해 보류했고, 단위 변환은 중복, 교대 근무표는 너무 좁아 제외했습니다. 최신 추천 탭에 이미 근거 링크가 표시되어 같은 기능을 다시 수정하지 않았습니다. 당시 14:15 KST 수동 뉴스 보완은 빌드·Pages 배포에 성공했고 원본 로그에서 기사 112건·피드 실패 0건을 확인했습니다.", links: ["https://trends.google.com/trends/explore?date=2026-10-29%202026-11-28&geo=KR&q=QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94,%EB%8B%A8%EC%9C%84%20%EB%B3%80%ED%99%98", "https://everyhub.github.io/tools/unit-converter/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46213618247", "https://github.com/everyhub/everyhub.github.io/actions/runs/46228329882/job/141238286208"] },
  { time: "2026-11-29 23:58", id: "automatic-feature-deploy-review", request: "자동 기능이 실제로 배포됐는지, 필요한 후보만 골랐는지 점검", status: "부분", reflection: "예금·적금, 대출, 자동차세는 운영 중입니다. 11월 29일 09:13·19:13에는 자동 실행 환경에서 일부 Playwright 브라우저를 받지 못해 타이머를 배포하지 않았습니다. 게시 전 전체 브라우저 감사는 Pages Actions로 옮기고, 자동차세에 잘못된 값을 넣어도 예전 결과가 남던 문제를 수정했습니다. 이번에는 신규 기능을 추가하지 않았습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/workflows/pages.yml", "https://everyhub.github.io/tools/car-tax/"] },
  { time: "2026-11-30 09:43", id: "daily-feature-review-2026-11-30-morning", request: "자동 기능 점검(09:13 예약)", status: "부분", reflection: "추가 없음. 최근 한국 검색 수요 집계를 확인하지 못했고 난임치료휴가 급여 후보는 적용 대상이 너무 좁아 제외했습니다. 기존 PDF 페이지 추출 입력 안내는 5개 브라우저 프로필 감사·Pages 배포 후 운영에서 확인했습니다. 최근 성공 예약은 03:51 KST 시작으로 직전 30분 밖이었습니다. 09:56 KST 수동 뉴스 보완의 빌드·배포 성공과 운영 스냅샷 14개 피드·112건을 확인했습니다.", reason: "원본 로그 다운로드 호스트에 연결하지 못해 빌드 로그의 기사 건수·피드 실패 수는 미확인입니다. 수동 보완은 예약 성공으로 세지 않습니다.", links: ["https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/news/policyNewsView.do?newsId=148974701", "https://everyhub.github.io/tools/pdf-split/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46331084368", "https://github.com/everyhub/everyhub.github.io/actions/runs/46297544039", "https://github.com/everyhub/everyhub.github.io/actions/runs/46331885798"] },
  { time: "2026-11-30 14:13", id: "daily-feature-review-2026-11-30-afternoon", request: "자동 기능 점검(14:13 예약)", status: "부분", reflection: "추가 없음. 최근 한국 검색 수요 비교의 원본 집계를 확인하지 못했습니다. 카드포인트 전환은 도입 목표 단계, 정부24 혜택알리미는 공식 기능 중복, 특정 질환의 의료비 계산은 적용 대상이 너무 좁습니다. 기존 PDF 페이지 추출의 역순 범위 수정 예시는 5개 브라우저 프로필 감사·Pages 배포 후 운영에서 확인했습니다. 최근 성공 뉴스 예약은 10:16 KST로 직전 30분 밖이었습니다. 14:32 KST 수동 보완의 빌드·배포와 운영 스냅샷 변경(14개 피드·112건)을 확인했습니다.", reason: "Actions 원본 로그 호스트 DNS 조회 실패로 빌드 로그의 기사 건수와 피드 실패 수는 미확인입니다. 수동 보완은 예약 성공으로 세지 않습니다.", links: ["https://trends.google.com/trending/rss?geo=KR", "https://datalab.naver.com/keyword/trendSearch.naver", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791451", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791453", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791437", "https://everyhub.github.io/tools/pdf-split/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46359123392", "https://github.com/everyhub/everyhub.github.io/actions/runs/46333853534", "https://github.com/everyhub/everyhub.github.io/actions/runs/46360222086"] },
  {
    time: "2026-11-30 19:13", id: "daily-feature-review-2026-11-30-evening",
    request: "자동 기능 점검(19:13 예약)", status: "미확인",
    reflection: "추가 없음. 최근 한국 웹 도구 검색 수요를 확인하지 못했고 난임치료휴가 급여 계산은 대상이 너무 좁습니다. 기존 출산전후휴가급여 계산기에 최신 고시의 적용 기간과 상한을 안내하고, 유효하지 않은 입력 상태에서는 직전 결과를 복사할 수 없도록 수정했습니다.",
    reason: "단위 테스트 120건과 로컬 Chromium·Pixel 감사는 통과했습니다. 첫 Pages 실행과 19:31 KST 뉴스 예약은 필수 브라우저 감사 실패로 배포가 생략됐습니다. 운영 반영과 뉴스 원본 빌드 로그 수치는 미확인입니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20261100886", "https://github.com/everyhub/everyhub.github.io/actions/runs/46400151193", "https://github.com/everyhub/everyhub.github.io/actions/runs/46400828903", "https://everyhub.github.io/tools/maternity-leave-pay/"],
  },
  { time: "2026-11-30 20:09", id: "pages-audit-reliability", request: "잦은 배포 실패 원인 확인 및 불필요한 실패 알림 줄이기", status: "부분", reflection: "Firefox에서 잘못된 금액을 제출한 뒤 기본 검증 팝업이 초기화 클릭을 받지 못하는 문제를 재현해 양식 안에 안내를 표시하도록 수정했습니다. 소원 트리는 화면 준비와 움직임을 더 짧은 간격으로 확인하고 시간 초과 시 해당 확인만 한 번 재시도합니다. 뉴스는 이미 배포된 버전에만 별도 Chromium 검사를 적용합니다.", reason: "실제 오류는 여전히 배포를 막습니다. 이후 예약 실행의 반복 안정성까지는 확인하지 못했습니다.", links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/46404539709", "https://github.com/everyhub/everyhub.github.io/actions/workflows/news.yml", "https://everyhub.github.io/tools/maternity-leave-pay/"] },
  {
    time: "2026-12-01 09:13", id: "daily-feature-review-2026-12-01-morning",
    request: "자동 기능 점검(09:13 예약)", status: "미확인",
    reflection: "Google Trends 한국 31일 비교(타이머 평균 84·스톱워치 14, 기준 글자 수 세기 18)와 기존 네이버 데이터랩 비교, W3C 표준을 근거로 보존 브랜치의 타이머·스톱워치 1건을 최신 main에서 다시 검수해 추가했습니다. npm test 124건과 5개 브라우저 프로필 감사(Chromium·Firefox·WebKit·iPhone·Pixel)에서 문제 0건을 확인했습니다. 모두의카드 청소년 환급 계산은 세부 기준과 수요 미확인으로 보류했습니다.",
    reason: "Pages 실행 #46548002745의 5개 프로필 감사와 배포가 성공했고 운영 새 도구의 동작을 확인했습니다. 최근 뉴스 예약 성공은 08:39 KST 시작으로 직전 30분 밖이어서 09:58 KST 보완 실행(#46549559574)을 했고, 빌드 성공·뉴스 변경 없음으로 배포가 생략됐습니다. 작업 로그를 받을 저장소 호스트가 허용 목록에 없어 뉴스 건수·피드 실패 수는 미확인입니다.",
    links: ["https://trends.google.com/trends/explore?date=2026-10-31%202026-11-30&geo=KR&q=%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0,%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%ED%83%80%EC%9D%B4%EB%A8%B8,%EC%8A%A4%ED%86%B1%EC%9B%8C%EC%B9%98,%EB%BD%80%EB%AA%A8%EB%8F%84%EB%A1%9C%20%ED%83%80%EC%9D%B4%EB%A8%B8", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f", "https://www.w3.org/TR/hr-time-3/", "https://www.korea.kr/news/policyNewsView.do?newsId=148976499", "https://everyhub.github.io/tools/timer-stopwatch/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46548002745", "https://github.com/everyhub/everyhub.github.io/actions/runs/46549559574"],
  },
  {
    time: "2026-12-01 14:13", id: "daily-feature-review-2026-12-01-afternoon",
    request: "자동 기능 점검(14:13 예약)", status: "부분",
    reflection: "네이버 데이터랩 32일 비교(전기요금 평균 41.5로 5개 주제 중 1위)와 한국전력공사 2026년 4분기 요금표·현행 법령 원문을 근거로 전기요금 계산기(/tools/electricity-bill/) 1건을 추가하고 Pages 실행 #46585388861의 5개 프로필 감사·배포와 운영 동작(HTTP 200·외부 요청 0건)을 확인했습니다. 기초대사량 계산기는 회당 1건 원칙으로 보류했고, 12월 산업별 시행법령은 너무 좁음으로 제외했습니다. 뉴스 최근 예약(#46538530869)이 30분 밖이어서 14:58 KST 수동 보완(#46586940562) 빌드·배포 성공을 확인했습니다.",
    reason: "기능 배포와 운영 동작, 뉴스 수동 보완은 완료했으나 30분 뉴스 예약 주기의 지속 여부와 원본 로그의 피드 실패 수는 미확인입니다.",
    links: ["https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ea0b6315eebcd79dda52ac697acbfc25", "https://online.kepco.co.kr/PRM004D00", "https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759", "https://www.law.go.kr/법령/전기사업법시행령/제36조", "https://everyhub.github.io/tools/electricity-bill/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46585388861", "https://github.com/everyhub/everyhub.github.io/actions/runs/46586940562"],
  },
  {
    time: "2026-12-01 19:13", id: "daily-feature-review-2026-12-01-evening",
    request: "자동 기능 점검(19:13 예약)", status: "완료",
    reflection: "추가 없음. Google Trends HTTP 429와 네이버 데이터랩 접근 오류로 최근 비교 지수를 확인하지 못했습니다. Adobe·iLovePDF·PDF24는 접속됐으나 검색 수요 근거는 아닙니다. 12월 산업별 시행법령은 너무 좁음으로 제외를 유지했습니다. 기존 전기요금 누진 경계 안내에 이어, 한전 기본공급약관 별표 1에 따라 하계·동계 고압 1,000kWh 초과분을 601.3원/kWh로 정정했습니다. 08:39 KST 뉴스 예약과 19:45 KST 수동 보완의 Actions 원본 로그에서 각각 기사 112건·피드 실패 0건·배포 성공을 확인했습니다. 예약은 직전 30분 밖이었으며 수동 보완은 예약 성공으로 세지 않습니다.",
    reason: "고압 단가 정정은 Pages 배포와 운영에서 확인했습니다. 한전ON 직접 조회는 시간 초과로 미확인입니다. 한전 사이버지점은 593.3원/kWh로 표기하나, 기본공급약관 별표 1의 601.3원/kWh를 적용했습니다.",
    links: ["https://trends.google.com/trends/explore?date=2026-11-01%202026-11-30&geo=KR&q=%EA%B8%B0%EC%B4%88%EB%8C%80%EC%82%AC%EB%9F%89%20%EA%B3%84%EC%82%B0%EA%B8%B0,%ED%95%99%EC%A0%90%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%A0%84%EA%B8%B0%EC%9A%94%EA%B8%88%20%EA%B3%84%EC%82%B0%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0", "https://trends.google.com/trending/rss?geo=KR", "https://datalab.naver.com/keyword/trendSearch.naver", "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658", "https://www.kepco.co.kr/c2r/FileDownload.do?fileNo=8N%2BKizBlI6ypFuwKp%2FtNgg%3D%3D&fileSeq=DIMtNyzfJ3kKEXQCksqfEQ%3D%3D", "https://everyhub.github.io/tools/electricity-bill/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46628165091", "https://github.com/everyhub/everyhub.github.io/actions/runs/46538530869", "https://github.com/everyhub/everyhub.github.io/actions/runs/46629771518", "https://everyhub.github.io/news/"],
  },
  {
    time: "2026-12-01 23:40", id: "daily-feature-review-2026-12-01-retry",
    request: "네트워크 복구 후 후보·필수 감사·뉴스 빌드 로그 재검증", status: "부분",
    reflection: "12월 1일 23:40 KST에는 금융위원회 원문을 조회했으나 최근 수요와 적용 범위가 미확인이어서 추가 없음으로 기록했습니다. 이후 모바일 데이터랩과 은행연합회 하반기 운영표를 확인하여 12월 2일 00:12 KST에 스트레스 DSR 계산기 1건을 선정·구현으로 변경했습니다. 이전 뉴스 예약과 수동 보완의 빌드 로그에서 각각 기사 112건·피드 실패 0건을 확인했습니다.",
    reason: "00:50 KST에 스트레스 DSR의 Pages 배포와 운영 도구·관리 페이지 반영을 확인했습니다. 당시 직전 30분 내 예약 성공이 없어 00:51 KST 수동 보완을 실행했습니다. 이후 00:54 KST 뉴스 예약도 빌드·배포에 성공했습니다. 두 실행 모두 기사 112건·피드 실패 0건이며 수동 실행은 예약 성공으로 세지 않습니다.",
    links: ["https://m.datalab.naver.com/trendResult.naver?hashKey=N_dcfb8d1cf3b568a0544262c646a8a53e", "https://better.fsc.go.kr/fsc_new/status/adminMap/PrvntcDetail.do?muNo=144&postNo=5349&stNo=11", "https://m.kfb.or.kr/news/info_news_view.php?idx=1989", "https://www.fsc.go.kr/no010101/84617", "https://www.fsc.go.kr/no010101/85432", "https://github.com/everyhub/everyhub.github.io/actions/runs/46104737729", "https://github.com/everyhub/everyhub.github.io/actions/runs/46538530869", "https://github.com/everyhub/everyhub.github.io/actions/runs/46629771518"],
  },
  {
    time: "2026-12-02 09:13", id: "daily-feature-review-2026-12-02-morning",
    request: "자동 기능 점검(12월 2일 09:13 예약)", status: "부분",
    reflection: "기초대사량·하루 필요 칼로리 계산기 1건을 선정·구현했습니다. 네이버 데이터랩 2026-10-30~11-30 비교에서 기초대사량·칼로리 계산기 묶음이 32일 모두 양의 상대 지수(평균 32.4, 2위)였고 1위 전기요금은 이미 구현돼 있습니다. 보류 사유였던 공식 산식은 보건복지부 2025 한국인 영양소 섭취기준 원문 PDF의 성인 BEE·EER 공식과 신체활동계수로 대조했습니다. 이번 Google Trends 조회는 HTTP 429, 모바일 데이터랩 직접 조회는 접근 불가였습니다. 연말정산 계산기는 국세청 2026년 귀속 안내 대조 전이라 보류를 유지합니다.",
    reason: "커밋 a7608ce의 필수 5개 브라우저 감사와 Pages 배포(#46780165380)가 성공했고 09:46 KST에 운영 반영을 확인했습니다. 최근 성공 예약은 00:54 KST로 직전 30분 밖이어서 09:47 KST 수동 보완(#46781807872)을 실행해 빌드·배포 성공과 운영 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다. Actions 원본 로그 저장소는 접근 불가여서 피드 실패 수는 미확인입니다.",
    links: ["https://github.com/everyhub/everyhub.github.io/actions/runs/46780165380", "https://github.com/everyhub/everyhub.github.io/actions/runs/46781807872", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ea0b6315eebcd79dda52ac697acbfc25", "https://www.mohw.go.kr/board.es?act=view&bid=0019&list_no=1488446&mid=a10411010100&nPage=1&tag=", "https://everyhub.github.io/tools/energy-requirement/", "https://trends.google.com/trending/rss?geo=KR"],
  },
  {
    time: "2026-12-02 14:13", id: "daily-feature-review-2026-12-02-afternoon",
    request: "자동 기능 점검(12월 2일 14:13 예약)", status: "부분",
    reflection: "추가 없음. 한국 최근 후보 수요 집계는 Google Trends HTTP 429와 데이터랩 접근 오류로 미확인입니다. PDF 쪽 번호 넣기·QR 코드 읽기는 보류, 글자 수 세기는 기존 도구와 중복, 12월 국방반도체·바이오 위탁개발생산 법령은 너무 좁음으로 제외를 유지합니다. 기존 PDF 페이지 추출에 전각 입력을 지원합니다.",
    reason: "커밋 db9ba1a의 필수 5개 브라우저 감사와 Pages 배포가 성공했고, 운영 390·1440px에서 추출 순서·잘못된 번호 거부·복사·초기화와 외부 요청 0건을 확인했습니다. 14:46 KST 점검 당시 최근 성공 예약(00:54 KST)은 직전 30분 밖이었습니다. 14:46 KST 수동 보완은 빌드·Chromium 뉴스 감사·배포에 성공했습니다. 원본 로그 저장소는 접근 불가였으나 Actions 빌드 주석은 기사 112건·피드 실패 0건이고 운영 뉴스에서 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    links: ["https://trends.google.com/trends/explore?date=2026-11-02%202026-12-01&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0,QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94", "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658", "https://everyhub.github.io/tools/pdf-split/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46817959609", "https://github.com/everyhub/everyhub.github.io/actions/runs/46684786360", "https://github.com/everyhub/everyhub.github.io/actions/runs/46819595625"],
  },
  {
    time: "2026-12-02 19:13", id: "daily-feature-review-2026-12-02-evening",
    request: "자동 기능 점검(12월 2일 19:13 예약)", status: "부분",
    reflection: "추가 없음. Google Trends HTTP 429와 네이버 데이터랩 접근 불가로 한국 최근 후보 수요 원본 집계는 미확인입니다. PDF 쪽 번호 넣기·QR 코드 읽기·모두의카드 환급은 보류, 글자 수 세기는 중복, 전기차·핵심부품 생산세액공제는 너무 좁음으로 제외했습니다. 스트레스 DSR 상환 기간에 30년은 360개월이라는 예시를 추가했습니다.",
    reason: "커밋 8b60346의 필수 5개 브라우저 감사와 Pages 배포를 완료하고 운영 390·1440px 동작과 관리 두 탭 반영을 확인했습니다. 19:44 KST 기준 최신 성공 뉴스 예약(00:54 KST)은 직전 30분 밖이었습니다. 19:45 KST 수동 보완은 빌드·Chromium 뉴스 감사·Pages 배포에 성공했습니다. 원본 로그 저장소는 접근 불가였으나 Actions 주석 기사 112건·피드 실패 0건과 운영 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    links: ["https://www.korea.kr/news/policyNewsView.do?newsId=148976499", "https://www.korea.kr/news/policyNewsView.do?newsId=148977008", "https://everyhub.github.io/tools/stress-dsr/", "https://github.com/everyhub/everyhub.github.io/actions/runs/46862549141", "https://github.com/everyhub/everyhub.github.io/actions/runs/46684786360", "https://github.com/everyhub/everyhub.github.io/actions/runs/46864320110"],
  },
  {
    time: "2026-12-03 09:13", id: "daily-feature-review-2026-12-03-morning",
    request: "자동 기능 점검(12월 3일 09:13 예약)", status: "부분",
    reflection: "추가 없음. 네이버 데이터랩 11월 1일~12월 2일 비교에서 전역일 계산기 수요(평균 27.46, 기존 BMI 31.26)는 확인했지만 병무청·국방부 원문 접근 불가로 군별 현재 복무기간을 공식 원문으로 확인하지 못해 보류했습니다. 학점 계산기는 공통 공식 기준 없음으로 제외, 출산예정일은 낮은 상대 수요로 보류했습니다. 기존 디데이 계산기에 두 날짜의 요일과 지난 날을 1일째로 센 날수를 추가했습니다.",
    reason: "커밋 9457233의 npm test 130건, 로컬 필수 5개 브라우저 감사 문제 0건, Pages 빌드·배포 성공과 운영 412·1440px 결과·외부 요청 0건을 확인했습니다. 09:47 KST 기준 최신 성공 뉴스 예약(12월 2일 22:48 KST)은 직전 30분 밖이어서 수동 보완을 실행했고 기사 112건·피드 실패 0건, 변경 없음으로 배포는 생략됐습니다. 수동 실행은 예약 성공으로 세지 않으며 전역일 공식 복무기간은 접근 불가로 남습니다.",
    links: ["https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_933ff0341606d2d072cee3df8ed01e98", "https://www.law.go.kr/법령/병역법", "https://www.korea.kr/news/policyNewsView.do?newsId=148966925", "https://everyhub.github.io/tools/date-difference/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47004022542", "https://github.com/everyhub/everyhub.github.io/actions/runs/46895448099", "https://github.com/everyhub/everyhub.github.io/actions/runs/47006179994"],
  },
  {
    time: "2026-12-03 14:13", id: "daily-feature-review-2026-12-03-afternoon",
    request: "자동 기능 점검(12월 3일 14:13 예약)", status: "부분",
    reflection: "추가 없음. Google Trends HTTP 429, 네이버 데이터랩 접근 불가로 최근 국내 수요 집계를 확인하지 못했습니다. QR 읽기·PDF 쪽 번호 넣기와 2027년 정책대출 비교는 보류하고, 전기차·핵심부품 생산세액공제는 특정 제조 기업 대상이라 너무 좁음으로 기존 제외를 유지합니다. 기존 텍스트 비교 결과와 복사 내용에 100줄 표시 한도를 명시했습니다.",
    reason: "커밋 f159b67의 npm test 130건, 로컬 필수 5개 브라우저 감사 문제 0건, Pages 빌드·배포와 운영 390·1440px 동작을 확인했습니다. 14:37 KST 기준 최신 성공 뉴스 예약은 전날 22:48 KST여서 직전 30분 밖이었습니다. 14:37 KST 수동 보완의 빌드·Chromium 뉴스 감사·배포가 성공했습니다. 원본 로그는 접근 불가였으나 Actions 주석에서 기사 112건·피드 실패 0건, 운영 스냅샷에서 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않으며 후보 수요는 미확인으로 남깁니다.",
    links: ["https://datalab.naver.com/keyword/trendSearch.naver", "https://www.korea.kr/news/policyNewsView.do?newsId=148977090", "https://www.korea.kr/news/policyNewsView.do?newsId=148977008", "https://everyhub.github.io/tools/text-compare/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47042519968", "https://github.com/everyhub/everyhub.github.io/actions/runs/46895448099", "https://github.com/everyhub/everyhub.github.io/actions/runs/47043975071"],
  },
  {
    time: "2026-12-03 19:13", id: "daily-feature-review-2026-12-03-evening",
    request: "자동 기능 점검(12월 3일 19:13 예약)", status: "부분",
    reflection: "추가 없음. Google Trends HTTP 429와 네이버 데이터랩 접근 불가로 최근 국내 수요 집계를 확보하지 못했습니다. PDF 쪽 번호 넣기는 보류, 온라인 타이머는 중복, 학점 계산기는 공통 공식 기준이 없어 기존 제외를 유지합니다. 전기차·핵심부품 생산세액공제는 너무 좁음으로 기존 제외를 유지합니다. 기존 근무일수 계산 결과와 복사문에 시작일·종료일을 포함한 기간을 표시합니다.",
    reason: "커밋 37863cf의 npm test 130건과 필수 5개 브라우저 감사 문제 0건, Pages 배포 성공 및 운영 390·1440px 기간 표시·복사·입력 검증을 확인했습니다. 19:50·20:12 KST 기준 최근 성공 뉴스 예약은 12월 2일 22:48 KST로 직전 30분 밖이었습니다. 19:51 KST 수동 보완은 빌드에 성공했고 내용이 같아 배포를 생략했습니다. 20:12 KST 수동 보완은 뉴스 Chromium 감사와 Pages 배포에 성공했습니다. 두 실행 모두 Actions 주석 기준 기사 112건·피드 실패 0건이며 원본 빌드 로그는 접근 불가입니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    links: ["https://datalab.naver.com/keyword/trendSearch.naver", "https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/news/policyNewsView.do?newsId=148977008", "https://astro.kasi.re.kr/life/post/almanac?year=2027", "https://everyhub.github.io/tools/workdays/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47087922555", "https://github.com/everyhub/everyhub.github.io/actions/runs/46895448099", "https://github.com/everyhub/everyhub.github.io/actions/runs/47090193620", "https://github.com/everyhub/everyhub.github.io/actions/runs/47093639547"],
  },
  {
    time: "2026-12-04 09:13", id: "daily-feature-review-2026-12-04-morning",
    request: "자동 기능 점검(12월 4일 09:13 예약)", status: "부분",
    reflection: "추가 없음. Google Trends HTTP 429·네이버 데이터랩 접근 불가로 최근 수요 집계를 확보하지 못했습니다. 개정 유해화학물질 취급시설 자체 점검은 특정 사업장 대상이라 너무 좁음으로 제외했습니다. 기존 세계 시간 변환의 결과와 복사문에 서울 기준 전날·다음 날을 표시하고 입력 수정 시 이전 결과를 지웁니다.",
    reason: "필수 5개 브라우저 감사·Pages 배포 및 운영 세계 시간 동작을 확인했습니다. 최신 성공 예약은 12월 4일 01:29 KST 시작으로 직전 30분 밖이어서 09:45 KST에 수동 보완했고 빌드·배포에 성공했습니다. 두 실행의 Actions 주석은 각각 기사 112건·피드 실패 0건입니다. 검색 수요 원본 집계와 두 뉴스 실행의 원본 빌드 로그 저장소는 접근 불가였습니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://datalab.naver.com/keyword/trendSearch.naver", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792288", "https://github.com/eggert/tz/blob/main/asia", "https://everyhub.github.io/tools/world-time/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47236791761", "https://github.com/everyhub/everyhub.github.io/actions/runs/47151248696", "https://github.com/everyhub/everyhub.github.io/actions/runs/47238403504"],
  },
  {
    time: "2026-12-04 14:13", id: "daily-feature-review-2026-12-04-afternoon",
    request: "자동 기능 점검(12월 4일 14:13 예약)", status: "부분",
    reflection: "추가 없음. Google Trends HTTP 429·네이버 데이터랩 접근 불가로 최근 수요 집계를 확보하지 못했습니다. 제조 AI 전문인력 양성 대상 확인은 특정 직군 대상이라 너무 좁음으로 제외했습니다. 기존 PDF 합치기에 최소 파일 수와 현재 선택한 PDF 개수를 표시합니다.",
    reason: "커밋 6195cb4의 로컬 테스트 134건·필수 5개 브라우저 감사·Pages 배포에 성공했고, 운영 390·1440px에서 선택 개수, 한 파일 오류, 키보드, 저장 순서, 복사·초기화 및 외부 요청 0건을 확인했습니다. 14:50 KST 기준 최신 성공 뉴스 예약은 12월 4일 01:29 KST로 직전 30분 밖이었습니다. 14:50 KST 수동 보완은 빌드에 성공했으며 내용·커밋 동일로 뉴스 감사와 배포를 생략했습니다. Actions 주석에서 예약은 기사 112건·피드 실패 0건, 수동은 기사 112건·피드 실패 1건을 확인했습니다. 운영 뉴스는 14개 피드·112건입니다. 검색 수요 원본과 뉴스 빌드 원본 로그는 접근 불가이며 실패한 피드의 상세 원인은 미확인입니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    links: ["https://datalab.naver.com/keyword/trendSearch.naver", "https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/news/policyNewsList.do", "https://www.korea.kr/news/policyNewsView.do?newsId=148977121", "https://everyhub.github.io/tools/pdf-merge/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47275519712", "https://github.com/everyhub/everyhub.github.io/actions/runs/47151248696", "https://github.com/everyhub/everyhub.github.io/actions/runs/47276836192", "https://everyhub.github.io/news/"],
  },
  {
    time: "2026-12-04 19:13", id: "daily-feature-review-2026-12-04-evening",
    request: "자동 기능 점검(12월 4일 19:13 예약)", status: "부분",
    reflection: "증여세 계산기 선정·구현 및 운영 배포 완료. 네이버 데이터랩 2026-11-03~12-03(31일) 정확 일치 비교에서 ‘증여세 계산기’가 31일 모두 양의 상대 지수(평균 45.20, 신규 후보 1위)를 기록했고 상속세 및 증여세법·국세청 원문을 대조해 /tools/gift-tax/ 1건을 구현했습니다. 커밋 2431b51의 로컬 테스트 136건, 필수 5개 브라우저 감사 문제 0건과 Pages 배포(#47319526990) 성공 및 운영 390·1440px 동작(가로 넘침·콘솔 오류·외부 요청 0건)을 확인했습니다. 배포 후 20:00 KST 기준 최신 뉴스 예약 성공(#47302328399, 17:59 KST)이 직전 30분 밖이어서 수동 보완(#47321235533)을 실행해 빌드·배포 성공을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "일부 외부 출처(Google Trends 비교 HTTP 429, 정책브리핑 목록 연결 시간 초과)는 접근 불가였고, 뉴스 30분 예약 반복 주기는 수동 실행으로 대체 확인하지 않습니다.",
    links: ["https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_a7b73d83ebd32e65830b2bad85fdce99", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_13dd16644993948793c294de8e849aea", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2340&cntntsId=7728", "https://everyhub.github.io/tools/gift-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47319526990", "https://github.com/everyhub/everyhub.github.io/actions/runs/47302328399", "https://github.com/everyhub/everyhub.github.io/actions/runs/47321235533"],
  },
  {
    time: "2026-12-05 09:13", id: "daily-feature-review-2026-12-05-morning",
    request: "자동 기능 점검(12월 5일 09:13 예약)", status: "부분",
    reflection: "추가 없음. 최근 국내 원본 검색 집계를 확보하지 못해 후보를 보류하고, 농어촌 기본소득 시범사업 대상 확인은 지정 군 주민에 한정되어 너무 좁음으로 제외했습니다. 기존 증여세 계산기에서 신고세액공제 선택란 바로 아래에 국세청의 법정 신고기한을 표시합니다. 계산식은 유지합니다. 커밋 71f1fbc 로컬 테스트 138건·필수 브라우저 5개 프로필 문제 0건, Pages 감사·배포와 운영 390·1440px 동작을 확인했습니다. 09:36 KST 확인 당시 직전 30분에 성공한 뉴스 예약은 없었으며, 09:37 KST 수동 보완의 뉴스 감사·배포와 운영 뉴스 응답을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "일부 조사 출처와 뉴스 원본 빌드 로그 저장소는 접근 불가였습니다. 뉴스 건수와 실패 건수는 Actions 빌드 주석으로 확인했습니다. 이후 09:52 KST에 시작한 뉴스 예약은 10:00 KST에 빌드·Chromium 뉴스 감사·Pages 배포에 성공했습니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/news/policyNewsView.do?newsId=148977281", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2342&cntntsId=7730", "https://everyhub.github.io/tools/gift-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47454399746", "https://github.com/everyhub/everyhub.github.io/actions/runs/47391786592", "https://github.com/everyhub/everyhub.github.io/actions/runs/47455673653", "https://github.com/everyhub/everyhub.github.io/actions/runs/47457450358"],
  },
  {
    time: "2026-12-05 14:13", id: "daily-feature-review-2026-12-05-afternoon",
    request: "자동 기능 점검(12월 5일 14:13 예약)", status: "부분",
    reflection: "퇴직소득세 계산기 선정·구현 및 운영 배포 완료. 네이버 데이터랩 2026-11-04~12-04(31일) 정확 일치 비교에서 ‘퇴직소득세 계산기’가 31일 모두 양의 상대 지수(1차 평균 23.73)를 기록했고 소득세법 제48조·제55조, 지방세법 제103조의13, 국고금 관리법 제47조, 지방세기본법 제59조와 국세청 퇴직소득세 계산방법 원문을 대조해 /tools/retirement-income-tax/ 1건을 구현했습니다. 관세청 ‘모두의 수출’ 종합대책은 수출 유망기업 대상이라 너무 좁음으로 제외했습니다. 커밋 fe48dcf의 로컬 테스트 140건, 필수 5개 브라우저 프로필 감사 문제 0건, Pages 배포(#47485027461) 성공 및 운영 390·1440px 동작(가로 넘침·콘솔 오류·외부 요청 0건)을 확인했습니다. 14:50 KST 기준 최신 성공 뉴스 예약(#47457450358, 09:52 KST)이 직전 30분 밖이어서 14:51 KST 수동 보완(#47485922770)을 실행해 빌드·배포 성공(Actions 주석 기준 기사 112건·피드 실패 0건)과 운영 뉴스 HTTP 200을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "Google Trends API 비교(HTTP 429)와 뉴스 원본 빌드 로그 저장소(DNS 조회 실패)는 접근 불가였으며, 뉴스 30분 예약 반복 주기는 수동 실행으로 대체 확인하지 않습니다.",
    links: ["https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_094f892233a167ebad8899296d635c0a", "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_c351ac743ff2ce7b2484987345022f17", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880", "https://www.korea.kr/news/policyNewsView.do?newsId=148977262", "https://everyhub.github.io/tools/retirement-income-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47485027461", "https://github.com/everyhub/everyhub.github.io/actions/runs/47457450358", "https://github.com/everyhub/everyhub.github.io/actions/runs/47485922770"],
  },
  {
    time: "2026-12-05 19:13", id: "daily-feature-review-2026-12-05-evening",
    request: "자동 기능 점검(12월 5일 19:13 예약)", status: "부분",
    reflection: "추가 없음. PDF 페이지 번호 넣기의 최근 국내 검색 집계를 확인하지 못했고 이민 행정 혁신 발표회 후속 도구는 너무 좁음으로 제외했습니다. 기존 퇴직소득세 계산기에 3년 1개월 근속 시 만 근속연수 3, ‘있음’ 선택, 적용 근속연수 4년을 보여 주는 입력 예시를 추가했습니다. 커밋 726943b의 단위 테스트 142건, 필수 5개 브라우저 감사와 Pages 배포, 운영 390·1440px 동작을 확인했습니다. 19:46 KST 기준 최신 성공 뉴스 예약은 17:57 KST 시작으로 직전 30분 밖이어서 수동 보완을 실행했습니다. 수동 빌드·Chromium 뉴스 감사·Pages 배포에 성공했고 운영 뉴스는 14개 피드·112건입니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "Google Trends는 HTTP 429, 네이버 데이터랩 데스크톱은 접근 오류, 모바일 데이터랩·Adobe·PDF24와 뉴스 원본 빌드 로그 저장소는 DNS 조회 실패로 접근 불가였습니다. Actions 주석 기준 전체 Pages 빌드의 피드 실패는 1건, 최신 성공 예약과 수동 보완의 피드 실패는 각각 0건입니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792401", "https://www.law.go.kr/법령/소득세법/제48조", "https://everyhub.github.io/tools/retirement-income-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47510245217", "https://github.com/everyhub/everyhub.github.io/actions/runs/47501678203", "https://github.com/everyhub/everyhub.github.io/actions/runs/47511095059"],
  },
  {
    time: "2026-12-06 09:13", id: "daily-feature-review-2026-12-06-morning",
    request: "자동 기능 점검(12월 6일 09:13 예약)", status: "부분",
    reflection: "추가 없음. PDF 쪽 번호·회전의 최근 검색 수요 집계를 확보하지 못했고 참다랑어 어획 쿼터 안내는 너무 좁음으로 제외했습니다. 기존 전기요금 계산기의 당월 사용량 입력 안내는 필수 검사·Pages 배포·운영 확인을 마쳤습니다. 최신 성공 뉴스 예약(08:58 KST)이 직전 30분 밖이라 09:53 KST에 수동 보완했습니다. 예약과 수동 실행의 빌드·뉴스 감사·배포는 모두 성공했고, Actions 주석 기준 각각 기사 112건·피드 실패 0건입니다. 운영 뉴스는 14개 피드·112건이며 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "검색 비교·동종 도구 원문 및 뉴스 원본 빌드 로그는 접근 불가입니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792434", "https://everyhub.github.io/tools/electricity-bill/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47589174057", "https://github.com/everyhub/everyhub.github.io/actions/runs/47585227382", "https://github.com/everyhub/everyhub.github.io/actions/runs/47590175146"],
  },
  {
    time: "2026-12-06 14:13", id: "daily-feature-review-2026-12-06-afternoon",
    request: "자동 기능 점검(12월 6일 14:13 예약)", status: "부분",
    reflection: "추가 없음. 국내 PDF 쪽 번호·회전의 비교 집계를 확인하지 못했고 덕적도 급수 시설 시범운영은 너무 좁음으로 제외했습니다. 디데이 계산기의 날짜 선택 안내는 필수 검사·Pages 배포·운영 확인을 마쳤습니다. 14:48 KST 확인 시 최신 성공 뉴스 예약(08:58 KST)이 직전 30분 밖이어서 수동 보완했습니다. 빌드는 성공했고 뉴스와 사이트 버전이 같아 배포를 생략했습니다. Actions 주석은 기사 112건·피드 실패 0건이며 수동 실행은 예약 성공으로 세지 않습니다.",
    reason: "Google Trends HTTP 429, 네이버 데이터랩 접근 오류, 모바일 데이터랩·Adobe·ISO DNS 조회 실패로 집계·공식 원문에 접근하지 못했습니다. 수동 뉴스 원본 빌드 로그도 접근 불가였습니다.",
    links: ["https://trends.google.com/trending/rss?geo=KR", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792441", "https://everyhub.github.io/tools/date-difference/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47614018655", "https://github.com/everyhub/everyhub.github.io/actions/runs/47585227382", "https://github.com/everyhub/everyhub.github.io/actions/runs/47614817258"],
  },
  {
    time: "2026-12-06 19:13", id: "daily-feature-review-2026-12-06-evening",
    request: "자동 기능 점검(12월 6일 19:13 예약)", status: "완료",
    reflection: "추가 없음. 자동차 취득세·상속세 등의 최근 국내 검색 수요는 독립 재확인하지 못했고, 대학생 AI 지원과 국방반도체·바이오 CDMO는 너무 좁음으로 제외했습니다. 세금 일정에 2026년 귀속 연말정산 간소화자료 일괄제공 일정을 별도로 안내하고, 자동차세의 연간 보유 기준과 일할계산 미반영을 명시했습니다. README의 분야 수를 9개로 정정했습니다. 1차 Pages 필수 감사와 배포, 세금 일정·자동차세·기존 관리 탭 운영 반영을 확인했습니다. 19:47 KST 확인 시 최신 성공 뉴스 예약(16:18 KST)이 직전 30분 밖이어서 수동 보완했습니다. 뉴스 Chromium 감사와 배포에 성공했고 기사 112건·피드 실패 0건·변경 있음 및 운영 뉴스 반영을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
    links: ["https://datalab.naver.com/keyword/trendSearch.naver", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792435", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1356610", "https://everyhub.github.io/info/tax-calendar/", "https://everyhub.github.io/tools/car-tax/", "https://github.com/everyhub/everyhub.github.io/actions/runs/47639208085", "https://github.com/everyhub/everyhub.github.io/actions/runs/47622181022", "https://github.com/everyhub/everyhub.github.io/actions/runs/47640305388"],
  },
];

export function hasCompletionEvidence(item) {
  return item.status === '완료' && !!item.evidence?.trim() &&
    Array.isArray(item.links) && item.links.some((url) => URL.canParse(url) && new URL(url).protocol === 'https:');
}

export function auditRequest({ status: priorStatus, reason, ...entry }, items) {
  if (!items?.length) items = [unconfirmed(entry.request,
    reason ?? '이전 답변에서 처리했지만 이 항목의 독립적인 운영 증거를 아직 확인하지 않았습니다.', entry.links)];
  items = items.map((item) => item.status === '완료' && !hasCompletionEvidence(item)
    ? unconfirmed(item.requirement, '운영 검사 설명이나 근거 URL이 없어 완료할 수 없습니다.', item.links)
    : item);
  const status = items.every(hasCompletionEvidence) ? '완료'
    : items.every((item) => item.status === '제외') ? '제외'
      : items.every((item) => item.status === '대기') ? '대기'
        : items.some((item) => item.status === '실패') ? '실패'
          : items.some((item) => item.status === '진행중') ? '진행중'
            : priorStatus === '미확인' ? '미확인'
              : items.some((item) => item.status === '완료' || item.status === '부분') ? '부분' : '미확인';
  return { ...entry, status, reason: status === '완료' ? undefined : reason ?? '세부 항목의 사유와 남은 확인을 참고하세요.', items };
}

export const adminTimeline = requests.map((entry) => auditRequest(entry, auditItems[entry.id]));

export const initialDeployment = { time: '2026-11-24 22:04', request: '초기 GitHub Pages 배포 실행', reflection: '이전 저장소의 첫 실행은 실패했습니다. 현재 에브리허브 저장소의 배포 성공은 별도 실행에서 확인했습니다.', status: '실패', reason: '이전 저장소에서 Pages 설정이 끝나기 전에 실행했습니다.', links: [] };

const inProgress = ({ status }) => Number(status.replace(/\s+/g, '') === '진행중');

export function sortAdminTimeline(entries) {
  return entries.toReversed().sort((a, b) =>
    inProgress(b) - inProgress(a) || b.time.localeCompare(a.time));
}

export function auditEvidenceLabel(url) {
  const { hostname, pathname, hash } = new URL(url);
  if (hostname === 'github.com') {
    const run = pathname.match(/\/actions\/runs\/(\d+)/);
    if (run) return `Actions #${run[1]}`;
    const issue = pathname.match(/\/issues\/(\d+)/);
    if (issue) return `이슈 #${issue[1]}`;
    if (pathname.includes('/blob/')) return 'GitHub 문서';
    return 'GitHub 근거';
  }
  if (hostname === 'everyhub.github.io') {
    if (pathname === '/') return hash ? '홈 바로가기' : '운영 홈';
    if (pathname.startsWith('/ops-7f3a9c2d/')) return '관리 근거';
    if (pathname.startsWith('/sitemap')) return '사이트맵';
    return '운영 근거';
  }
  if (hostname.endsWith('.naver.com')) return '네이버 근거';
  if (hostname.endsWith('.google.com')) return 'Google 근거';
  if (hostname === 'app.devin.ai') return 'Devin 근거';
  if (hostname === 'housing.seoul.go.kr') return '서울시 근거';
  if (hostname === 'techblog.woowahan.com') return '우아한형제들';
  return '외부 근거';
}

export function renderRequirementsAudit(entries = adminTimeline) {
  const cell = (value) => value.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
  const evidence = (links) => links.map((url) => `[${auditEvidenceLabel(url)}](<${url}>)`).join(' · ');
  const lines = sortAdminTimeline(entries).map(({ time, request, reflection, status, reason, links, items }) => {
    const detail = items.map((item) => `**${item.status}** — ${item.requirement}: ${item.evidence ?? item.reason} ${evidence(item.links)}`.trim())
      .join('<br>');
    return `| ${[time, request, reflection, status, reason ?? '—', evidence(links) || '—', detail].map(cell).join(' | ')} |`;
  });
  return [
    '# 에브리허브 전체 요청 감사',
    '',
    '보관된 대화와 현재 세션의 사용자 원문 발췌(반복 URL 목록과 인증값 제외). 정확한 요청 시각이 없는 행은 인접 작업 시각(KST)입니다. 모든 세부 항목에 운영 검사 설명과 근거 URL이 있어야 완료입니다. 이전 운영 기록은 별도로 표시합니다.',
    '',
    '| 시각(KST) | 요청 | 반영 내용 | 상태 | 사유 | 근거 URL | 세부 항목 · 상태 · 검사/사유 · 근거 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...lines,
    '',
  ].join('\n');
}

export const adminPending = [
  '추천 운영용 GitHub 토큰 만료일(2027-01-23) 전에 동일한 최소 권한으로 교체하고 연결 확인',
  '별도 Refresh news 워크플로: 2026-12-01 08:39 KST 시작 예약(#46538530869)과 23:37 KST 수동 실행(#46669588686)이 빌드·배포에 성공했습니다. 두 빌드 로그 모두 기사 112건·피드 실패 0건이며, 수동 실행은 예약 성공으로 세지 않습니다. 30분 반복 주기는 미확인입니다.',
  '공식 고시 전인 2027년 구직급여 상한·일부 보험 상·하한·산재 요율·간이세액표 확인',
  'Google Search Console·네이버 서치어드바이저 색인과 sitemap 처리 결과 확인',
  'AdSense 승인·광고 정책·상업 운영 조건 확인',
];
