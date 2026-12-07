const latestDemand = {
  label: "네이버 데이터랩 · 5개 후보 일간 비교 (2026-10-28~11-28)",
  url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f"
};
const timerBranch = "https://github.com/everyhub/everyhub.github.io/tree/devin/timer-stopwatch";
const timerReviewBranch = "https://github.com/everyhub/everyhub.github.io/tree/devin/1795947556-timer-stopwatch-review";
const timerReview = "19:13 KST 예약에서 타이머·스톱워치만 다시 검수했습니다. 구현의 npm test 121건이 통과했고 Chromium·Pixel 감사에서 문제 0건을 확인했습니다. cdn.playwright.dev 및 playwright.download.prss.microsoft.com 네트워크 승인이 도착하지 않아 Firefox·WebKit·iPhone 감사는 미실행입니다. 전체 감사 미완료로 도구를 배포하지 않았습니다.";
const afternoonReview = "2026-11-30 14:14";
const toolDemand = {
  label: "Google Trends · 한국 최근 1개월 웹 도구 검색어 비교",
  url: "https://trends.google.com/trends/explore?date=today%201-m&geo=KR&q=%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%EC%9B%B9%20%EC%8A%A4%ED%86%B1%EC%9B%8C%EC%B9%98,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8"
};
const cardPointsPolicy = { label: "대한민국 정책브리핑 · 카드포인트의 지역사랑상품권 전환 업무협약", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791451" };
const benefitsPolicy = { label: "대한민국 정책브리핑 · 혜택알리미 자동 신청 시범 운영", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791453" };
const medicalPolicy = { label: "대한민국 정책브리핑 · 희귀·중증난치질환 및 중증당뇨병 의료비 제도 변경", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791437" };
const eveningToolDemand = {
  label: "Google Trends · 국내 11월 웹 도구 검색어 비교",
  url: "https://trends.google.com/trends/explore?date=2026-11-01%202026-11-29&geo=KR&q=%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%EC%9B%B9%20%EC%8A%A4%ED%86%B1%EC%9B%8C%EC%B9%98,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0"
};

const decemberDemand = {
  label: "Google Trends · 한국 2026-10-31~11-30 타이머·스톱워치와 글자 수 세기 비교",
  url: "https://trends.google.com/trends/explore?date=2026-10-31%202026-11-30&geo=KR&q=%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0,%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%ED%83%80%EC%9D%B4%EB%A8%B8,%EC%8A%A4%ED%86%B1%EC%9B%8C%EC%B9%98,%EB%BD%80%EB%AA%A8%EB%8F%84%EB%A1%9C%20%ED%83%80%EC%9D%B4%EB%A8%B8"
};
const decAfternoonDemand = {
  label: "네이버 데이터랩 · 5개 계산기 주제 일간 비교 (2026-10-30~11-30)",
  url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ea0b6315eebcd79dda52ac697acbfc25"
};
const decLawsBriefing = { label: "대한민국 정책브리핑 · 12월 주요 시행법령", url: "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658" };
const electricityTool = { label: "전기요금 계산기", url: "https://everyhub.github.io/tools/electricity-bill/" };
const modooCardPolicy = { label: "대한민국 정책브리핑 · 모두의카드 12월부터 13세~18세 청소년도 이용 가능", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976499" };
const timerTool = { label: "타이머·스톱워치", url: "https://everyhub.github.io/tools/timer-stopwatch/" };
const decEveningDemand = { label: "Google Trends · 한국 11월 후보 검색어 비교", url: "https://trends.google.com/trends/explore?date=2026-11-01%202026-11-30&geo=KR&q=%EA%B8%B0%EC%B4%88%EB%8C%80%EC%82%AC%EB%9F%89%20%EA%B3%84%EC%82%B0%EA%B8%B0,%ED%95%99%EC%A0%90%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%A0%84%EA%B8%B0%EC%9A%94%EA%B8%88%20%EA%B3%84%EC%82%B0%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0" };

const retryReviewTime = "2026-12-01 23:40";
const dsrDecisionTime = "2026-12-02 00:12";
const energyReviewTime = "2026-12-02 09:13";
const energyTool = { label: "운영 기초대사량·하루 필요 칼로리 계산기", url: "https://everyhub.github.io/tools/energy-requirement/" };
const kdriSource = { label: "보건복지부 · 2025 한국인 영양소 섭취기준 (에너지 장 BEE·EER 공식, 2026-03-16 정오표 반영본)", url: "https://www.mohw.go.kr/board.es?act=view&bid=0019&list_no=1488446&mid=a10411010100&nPage=1&tag=" };
const dsrMobileDemand = { label: "네이버 데이터랩 · 11월 국내 일간 비교", url: "https://m.datalab.naver.com/trendResult.naver?hashKey=N_dcfb8d1cf3b568a0544262c646a8a53e" };
const dsrOperatingTable = { label: "은행연합회 · 2026년 하반기 운영방안 (표 1·2)", url: "https://m.kfb.or.kr/news/info_news_view.php?idx=1989" };
const dsrPolicyNotice = { label: "금융위원회 · 3단계 스트레스 DSR 변경 시행 예고 원문", url: "https://better.fsc.go.kr/fsc_new/status/adminMap/PrvntcDetail.do?muNo=144&postNo=5349&stNo=11" };
const retryDatalab = { label: "네이버 데이터랩 · 검색어 트렌드", url: "https://datalab.naver.com/keyword/trendSearch.naver" };
const dsrTrends = { label: "Google Trends · DSR 계산기 (한국, 최근 1개월)", url: "https://trends.google.com/trends/explore?date=today%201-m&geo=KR&q=DSR%20%EA%B3%84%EC%82%B0%EA%B8%B0" };
const dsrSources = [
  { label: "금융위원회 · 3단계 스트레스 DSR 시행방안", url: "https://www.fsc.go.kr/no010101/84617" },
  { label: "금융위원회 · 주택시장 안정화를 위한 대출수요 관리 방안", url: "https://www.fsc.go.kr/no010101/85432" },
];
const housingPlan = { label: "대한민국 정책브리핑 · 수도권 공공주택 입주자 모집 계획", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976588" };
const researchPolicy = { label: "대한민국 정책브리핑 · 국가 연구개발 연구데이터 등록 의무화", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976671" };

const morningFeatureReview = {
  reviewedAt: energyReviewTime,
  outcome: "기초대사량·하루 필요 칼로리 계산기 선정·구현",
  reason: "12월 2일 09:13 KST 점검에서 보류 중이던 기초대사량·권장 칼로리 후보를 선정·구현했습니다. 네이버 데이터랩 2026-10-30~11-30 일간 비교에서 ‘기초대사량 계산기, 칼로리 계산기’ 묶음은 32일 모두 양의 상대 지수(평균 32.4, 5개 후보 중 2위)였고, 1위 전기요금 계산기는 이미 구현돼 남은 후보 중 수요가 가장 높습니다. 상대 지수이며 절대 검색량은 아닙니다. 보류 사유였던 공식 산식은 보건복지부 2025 한국인 영양소 섭취기준 원문 PDF에서 성인 BEE·EER 공식과 성별 신체활동계수를 대조해 해소했습니다. 이번 실행의 Google Trends 조회는 HTTP 429, 모바일 데이터랩 직접 조회는 접근 불가였고, 한국 급상승 검색 RSS에는 일치 항목이 없었습니다. 연말정산 계산기는 2026년 귀속 국세청 안내 원문 대조 전이라 보류를 유지합니다. 만 19세 이상 성인만 계산하며 임신·수유와 질환 필요량은 제외합니다. 입력값은 브라우저 안에서만 처리합니다. 커밋 a7608ce의 필수 5개 브라우저 감사와 Pages 배포가 성공했고, 최근 예약 성공이 00:54 KST로 직전 30분 밖이어서 09:47 KST 수동 보완을 실행했습니다. 수동 실행은 예약 성공으로 세지 않습니다." +
    " 이전 기록: 12월 1일 23:40 KST 점검에서는 최근 수요와 적용 범위가 미확인이어서 추가 없음으로 기록했습니다. 이후 모바일 데이터랩과 은행연합회 하반기 운영표를 확인해 12월 2일 00:12 KST에 스트레스 DSR 1건을 선정·구현으로 변경했습니다. 00:50 KST에 Pages 배포와 운영 도구·관리 페이지를 확인했습니다. 최신 성공 뉴스 예약은 직전 30분 밖이었고, 00:51 KST 수동 보완은 기사 112건·피드 실패 0건으로 빌드·배포에 성공했습니다. 수동 실행은 예약 성공으로 세지 않습니다. 기존 공공주택 보류 및 국가 연구개발 안내의 너무 좁음 제외는 유지합니다. 앞선 Google Trends 조회는 HTTP 429였으며, 확인한 네 뉴스 실행은 각각 기사 112건·피드 실패 0건입니다." +
    " 12월 1일 19:13 KST Google Trends 11월 한국 비교에서도 기초대사량·학점·PDF 페이지 번호 넣기의 최근 검색 수요는 미확인입니다. 한국 급상승 검색 10건에 일치 항목은 없었고 Adobe·iLovePDF·PDF24의 페이지 번호 도구는 이용 사례일 뿐 검색 수요 근거는 아닙니다. 기초대사량은 공식 산식 대조가 남아 보류했고, 12월 산업별 시행법령은 너무 좁음으로 제외를 유지했습니다. 기존 전기요금 계산기는 누진 구간 상한과 다음 단계 시작점을 구분해 안내하고, 한전 기본공급약관 별표 1에 맞춰 하계·동계 고압 1,000kWh 초과분 단가를 601.3원/kWh로 정정했습니다. 한전ON 직접 조회는 시간 초과였고, 사이버지점 표의 593.3원/kWh 대신 약관을 적용했습니다." +
    " 11월 28일 점검도 추가 없음입니다. 19:13 점검의 ‘이자’는 기존 도구와 중복이었고, 타이머·스톱워치는 최신 검색 추이를 확인하지 못했으며, 공무직·기간제 임금 실태조사 안내는 너무 좁아 제외했습니다. 당시 미완료였던 자동차세 복사 차단을 다시 점검해 5개 브라우저 감사 통과와 운영 동작을 확인했습니다. 별도로 확인한 11월 28일 06:55 KST 예약 원본 로그도 기사 112건·피드 실패 0건입니다.",
  sources: [
    { label: "네이버 데이터랩 · 5개 계산기 주제 일간 비교 (2026-10-30~11-30, 기초대사량 평균 32.4)", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ea0b6315eebcd79dda52ac697acbfc25" },
    kdriSource, energyTool,
    { label: "기초대사량 계산기 · 필수 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46780165380" },
    { label: "뉴스 · 09:47 KST 수동 보완 성공 (운영 14개 피드·112건)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46781807872" },
    dsrMobileDemand, dsrPolicyNotice, dsrOperatingTable,
    { label: "스트레스 DSR · 필수 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46682165351" },
    { label: "뉴스 · 00:51 KST 수동 보완 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46684127166" },
    { label: "뉴스 · 후속 00:54 KST 예약 빌드·배포 성공 (기사 112건·피드 실패 0건)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46684786360" },
    retryDatalab, dsrTrends, ...dsrSources, housingPlan, researchPolicy,
    { label: "뉴스 · 11월 28일 예약 빌드 로그(기사 112건·피드 실패 0건)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46104737729" },
    decEveningDemand,
    { label: "Google Trends · 한국 급상승 검색", url: "https://trends.google.com/trending/rss?geo=KR" },
    decAfternoonDemand,
    decLawsBriefing,
    electricityTool,
    { label: "고압 슈퍼유저 단가 601.3원/kWh · Pages 배포 및 운영 확인", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46676367277" },
    { label: "한국전력공사 · 기본공급약관 별표 1 (월간 전기요금표)", url: "https://www.kepco.co.kr/c2r/FileDownload.do?fileNo=8N%2BKizBlI6ypFuwKp%2FtNgg%3D%3D&fileSeq=DIMtNyzfJ3kKEXQCksqfEQ%3D%3D" },
    { label: "Adobe · PDF 페이지 번호 넣기", url: "https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html" },
    { label: "iLovePDF · PDF 페이지 번호 넣기", url: "https://www.ilovepdf.com/ko/add_pdf_page_number" },
    { label: "PDF24 · PDF 페이지 번호 넣기", url: "https://tools.pdf24.org/ko/add-page-numbers" },
    { label: "전기요금 안내 · 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46628165091" },
    { label: "뉴스 · 최근 성공 예약(08:39 KST, 직전 30분 밖) 원본 로그", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46538530869" },
    { label: "뉴스 · 수동 보완 성공(19:45 KST, 기사 112건·피드 실패 0건) 원본 로그", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46629771518" },
    { label: "11월 28일 후속 · 자동차세 검수 근거", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46631612431" },
    { label: "11월 28일 뉴스 예약 원본 로그 확인", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46073373786" },
    { label: "뉴스 · 수동 갱신 성공(23:37 KST, 기사 112건·피드 실패 0건)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46669588686" },
    { label: "11월 28일 저녁 점검 · 이전 타이머·스톱워치 비교", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_f929c93bf625b3e190287f5f6a50aee0" },
    { label: "고용노동부 · 공무직·기간제 임금 실태조사", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791241" },
  ],
};

const decSecondDemand = { label: "Google Trends · 한국 11월 2일~12월 1일 후보 비교", url: "https://trends.google.com/trends/explore?date=2026-11-02%202026-12-01&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0,QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94" };

const afternoonFeatureReview = {
  reviewedAt: "2026-12-02 14:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-02~12-01의 PDF 페이지 번호 넣기·글자 수 세기·QR 코드 리더 비교는 Google Trends HTTP 429, 네이버 데이터랩은 접근 오류로 원본 집계 미확인입니다. 한국 급상승 검색 10건에 후보와 정확히 일치하는 제목은 없었지만 수요가 없다는 뜻은 아닙니다. 글자 수 세기는 기존 도구와 중복입니다. PDF 쪽 번호 넣기는 네이버에서 검색할 수 있으나 검색 결과는 수요 집계가 아니며 Adobe·iLovePDF·PDF24와 PDF 표준 원문은 접근 불가였습니다. 국세청의 신고안내 책자는 2025년 자료여서 2026년 귀속 연말정산 계산기는 보류합니다. 법제처 12월 시행법령 중 국방반도체·바이오 위탁개발생산은 대상이 너무 좁음으로 제외를 유지합니다. 대신 기존 PDF 페이지 추출에서 전각 숫자·쉼표·하이픈을 인식하도록 개선했습니다. 커밋 db9ba1a의 필수 5개 브라우저 감사와 Pages 배포가 성공했고, 운영 390·1440px에서 추출 순서·잘못된 번호 거부·복사·초기화와 외부 요청 0건을 확인했습니다. 14:46 KST 점검 당시 최근 성공 예약(00:54 KST)은 직전 30분 밖이었습니다. 14:46 KST 수동 보완은 빌드·Chromium 뉴스 감사·배포에 성공했습니다. 원본 로그 저장소는 접근 불가였으나 Actions 빌드 주석은 기사 112건·피드 실패 0건이고 운영 뉴스에서 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다. 이전 점검: " + morningFeatureReview.reason,
  sources: [
    decSecondDemand,
    { label: "국세청 · 연말정산 종합 안내", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2304&cntntsId=238938" },
    { label: "네이버 · PDF 페이지 번호 넣기 검색", url: "https://search.naver.com/search.naver?query=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0" },
    { label: "운영 PDF 페이지 추출", url: "https://everyhub.github.io/tools/pdf-split/" },
    { label: "PDF 입력 개선 · 필수 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46817959609" },
    { label: "뉴스 · 최근 성공 예약(00:54 KST, 직전 30분 밖)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46684786360" },
    { label: "뉴스 · 14:46 KST 수동 보완 빌드·배포 성공 (기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46819595625" },
    { label: "ISO · PDF 표준 확인처 (접근 불가)", url: "https://www.iso.org/standard/75839.html" },
    ...morningFeatureReview.sources,
  ],
};

const decEveningComparison = { label: "Google Trends · 한국 11월 2일~12월 1일 후보 비교 (HTTP 429)", url: "https://trends.google.com/trends/explore?date=2026-11-02%202026-12-01&geo=KR&q=K%ED%8C%A8%EC%8A%A4%20%ED%99%98%EA%B8%89%20%EA%B3%84%EC%82%B0%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0" };
const decEvPolicy = { label: "정책브리핑 · 전기차·핵심부품 생산세액공제 추진", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977008" };

const eveningFeatureReview = {
  reviewedAt: "2026-12-02 19:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-02~12-01의 K패스 환급 계산기·PDF 페이지 번호 넣기·QR 코드 리더를 기존 글자 수 세기와 비교하려 했으나 Google Trends HTTP 429, 네이버 데이터랩 접근 불가(오류 화면)로 원본 집계를 확보하지 못했습니다. 한국 급상승 검색 10건에는 후보와 정확히 일치하는 제목이 없었지만 수요가 없다는 뜻은 아닙니다. 네이버에서 Adobe·iLovePDF·PDF24 PDF 쪽 번호 도구는 검색됐지만 개별 사이트와 ISO 표준은 접근 불가이며 검색 결과는 수요 집계가 아닙니다. 모바일 데이터랩·AnyHelp·K-패스 공식 사이트도 접근 불가였습니다. 모두의카드 청소년 확대 공식 발표는 확인했지만 세부 환급 조건과 최근 수요가 미확인이라 보류합니다. 전기차·핵심부품 생산세액공제는 특정 제조 기업 대상이고 아직 추진 중이라 너무 좁음으로 제외합니다. 기존 스트레스 DSR 계산기의 상환 기간 입력에 30년은 360개월이라는 예시를 넣었습니다. 계산식·요율·전송 방식은 그대로입니다. 운영 390·1440px에서 정상·경계·오류 입력, 키보드 제출·복사·초기화와 외부 요청 0건을 확인했습니다. 19:44 KST 기준 최근 성공 뉴스 예약은 당일 00:54 KST 시작으로 직전 30분 밖이었습니다. 19:45 KST 수동 보완은 빌드·Chromium 뉴스 감사·Pages 배포에 성공했습니다. 원본 로그 저장소는 접근 불가였으나 Actions 주석은 기사 112건·피드 실패 0건이며 운영 스냅샷에서도 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다. 앞선 14:13 KST 점검: " + afternoonFeatureReview.reason,
  sources: [
    decEveningComparison,
    retryDatalab,
    { label: "모바일 네이버 데이터랩 (접근 불가)", url: "https://m.datalab.naver.com/trendResult.naver?hashKey=N_ea0b6315eebcd79dda52ac697acbfc25" },
    { label: "AnyHelp 도구 목록 (접근 불가)", url: "https://anyhelp.me/ko/" },
    { label: "K-패스 (접근 불가)", url: "https://korea-pass.kr/" },
    modooCardPolicy, decEvPolicy,
    { label: "스트레스 DSR 계산기", url: "https://everyhub.github.io/tools/stress-dsr/" },
    { label: "상환 기간 안내 · 필수 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46862549141" },
    { label: "금융위원회 후속 자료 (재조회 접근 불가)", url: "https://www.fsc.go.kr/no010101/85432" },
    { label: "한국주택금융공사 상환방식 안내 (재조회 접근 불가)", url: "https://www.hf.go.kr/ko/sub01/sub01_01_01.do" },
    { label: "뉴스 · 19:45 KST 수동 보완 빌드·배포 성공 (기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46864320110" },
    ...afternoonFeatureReview.sources,
  ],
};

const decThirdDemand = { label: "네이버 데이터랩 · 5개 후보 일간 비교 (2026-11-01~12-02, 상대 지수)", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_933ff0341606d2d072cee3df8ed01e98" };
const militaryServiceAct = { label: "국가법령정보센터 · 병역법 제18조·제19조 (현역병 복무기간과 조정)", url: "https://www.law.go.kr/법령/병역법" };
const militaryServiceDecree = { label: "국가법령정보센터 · 병역법 시행령 제27조 (입영한 날부터 기산)", url: "https://www.law.go.kr/법령/병역법시행령" };
const socialServicePolicy = { label: "대한민국 정책브리핑 · 사회복무요원 21개월 복무기간 언급", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148966925" };
const mmaDuration = { label: "병무청 · 입영신청 절차 및 복무기간 (접근 불가)", url: "https://www.mma.go.kr/minwon/contents.do?mc=mma0000728" };
const dateDifferenceTool = { label: "디데이·날짜 차이 계산기", url: "https://everyhub.github.io/tools/date-difference/" };

const decThirdMorningReview = {
  reviewedAt: "2026-12-03 09:13",
  outcome: "추가 없음",
  reason: "네이버 데이터랩 2026-11-01~12-02 국내 일간 비교에서 ‘전역일 계산기’는 32일 모두 양의 상대 지수(평균 27.46)로 이미 제공 중인 BMI 계산기(31.26)와 비슷했고, ‘학점 계산기’ 32.84, ‘연말정산 계산기’ 11.12, ‘출산예정일 계산기’ 2.29였습니다. 상대 지수이며 절대 검색량은 아닙니다. 전역일은 수요가 확인됐지만 병역법 제18조는 육군 2년·해군 2년 2개월·공군 2년 3개월이고 현재 18·20·21개월은 제19조에 따른 국방부 조정입니다. 병무청·국방부 원문이 접근 불가여서 군별 현재 복무기간을 공식 원문으로 전수 확인하지 못해 보류합니다. 학점은 대학마다 만점과 환산 기준이 달라 공통 공식 기준이 없어 제외, 출산예정일은 상대 수요가 낮아 보류, 연말정산은 2026년 귀속 공식 안내 대조 전이라 보류를 유지합니다. 대신 기존 디데이 계산기에 두 날짜의 요일과, 지난 날을 1일째로 센 날수(예: D+99는 100일째)를 함께 표시했습니다. Google Trends는 HTTP 429였습니다. 커밋 9457233의 필수 5개 브라우저 감사와 Pages 배포가 성공했습니다. 09:47 KST 기준 최근 성공 뉴스 예약(12월 2일 22:48 KST)은 직전 30분 밖이어서 수동 보완을 실행했고 기사 112건·피드 실패 0건이었습니다. 수동 실행은 예약 성공으로 세지 않습니다. 앞선 12월 2일 19:13 KST 점검: " + eveningFeatureReview.reason,
  sources: [
    decThirdDemand, militaryServiceAct, militaryServiceDecree, socialServicePolicy, mmaDuration, dateDifferenceTool,
    { label: "디데이 개선 · 필수 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47004022542" },
    { label: "뉴스 · 09:47 KST 수동 보완 성공 (기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47006179994" },
    { label: "Google Trends · 한국 최근 1개월 (HTTP 429)", url: "https://trends.google.com/trends/explore?date=today%201-m&geo=KR&q=BMI%20%EA%B3%84%EC%82%B0%EA%B8%B0" },
    ...eveningFeatureReview.sources,
  ],
};

const decThirdAfternoonDemand = { label: "Google Trends · 한국 11월 2일~12월 2일 일간 비교 (HTTP 429)", url: "https://trends.google.com/trends/explore?date=2026-11-02%202026-12-02&geo=KR&q=" + ["온라인 타이머", "QR 코드 리더", "PDF 페이지 번호 넣기", "글자 수 세기"].map(encodeURIComponent).join(",") };
const qrToolSearch = { label: "네이버 · 온라인 QR 코드 읽기 도구 검색 (수요 집계 아님)", url: "https://search.naver.com/search.naver?query=" + encodeURIComponent("온라인 QR 코드 리더 이미지 읽기") };
const confirmedBudget = { label: "정책브리핑 · 2027년 예산 확정", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977090" };
const taxGuide = { label: "국세청 · 연말정산 종합 안내", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2304&cntntsId=238938" };
const textCompareTool = { label: "텍스트 비교 도구", url: "https://everyhub.github.io/tools/text-compare/" };

const decThirdAfternoonReview = {
  reviewedAt: "2026-12-03 14:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-02~12-02의 QR 코드 리더·PDF 페이지 번호 넣기를 기존 온라인 타이머·글자 수 세기와 비교하려 했으나 Google Trends HTTP 429, 네이버 데이터랩 데스크톱·모바일 접근 불가로 최근 수요 원본 집계를 확보하지 못했습니다. 급상승 RSS 10건에는 일치 검색어가 없었지만 수요가 없다는 뜻은 아닙니다. 네이버 검색에서 ZXing 등 QR 읽기 사례는 찾았지만 검색량 근거가 아니며 ISO·덴소웨이브 표준 자료와 Adobe PDF 도구는 접근 불가였습니다. 2027년 확정 예산의 서민금융 확대는 세부 적용 요건 확인 전 보류하고, 전기차·핵심부품 생산세액공제 추진안은 특정 제조 기업 대상이라 너무 좁음으로 기존 제외를 유지합니다. 국세청 2026년 개정세법 요약·서식과 귀속연도 신고안내 전체는 구분해 연말정산 계산기도 보류합니다. 대신 기존 텍스트 비교에서 다른 줄이 100개를 넘으면 결과와 복사 내용에 처음 100개만 표시한다고 안내합니다. 입력을 고치면 이전 결과는 지워집니다. " +
    "커밋 f159b67에서 npm test 130건과 로컬 필수 5개 프로필이 통과했고 Pages 감사·배포와 운영 390·1440px 동작을 확인했습니다. 14:37 KST 기준 최신 성공 뉴스 예약은 전날 22:48 KST로 직전 30분 밖이었습니다. 14:37 KST 수동 보완은 빌드·Chromium 뉴스 감사·Pages 배포 성공이며, 원본 로그는 접근 불가였으나 Actions 빌드 주석은 기사 112건·피드 실패 0건이고 운영 스냅샷은 14개 피드·112건입니다. 수동 실행은 예약 성공으로 세지 않습니다. 이전 12월 3일 " + decThirdMorningReview.reviewedAt.slice(-5) + " KST: " + decThirdMorningReview.reason,
  sources: [
    decThirdAfternoonDemand, retryDatalab,
    { label: "모바일 네이버 데이터랩 (접근 불가)", url: "https://m.datalab.naver.com/keyword/trendSearch.naver" },
    { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    qrToolSearch,
    { label: "QR 코드 ISO/IEC 18004 표준 (접근 불가)", url: "https://www.iso.org/standard/83389.html" },
    { label: "덴소웨이브 · QR 코드 소개 (접근 불가)", url: "https://www.qrcode.com/en/" },
    { label: "Adobe Acrobat · PDF 페이지 번호 넣기 (접근 불가)", url: "https://www.adobe.com/acrobat/online/add-page-numbers-to-pdf.html" },
    confirmedBudget, decEvPolicy, taxGuide, textCompareTool,
    { label: "텍스트 비교 개선 · 필수 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47042519968" },
    { label: "최신 성공 뉴스 예약 · 12월 2일 22:48 KST", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46895448099" },
    { label: "뉴스 · 14:37 KST 수동 보완 빌드·배포 성공 (기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47043975071" },
    { label: "W3C · High Resolution Time (재조회 접근 불가)", url: "https://www.w3.org/TR/hr-time-3/" },
    { label: "정책브리핑 · 12월 시행법령 (재조회 접근 불가)", url: "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658" },
    ...decThirdMorningReview.sources,
  ],
};

const decThirdEveningDemand = { label: "Google Trends · 한국 11월 3일~12월 3일 비교 (HTTP 429)", url: "https://trends.google.com/trends/explore?date=2026-11-03%202026-12-03&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%ED%95%99%EC%A0%90%20%EA%B3%84%EC%82%B0%EA%B8%B0" };
const pdfPageNumberSearch = { label: "네이버 검색 · PDF 페이지 번호 도구 사례", url: "https://search.naver.com/search.naver?query=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8" };
const workdaysTool = { label: "근무일수·영업일 계산기", url: "https://everyhub.github.io/tools/workdays/" };

export const decThirdEveningReview = {
  reviewedAt: "2026-12-03 19:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-03~12-03의 ‘PDF 페이지 번호 넣기’, ‘온라인 타이머’, ‘학점 계산기’를 비교하려 했으나 Google Trends HTTP 429, 네이버 데이터랩 데스크톱·모바일 접근 불가로 최근 수요 원본 집계를 확보하지 못했습니다. 급상승 RSS 10건에는 세 검색어와 일치하는 항목이 없었지만 수요 없음으로 해석하지 않습니다. 네이버 검색의 PDF24·iLovePDF는 도구 사례일 뿐이며 Adobe·iLovePDF·Smallpdf 도구 페이지는 직접 조회 시 접근 불가였습니다. 온라인 타이머는 기존 기능이고 학점 계산기는 전국 공통 공식 기준이 없어 기존 제외를 유지합니다. 정책브리핑의 전기차·핵심부품 생산세액공제는 특정 제조 기업에만 해당하는 추진안이라 너무 좁음으로 제외를 유지하고, 2027년 확정 예산 브리핑 재조회는 접근 불가였습니다. 기존 근무일수 계산의 결과와 복사문에 시작일·종료일을 포함한 기간을 표시합니다. 계산 기준과 공식 공휴일 값은 바꾸지 않았습니다. " +
    "커밋 37863cf의 npm test 130건과 필수 5개 브라우저 감사 문제 0건, Pages 배포 성공 및 운영 390·1440px 기간 표시·복사·입력 검증을 확인했습니다. 19:50·20:12 KST 기준 최근 성공 뉴스 예약은 12월 2일 22:48 KST로 직전 30분 밖이었습니다. 19:51 KST 수동 보완은 빌드에 성공했고 내용이 같아 배포를 생략했습니다. 20:12 KST 수동 보완은 뉴스 Chromium 감사와 Pages 배포에 성공했습니다. 두 실행 모두 Actions 주석 기준 기사 112건·피드 실패 0건이며 원본 빌드 로그는 접근 불가입니다. 수동 실행은 예약 성공으로 세지 않습니다. 이전 12월 3일 " + decThirdAfternoonReview.reviewedAt.slice(-5) + " KST: " + decThirdAfternoonReview.reason,
  sources: [
    decThirdEveningDemand, retryDatalab, pdfPageNumberSearch, workdaysTool,
    { label: "한국천문연구원 · 2027년 월력요항", url: "https://astro.kasi.re.kr/life/post/almanac?year=2027" },
    { label: "근무일수 개선 · 필수 5개 브라우저 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47087922555" },
    { label: "최신 성공 뉴스 예약 · 12월 2일 22:48 KST", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/46895448099" },
    { label: "19:51 KST 뉴스 수동 보완 · 빌드 성공, 내용 변경 없음", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47090193620" },
    { label: "20:12 KST 뉴스 수동 보완 · 뉴스 감사와 Pages 배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47093639547" },
    ...decThirdAfternoonReview.sources,
  ],
};

const decFourthDemand = {
  label: "Google Trends · 한국 11월 3일~12월 3일 일간 비교 (HTTP 429)",
  url: "https://trends.google.com/trends/explore?date=2026-11-03%202026-12-03&geo=KR&q=" + ["PDF 페이지 번호 넣기", "학점 계산기", "QR 코드 리더"].map(encodeURIComponent).join(","),
};
const chemicalFacilityPolicy = { label: "화학물질안전원 · 개정 취급시설 기준 해설서 보도자료", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792288" };
const worldTimeTool = { label: "세계 시간·시차 변환기", url: "https://everyhub.github.io/tools/world-time/" };
const timeZoneData = { label: "IANA 시간대 데이터 저장소 · 서울(Asia/Seoul)", url: "https://github.com/eggert/tz/blob/main/asia" };
const decFourthSchedule = { label: "최신 성공 뉴스 예약 · 12월 4일 01:29 KST", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47151248696" };
export const decFourthMorningReview = {
  reviewedAt: "2026-12-04 09:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-03~12-03의 ‘PDF 페이지 번호 넣기’, ‘학점 계산기’, ‘QR 코드 리더’를 비교하려 했으나 Google Trends HTTP 429, 네이버 데이터랩 데스크톱 접근 오류 및 모바일 DNS 조회 실패로 원본 집계를 확보하지 못했습니다. 한국 급상승 RSS 10건에 세 검색어가 없었다는 사실만으로 수요가 없다고 판단하지 않습니다. 네이버 검색에서 PDF24·iLovePDF를 확인했으나 이용 사례일 뿐이며 Adobe·PDF24·iLovePDF 원문은 접근 불가였습니다. QR 읽기는 수요와 ISO·덴소웨이브 표준 원문 접근 불가로 보류하고, 학점 계산은 전국 공통 공식 기준이 없어 기존 제외를 유지합니다. 정책브리핑의 모두의카드 청소년 확대는 지역별 환급 세부 기준과 수요 확인 전까지 보류(K-패스 원문 접근 불가), 개정 유해화학물질 취급시설 자체 점검 도구는 특정 사업장 대상이라 너무 좁음으로 제외했습니다. 12월 시행법령 브리핑도 응답 시간 초과로 접근 불가였습니다. " +
    "기존 세계 시간·시차 변환기의 결과 및 복사문에 서울 기준 전날·다음 날 표시를 추가하고 입력을 수정하면 이전 결과를 지웁니다. 시간대와 서머타임 계산은 그대로입니다. IANA 웹사이트와 ECMA-402 원문은 접근 불가였지만 IANA 시간대 데이터 저장소에서 서울 기준을 확인했습니다. 필수 5개 브라우저 감사와 Pages 배포가 성공했으며 운영 390·1440px에서 변경을 확인했습니다. 배포 후에도 최신 성공 뉴스 예약은 12월 4일 01:29 KST 시작으로 직전 30분 밖이었습니다. 09:45 KST 수동 보완이 빌드·배포에 성공했고 운영 뉴스는 14개 피드·112건입니다. 두 실행의 Actions 주석은 각각 기사 112건·피드 실패 0건이며 원본 빌드 로그는 접근 불가입니다. 수동 보완은 예약 성공으로 세지 않습니다. " +
    "이전 12월 3일 19:13 KST: " + decThirdEveningReview.reason,
  sources: [
    decFourthDemand, retryDatalab, pdfPageNumberSearch,
    { label: "한국 Google Trends 급상승 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "모바일 네이버 데이터랩 (접근 불가)", url: "https://m.datalab.naver.com/keyword/trendSearch.naver" },
    { label: "Adobe PDF 쪽 번호 넣기 (접근 불가)", url: "https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html" },
    { label: "PDF24 쪽 번호 도구 (접근 불가)", url: "https://tools.pdf24.org/ko/add-page-numbers" },
    { label: "iLovePDF 쪽 번호 도구 (접근 불가)", url: "https://www.ilovepdf.com/ko/add_pdf_page_number" },
    { label: "QR 코드 ISO/IEC 18004 (접근 불가)", url: "https://www.iso.org/standard/83389.html" },
    { label: "덴소웨이브 QR 코드 안내 (접근 불가)", url: "https://www.qrcode.com/en/" },
    modooCardPolicy, chemicalFacilityPolicy, decLawsBriefing, worldTimeTool, timeZoneData, decFourthSchedule,
    { label: "세계 시간 개선 Pages 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47236791761" },
    { label: "뉴스 수동 보완 · 12월 4일 09:45 KST", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47238403504" },
    { label: "IANA 시간대 데이터베이스 (접근 불가)", url: "https://www.iana.org/time-zones" },
    { label: "ECMA-402 날짜·시간 표시 표준 (접근 불가)", url: "https://tc39.es/ecma402/#sec-intl-datetimeformat-prototype-formattoparts" },
    { label: "K-패스 (접근 불가)", url: "https://korea-pass.kr/" },
    ...decThirdEveningReview.sources,
  ],
};

const decFourthAfternoonDemand = {
  label: "Google Trends · 한국 11월 4일~12월 3일 비교 (접근 불가: HTTP 429)",
  url: "https://trends.google.com/trends/explore?date=2026-11-04%202026-12-03&geo=KR&q=" + ["PDF 페이지 번호 넣기", "QR 코드 리더", "PDF 합치기"].map(encodeURIComponent).join(","),
};
const factoryAiPolicy = { label: "정책브리핑 · 제조 AI 전문인력 양성", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977121" };
const policyNewsList = { label: "정책브리핑 · 정책뉴스 목록", url: "https://www.korea.kr/news/policyNewsList.do" };
const pdfMergeTool = { label: "기존 PDF 합치기", url: "https://everyhub.github.io/tools/pdf-merge/" };
const pdfMergeDeployment = { label: "PDF 합치기 · 필수 5개 브라우저 감사 및 Pages 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47275519712" };
const decFourthAfternoonNews = { label: "뉴스 수동 보완 · 12월 4일 14:50 KST", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47276836192" };

export const decFourthAfternoonReview = {
  reviewedAt: "2026-12-04 14:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-04~12-03의 ‘PDF 페이지 번호 넣기’와 ‘QR 코드 리더’를 기존 ‘PDF 합치기’와 비교하려 했으나 Google Trends HTTP 429 및 네이버 데이터랩 데스크톱 접근 오류·모바일 접근 불가로 원본 집계를 확보하지 못했습니다. 한국 급상승 RSS 10건에도 세 검색어와 일치하는 항목은 없었지만 수요가 없다는 뜻은 아닙니다. 네이버에서 Adobe·PDF24·iLovePDF 도구 사례를 확인했으나 방문·검색 수요를 보여 주지는 않습니다. 도구 원문과 QR 코드 표준 자료는 접근 불가여서 보류합니다. PDF 합치기는 기존 기능으로 중복입니다. 정책브리핑에서 제조 AI 전문인력 양성 발표를 확인했고, 관련 자격 확인 도구는 특정 직군 대상이라 너무 좁음으로 제외했습니다(세부 본문 접근 불가). " +
    "기존 PDF 합치기에 최소 파일 수와 현재 선택 개수를 표시합니다. 파일 처리와 전송 방식은 그대로입니다. 커밋 6195cb4의 로컬 테스트 134건·필수 5개 브라우저 감사·Pages 배포가 성공했고, 운영 390·1440px에서 표시·한 파일 오류·결과 저장·복사·초기화와 외부 요청 0건을 확인했습니다. " +
    "14:50 KST에 확인한 최신 성공 뉴스 예약(12월 4일 01:29 KST)은 직전 30분 밖이었습니다. 14:50 KST 수동 보완은 빌드 성공, 내용·커밋 동일로 뉴스 감사·배포 생략입니다. Actions 주석 기준 예약은 기사 112건·피드 실패 0건, 수동은 기사 112건·피드 실패 1건으로 운영 뉴스는 14개 피드·112건입니다. 원본 로그 저장소는 접근 불가이며 피드 실패 상세 원인은 미확인입니다. 수동 실행은 예약 성공으로 세지 않습니다. 이전 12월 4일 09:13 KST: " + decFourthMorningReview.reason,
  sources: [
    decFourthAfternoonDemand, retryDatalab, pdfPageNumberSearch,
    { label: "한국 Google Trends 급상승 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "모바일 네이버 데이터랩 (접근 불가)", url: "https://m.datalab.naver.com/" },
    { label: "Adobe PDF 쪽 번호 도구 (접근 불가)", url: "https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html" },
    { label: "iLovePDF 쪽 번호 도구 (접근 불가)", url: "https://www.ilovepdf.com/ko/add_pdf_page_number" },
    { label: "PDF24 쪽 번호 도구 (접근 불가)", url: "https://tools.pdf24.org/ko/add-page-numbers" },
    { label: "QR 코드 ISO/IEC 18004 (접근 불가)", url: "https://www.iso.org/standard/83389.html" },
    { label: "덴소웨이브 QR 안내 (접근 불가)", url: "https://www.qrcode.com/en/" },
    policyNewsList, factoryAiPolicy, pdfMergeTool, pdfMergeDeployment, decFourthSchedule, decFourthAfternoonNews,
    ...decFourthMorningReview.sources,
  ],
};

const decFourthEveningDemand = {
  label: "네이버 데이터랩 · 계산기 5개 주제 일간 비교 (2026-11-03~12-03, 증여세 계산기 평균 45.20)",
  url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_a7b73d83ebd32e65830b2bad85fdce99",
};
const decFourthEveningDemandFirst = {
  label: "네이버 데이터랩 · 웹 도구·계산기 5개 주제 일간 비교 (2026-11-03~12-03, PDF 페이지 번호 넣기 평균 0.43)",
  url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_13dd16644993948793c294de8e849aea",
};
const giftTaxTool = { label: "증여세 계산기", url: "https://everyhub.github.io/tools/gift-tax/" };
const giftTaxSources = [
  { label: "국가법령정보센터 · 상속세 및 증여세법 제53조 (증여재산 공제)", url: "https://www.law.go.kr/법령/상속세및증여세법/제53조" },
  { label: "국가법령정보센터 · 상속세 및 증여세법 제55조 (과세표준·과세최저한 50만 원 미만)", url: "https://www.law.go.kr/법령/상속세및증여세법/제55조" },
  { label: "국가법령정보센터 · 상속세 및 증여세법 제56조 (증여세 세율)", url: "https://www.law.go.kr/법령/상속세및증여세법/제56조" },
  { label: "국가법령정보센터 · 상속세 및 증여세법 제57조 (세대생략 할증과세)", url: "https://www.law.go.kr/법령/상속세및증여세법/제57조" },
  { label: "국가법령정보센터 · 상속세 및 증여세법 제69조 (신고세액 공제 3%)", url: "https://www.law.go.kr/법령/상속세및증여세법/제69조" },
  { label: "국세청 · 증여세 세액계산 흐름도", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2340&cntntsId=7728" },
  { label: "국가법령정보센터 · 국고금 관리법 제47조 (10원 미만 절사)", url: "https://www.law.go.kr/법령/국고금관리법/제47조" },
];

const giftTaxDeployment = {
  label: "Pages 배포 성공 (커밋 2431b51, 필수 5개 브라우저 감사 포함)",
  url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47319526990",
};
const decFourthEveningSchedule = {
  label: "Refresh news 예약 성공 (2026-12-04 17:59 KST 시작)",
  url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47302328399",
};
const decFourthEveningNews = {
  label: "Refresh news 수동 보완 성공 (2026-12-04 20:00 KST, 빌드·배포)",
  url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47321235533",
};

export const decFourthEveningReview = {
  reviewedAt: "2026-12-04 19:13",
  outcome: "증여세 계산기 선정·구현",
  reason: "네이버 데이터랩 2026-11-03~12-03(31일, 전체) 정확 일치 도구 검색어 비교에서 ‘증여세 계산기’가 31일 모두 양의 상대 지수(평균 45.20, 최소 31.83·최대 58.90)로 신규 후보 중 가장 높았습니다(비교 기준 기존 자동차세 계산기 75.51, 퇴직소득세 계산기 24.66, 상속세 계산기 21.80, 월세 세액공제 계산기 0일). 상대 지수이며 절대 검색량은 아닙니다. 1차 비교에서 ‘PDF 페이지 번호 넣기’는 5일만 양수(평균 0.43)로 낮았고, QR 코드 리더는 표준 원문 접근 불가로 보류를 유지합니다. Google Trends 비교는 HTTP 429, 정책브리핑 정책뉴스 목록·보도자료 상세 일부는 연결 시간 초과(접근 불가)였습니다. 기존 증여재산공제 한도 계산기는 공제 한도만 확인하므로, 상속세 및 증여세법 제26·53·55·56·57·69조와 국세청 증여세 세액계산 흐름도, 국고금 관리법 제47조 원문을 대조해 /tools/gift-tax/ 증여세 계산기 1건을 구현했습니다. 국내 거주자 일반 증여의 기본 공제·과세최저한(50만 원 미만 비과세)·누진세율(10~50%)·세대생략 할증(30%·미성년 20억 원 초과 40%)·기한 내 신고세액공제(3%)와 10원 미만 절사만 브라우저 안에서 계산하며 외부 전송은 0건입니다. 혼인·출산 추가 공제, 종전 증여 합산, 부담부증여, 특례세율·가산세는 제외합니다. 커밋 2431b51의 로컬 테스트 136건·필수 5개 브라우저 감사 문제 0건과 Pages 배포(#47319526990) 성공, 운영 390·1440px 동작·외부 요청 0건을 확인했습니다. 20:00 KST 기준 최신 성공 뉴스 예약(17:59 KST)이 직전 30분 밖이어서 수동 보완(#47321235533)을 실행해 빌드·배포 성공을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다. 이전 12월 4일 14:13 KST: " + decFourthAfternoonReview.reason,
  sources: [
    decFourthEveningDemand, decFourthEveningDemandFirst, giftTaxTool, giftTaxDeployment,
    decFourthEveningSchedule, decFourthEveningNews,
    ...giftTaxSources,
    ...decFourthAfternoonReview.sources,
  ],
};

const decFifthDemand = {
  label: "Google Trends · 한국 11월 4일~12월 4일 검색어 비교 (접근 불가, HTTP 429)",
  url: "https://trends.google.com/trends/explore?date=2026-11-04%202026-12-04&geo=KR&q=" + ["퇴직소득세 계산기", "상속세 계산기", "증여세 계산기", "PDF 페이지 번호 넣기"].map(encodeURIComponent).join(","),
};
const ruralIncomePolicy = { label: "농림축산식품부 · 농어촌 기본소득 시범사업 36개 군 확대 발표", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977281" };
const giftDeadline = { label: "국세청 · 증여세 신고·납부기한", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2342&cntntsId=7730" };
const retirementIncomeTax = { label: "국세청 · 퇴직소득 안내", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6443&cntntsId=7885" };

export const decFifthMorningReview = {
  reviewedAt: "2026-12-05 09:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-04~12-04 퇴직소득세 계산기·상속세 계산기·PDF 페이지 번호 넣기를 기존 증여세 계산기와 비교하려 했으나 Google Trends HTTP 429, 데스크톱 데이터랩 오류 화면과 모바일 DNS 오류로 원본 집계를 확인하지 못했습니다. 급상승 RSS 10건과 네이버에서 검색된 Adobe·iLovePDF 동종 도구는 반복 수요의 근거가 아닙니다. Adobe 도구·ISO 표준 원문과 국세청 퇴직소득세 계산방법 상세는 접근 불가였습니다. 정책브리핑의 농어촌 기본소득 시범사업 확대는 지정 군 주민만 해당해 너무 좁음으로 제외합니다. 청소년복지시설 퇴소 청소년 지원은 상세 원문 접근 불가입니다. 기존 증여세 계산기의 입력란에 국세청 법정 신고기한을 표시하며 계산식은 유지합니다. 커밋 71f1fbc의 로컬 테스트 138건, 필수 브라우저 5개 프로필 문제 0건, Pages 감사·배포와 운영 390·1440px에서 안내·입력 검증·조작 중 요청 0건을 확인했습니다. 09:36 KST에 본 최신 성공 뉴스 예약(02:53 KST 시작)은 직전 30분 밖이었고, 09:37 KST 수동 보완은 빌드·뉴스 감사·배포에 성공했습니다. 두 실행은 Actions 주석 기준 기사 112건·피드 실패 0건, 원본 빌드 로그는 접근 불가입니다. 운영 스냅샷은 14개 피드·112건입니다. 수동 실행은 예약 성공으로 세지 않습니다.",
  sources: [
    decFifthDemand,
    { label: "뉴스 후속 · 09:52 KST 시작 예약(10:00 KST 빌드·뉴스 감사·Pages 배포 성공, 기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47457450358" },
    { label: "네이버 데이터랩 · 데스크톱 (접근 불가)", url: "https://datalab.naver.com/keyword/trendSearch.naver" },
    { label: "네이버 데이터랩 · 모바일 (접근 불가)", url: "https://m.datalab.naver.com/" },
    { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "네이버 · PDF 쪽 번호 도구 검색 (수요 집계 아님)", url: "https://search.naver.com/search.naver?query=" + encodeURIComponent("PDF 쪽 번호 넣기") },
    { label: "Adobe · PDF 쪽 번호 도구 (접근 불가)", url: "https://www.adobe.com/acrobat/online/add-page-numbers-to-pdf.html" },
    { label: "ISO · PDF 표준 (접근 불가)", url: "https://www.iso.org/standard/75839.html" },
    retirementIncomeTax,
    { label: "국세청 · 퇴직소득세 계산방법 상세 (접근 불가)", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880" },
    ruralIncomePolicy,
    { label: "정책브리핑 · 청소년복지시설 퇴소 청소년 지원 상세 (접근 불가)", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977196" },
    giftDeadline, giftTaxTool,
    { label: "증여세 신고기한 안내 · Pages 필수 5개 브라우저 감사·배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47454399746" },
    { label: "최신 성공 뉴스 예약 · 02:53 KST 시작(직전 30분 밖)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47391786592" },
    { label: "뉴스 수동 보완 · 09:37 KST(기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47455673653" },
    { label: "운영 뉴스", url: "https://everyhub.github.io/news/" },
  ],
};

const decFifthAfternoonDemandFirst = {
  label: "네이버 데이터랩 · 세금·취등록세 5개 계산기 일간 비교 (2026-11-04~12-04, 퇴직소득세 계산기 평균 23.73)",
  url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_094f892233a167ebad8899296d635c0a",
};
const decFifthAfternoonDemandSecond = {
  label: "네이버 데이터랩 · 금융·세금 5개 계산기 일간 비교 (2026-11-04~12-04, 퇴직소득세 계산기 평균 21.31)",
  url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_c351ac743ff2ce7b2484987345022f17",
};
const retirementTaxTool = { label: "퇴직소득세 계산기", url: "https://everyhub.github.io/tools/retirement-income-tax/" };
const retirementTaxSources = [
  { label: "국가법령정보센터 · 소득세법 제48조 (퇴직소득공제)", url: "https://www.law.go.kr/법령/소득세법/제48조" },
  { label: "국가법령정보센터 · 소득세법 제55조 (세율)", url: "https://www.law.go.kr/법령/소득세법/제55조" },
  { label: "국가법령정보센터 · 지방세법 제103조의13 (개인지방소득세 특별징수 10%)", url: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1000226093" },
  { label: "국세청 · 퇴직소득세 계산방법", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880" },
  { label: "국가법령정보센터 · 국고금 관리법 제47조 (10원 미만 절사)", url: "https://www.law.go.kr/법령/국고금관리법/제47조" },
  { label: "국가법령정보센터 · 지방세기본법 제59조 (지방세 끝수 계산)", url: "https://www.law.go.kr/법령/지방세기본법/제59조" },
];
const exportSupportPolicy = { label: "정책브리핑 · 관세청 '모두의 수출' 종합대책 추진", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977262" };

export const decFifthAfternoonReview = {
  reviewedAt: "2026-12-05 14:13",
  outcome: "퇴직소득세 계산기 선정·구현",
  reason: "네이버 데이터랩 2026-11-04~12-04(31일, 한국 전체) 정확 일치 도구 검색어 비교에서 ‘퇴직소득세 계산기’가 31일 모두 양의 상대 지수(1차 비교 평균 23.73, 최소 6.67·최대 34.66; 비교 기준 기존 증여세 계산기 43.22, 양도소득세 계산기 68.36, 상속세 계산기 20.84, 자동차 취등록세 계산기 19.88 / 2차 비교 평균 21.31)를 기록했습니다. 상대 지수이며 절대 검색량은 아닙니다. 양도소득세는 1세대 1주택 비과세·조정대상지역 중과·장기보유특별공제 등 개별 예외가 많아 보류했고, 중도상환수수료는 금융사별 요율이 달라 단일 공식 요율표가 없어 보류했습니다. 상속세·자동차 취등록세는 회당 1건 원칙으로 보류, 인지세 계산기는 31일 중 1일만 양수(0.53)로 낮아 보류했습니다. Google Trends API 비교는 HTTP 429(접근 불가), 급상승 RSS 10건은 도구 수요 근거가 아닙니다. 정책브리핑의 관세청 ‘모두의 수출’ 종합대책은 수출 유망기업 대상이라 너무 좁음으로 제외했습니다. 기존 퇴직금 계산기는 세전 퇴직금만 계산하므로, 소득세법 제48조·제55조, 지방세법 제103조의13, 국고금 관리법 제47조, 지방세기본법 제59조와 국세청 퇴직소득세 계산방법 원문(20년·1억 원 사례 산출세액 112만 원)을 대조해 /tools/retirement-income-tax/ 퇴직소득세 계산기 1건을 구현했습니다. 임원 퇴직소득 한도 초과분, 종전 퇴직소득 합산, 2015년 이전 경과규정, IRP 과세이연·연금수령 감면은 제외하며 입력값은 브라우저 안에서만 처리합니다. 커밋 fe48dcf의 로컬 테스트 140건, 필수 5개 브라우저 프로필 감사 문제 0건, Pages 배포(#47485027461) 성공 및 운영 390·1440px 동작(가로 넘침·콘솔 오류·외부 요청 0건, 사이트맵 반영)을 확인했습니다. 14:50 KST 기준 최신 성공 뉴스 예약(#47457450358, 09:52 KST 시작)이 직전 30분 밖이어서 14:51 KST 수동 보완(#47485922770)을 실행해 빌드·배포 성공(Actions 주석 기준 기사 112건·피드 실패 0건, 원본 빌드 로그 접근 불가)과 운영 뉴스 HTTP 200을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
  sources: [
    decFifthAfternoonDemandFirst, decFifthAfternoonDemandSecond, retirementTaxTool,
    ...retirementTaxSources,
    exportSupportPolicy,
    { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "퇴직소득세 계산기 · Pages 필수 5개 브라우저 감사·배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47485027461" },
    { label: "최신 성공 뉴스 예약 · 09:52 KST 시작(직전 30분 밖)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47457450358" },
    { label: "뉴스 수동 보완 · 14:51 KST(기사 112건·피드 실패 0건, Actions 주석)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47485922770" },
    { label: "운영 뉴스", url: "https://everyhub.github.io/news/" },
    ...decFifthMorningReview.sources,
  ],
};

const decFifthEveningDemand = {
  label: "Google Trends · 최근 1개월 한국 PDF 페이지 번호 넣기·페이지 추출 비교 (접근 불가)",
  url: "https://trends.google.com/trends/explore?date=today%201-m&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EC%B6%94%EC%B6%9C",
};
const immigrationInnovation = {
  label: "정책브리핑 · 법무부 이민정책·행정 혁신 발표회",
  url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792401",
};

export const decFifthEveningReview = {
  reviewedAt: "2026-12-05 19:13",
  outcome: "추가 없음",
  reason: "한국 최근 1개월의 PDF 페이지 번호 넣기와 기존 PDF 페이지 추출을 비교했으나 Google Trends HTTP 429, 네이버 데이터랩 데스크톱 접근 오류·모바일 DNS 오류로 원본 집계를 확보하지 못했습니다. 급상승 RSS 10건에는 일치 항목이 없었고 네이버에서 찾은 Adobe 동종 도구는 검색 수요 집계가 아닙니다. Adobe·PDF24 원문은 접근 불가였습니다. 법무부 이민정책·행정 혁신 발표회 후속 도구는 행정 실무에 한정되어 너무 좁음으로 제외했습니다. 대신 기존 퇴직소득세 계산기의 1년 미만 근속기간 선택란에 입력 예시를 추가했습니다. 계산식은 유지했으며 로컬 테스트 142건, 필수 브라우저 5개 감사·Pages 배포 및 운영 390·1440px 동작(조작 중 요청 0건)을 확인했습니다. 19:46 KST 기준 최신 성공 뉴스 예약은 17:57 KST 시작으로 직전 30분 밖이었습니다. 19:46 KST 수동 보완의 빌드·뉴스 감사·배포는 성공했습니다(기사 112건·피드 실패 0건, Actions 주석). 원본 로그는 접근 불가였으며 수동 실행은 예약 성공으로 세지 않습니다.",
  sources: [
    decFifthEveningDemand,
    { label: "네이버 데이터랩 데스크톱 (접근 불가)", url: "https://datalab.naver.com/keyword/trendSearch.naver" },
    { label: "네이버 데이터랩 모바일 (접근 불가)", url: "https://m.datalab.naver.com/" },
    { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "네이버 · PDF 쪽 번호 도구 검색 (수요 집계 아님)", url: "https://search.naver.com/search.naver?query=" + encodeURIComponent("PDF 쪽 번호 넣기") },
    { label: "Adobe PDF 쪽 번호 도구 (접근 불가)", url: "https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html" },
    { label: "PDF24 쪽 번호 도구 (접근 불가)", url: "https://tools.pdf24.org/ko/add-page-numbers" },
    immigrationInnovation, retirementTaxTool, retirementTaxSources[0],
    { label: "입력 안내 · Pages 필수 5개 브라우저 감사·배포 성공", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47510245217" },
    { label: "19:46 KST 기준 최신 성공 뉴스 예약 · 17:57 KST 시작", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47501678203" },
    { label: "뉴스 수동 보완 · 19:46 KST 시작", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47511095059" },
    { label: "운영 뉴스", url: "https://everyhub.github.io/news/" },
  ],
};

const decSixthDemand = {
  label: "Google Trends · 한국 PDF 검색어 3개 비교 (2026-11-05~12-05, 접근 불가)",
  url: "https://trends.google.com/trends/explore?date=2026-11-05%202026-12-05&geo=KR&q=" + ["PDF 페이지 번호 넣기", "온라인 PDF 회전", "PDF 페이지 추출"].map(encodeURIComponent).join(","),
};
const tunaQuota = {
  label: "해양수산부 · 대형 참다랑어 어획 쿼터 발표",
  url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792434",
};
const pdfRotationSearch = {
  label: "네이버 · 온라인 PDF 회전 도구 검색 (수요 집계 아님)",
  url: "https://search.naver.com/search.naver?query=" + encodeURIComponent("온라인 PDF 회전 도구"),
};
const pdfStandard = {
  label: "Adobe 공개 PDF 1.7 표준 원문 (접근 불가)",
  url: "https://opensource.adobe.com/dc-acrobat-sdk-docs/standards/pdfstandards/pdf/PDF32000_2008.pdf",
};

export const decSixthMorningReview = {
  reviewedAt: "2026-12-06 09:13",
  outcome: "추가 없음",
  reason: "2026-11-05~12-05 한국의 PDF 쪽 번호 넣기·온라인 PDF 회전을 기존 PDF 페이지 추출과 비교했으나 Google Trends HTTP 429, 네이버 데이터랩 접근 오류·모바일 DNS 오류로 원본 집계를 확보하지 못했습니다. 급상승 RSS 10건에 해당 검색어가 없었고, 네이버의 Adobe 동종 도구 검색은 수요 집계가 아닙니다. Adobe·iLovePDF 동종 도구 원문과 PDF 표준 원문은 DNS 조회 실패로 접근 불가였습니다. 정부24·코레일+·홈택스 개선은 해당 공식 서비스에 반영할 사항이고, 참다랑어 어획 쿼터는 너무 좁음으로 제외했습니다. 대신 기존 전기요금 계산기에 당월 사용량 입력 예시(250kWh → 250)를 연결하고 필수 검사·Pages 배포·운영을 확인했습니다. 08:58 KST 성공 예약이 직전 30분 밖이어서 09:53 KST 수동 보완을 실행했습니다. 예약·수동 실행 모두 빌드·뉴스 감사·배포 성공, Actions 주석 기준 기사 112건·피드 실패 0건이며 원본 빌드 로그는 접근 불가였습니다. 운영 뉴스는 14개 피드·112건이고, 수동 실행은 예약 성공으로 세지 않습니다.",
  sources: [
    decSixthDemand,
    { label: "네이버 데이터랩 데스크톱 (접근 불가)", url: "https://datalab.naver.com/keyword/trendSearch.naver" },
    { label: "네이버 데이터랩 모바일 (접근 불가)", url: "https://m.datalab.naver.com/" },
    { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    pdfRotationSearch, pdfStandard,
    { label: "Adobe Acrobat · PDF 회전 (접근 불가)", url: "https://www.adobe.com/kr/acrobat/online/rotate-pdf.html" },
    { label: "iLovePDF · PDF 회전 (접근 불가)", url: "https://www.ilovepdf.com/ko/rotate_pdf" },
    { label: "정책브리핑 · 공공누리집 UI/UX 개선방안", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792407" },
    tunaQuota,
    { label: "한국전력 · 기본공급약관 별표 1 월간 전기요금표", url: "https://www.kepco.co.kr/c2r/FileDownload.do?fileNo=8N%2BKizBlI6ypFuwKp%2FtNgg%3D%3D&fileSeq=DIMtNyzfJ3kKEXQCksqfEQ%3D%3D" },
    { label: "기존 전기요금 계산기", url: "https://everyhub.github.io/tools/electricity-bill/" },
    { label: "착수 전 뉴스 예약 · 08:58 KST 시작", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47585227382" },
    { label: "전기요금 입력 안내 · Pages 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47589174057" },
    { label: "수동 뉴스 보완 · 09:53 KST 시작", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47590175146" },
  ],
};

const decSixthAfternoonDemand = {
  label: "Google Trends · 한국 11월 6일~12월 5일 검색어 비교 (HTTP 429)",
  url: "https://trends.google.com/trends/explore?date=2026-11-06%202026-12-05&geo=KR&q=" +
    ["PDF 페이지 번호 넣기", "온라인 PDF 회전", "글자 수 세기"].map(encodeURIComponent).join(","),
};
const damPilot = {
  label: "기후에너지환경부 · 덕적도 지하수저류댐 시범운영",
  url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792441",
};
const transitHearing = {
  label: "국토교통부 · 광역교통 기본·시행계획 공청회",
  url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792438",
};
export const decSixthAfternoonReview = {
  reviewedAt: "2026-12-06 14:13",
  outcome: "추가 없음",
  reason: "2026-11-06~12-05 한국의 ‘PDF 페이지 번호 넣기’와 ‘온라인 PDF 회전’을 기존 ‘글자 수 세기’와 비교하려 했으나 Google Trends HTTP 429, 네이버 데이터랩 데스크톱 접근 오류·모바일 DNS 오류로 원본 집계를 확보하지 못했습니다. 한국 급상승 RSS 10건에 일치 제목은 없었지만 수요가 없다는 뜻은 아닙니다. 네이버 검색에서 Adobe·iLovePDF 동종 도구는 찾았지만 검색 결과는 수요 집계가 아니며 Adobe 회전 도구와 ISO PDF 표준 페이지는 DNS 조회 실패로 접근 불가였습니다. 덕적도 지하수저류댐 시범운영은 대상이 너무 좁고, 광역교통 공청회는 확정 정책이 아닙니다. 대신 기존 디데이 계산기에 기준일(오늘)과 목표일(예정일 또는 시작일) 선택 안내를 넣었습니다. 운영 반영을 확인했습니다. 14:48 KST 기준 최근 30분 내 뉴스 예약 성공이 없어 수동 보완했고, 빌드는 성공했으나 내용이 같아 배포하지 않았습니다.",
  sources: [
    decSixthAfternoonDemand,
    { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "네이버 데이터랩 데스크톱 (접근 불가)", url: "https://datalab.naver.com/keyword/trendSearch.naver" },
    { label: "네이버 데이터랩 모바일 (접근 불가)", url: "https://m.datalab.naver.com/" },
    { label: "네이버 · PDF 페이지 번호 넣기 도구 검색 (수요 집계 아님)", url: "https://search.naver.com/search.naver?query=" + encodeURIComponent("PDF 페이지 번호 넣기") },
    { label: "Adobe Acrobat · PDF 회전 (접근 불가)", url: "https://www.adobe.com/kr/acrobat/online/rotate-pdf.html" },
    { label: "ISO 32000-2 PDF 2.0 (접근 불가)", url: "https://www.iso.org/standard/75839.html" },
    damPilot, transitHearing, dateDifferenceTool,
    { label: "디데이 계산기 · Pages 필수 감사 및 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47614018655" },
    { label: "뉴스 · 14:48 KST 수동 보완", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47614817258" },
  ],
};

const universityAiSupport = {
  label: "교육부 · 대학생 인공지능(AI) 활용 지원",
  url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792435",
};
export const decSixthEveningReview = {
  reviewedAt: "2026-12-06 19:13",
  outcome: "추가 없음",
  reason: "2026-11-06~12-05 한국에서 자동차 취득세(‘자동차 취등록세 계산기’)·상속세·근로장려금·IRP·월세·카드 공제·중도상환수수료·최우선변제금을 기존 증여세 계산기와 비교하려 했으나 Google Trends HTTP 429, 네이버 데이터랩 301→notfound.html로 집계에 접근 불가였습니다. 자동차 취득세·상속세의 이전 상대 지수를 포함한 최근 국내 검색 수요를 독립적으로 재확인하지 못했습니다. 네이버 도구 검색은 수요 집계가 아닙니다. 대학생 AI 지원과 국방반도체·바이오 CDMO는 대상이 너무 좁고, 2027년 정책금융의 개별 상품별 조건과 지원 시기는 이 발표만으로 확정할 수 없습니다. 대신 세금 일정에 연말정산 간소화자료 일괄제공 일정을 별도로 안내하고, 자동차세에 연간 보유 기준과 일할계산 미반영을 명시했습니다. 필수 5개 프로필 감사와 Pages 배포가 성공했고 운영 반영을 확인했습니다. 19:47 KST에 최신 성공 뉴스 예약이 직전 30분 밖이어서 수동 보완했고, 뉴스 Chromium 감사와 배포 및 운영 뉴스 반영을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.",
  sources: [
    { label: "Google Trends · 한국 11월 6일~12월 5일 취득세·상속세 등 비교 (HTTP 429, 접근 불가)", url: "https://trends.google.com/trends/explore?date=2026-11-06%202026-12-05&geo=KR&q=%EC%9E%90%EB%8F%99%EC%B0%A8%20%EC%B7%A8%EB%93%B1%EB%A1%9D%EC%84%B8%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%83%81%EC%86%8D%EC%84%B8%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%A6%9D%EC%97%AC%EC%84%B8%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EA%B7%BC%EB%A1%9C%EC%9E%A5%EB%A0%A4%EA%B8%88%20%EA%B3%84%EC%82%B0%EA%B8%B0,IRP%20%EC%84%B8%EC%95%A1%EA%B3%B5%EC%A0%9C%20%EA%B3%84%EC%82%B0%EA%B8%B0" },
    { label: "Google Trends · 같은 기간 카드·월세 공제 등 비교 (HTTP 429, 접근 불가)", url: "https://trends.google.com/trends/explore?date=2026-11-06%202026-12-05&geo=KR&q=%EC%9B%94%EC%84%B8%20%EC%84%B8%EC%95%A1%EA%B3%B5%EC%A0%9C%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%8B%A0%EC%9A%A9%EC%B9%B4%EB%93%9C%20%EC%86%8C%EB%93%9D%EA%B3%B5%EC%A0%9C%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%A4%91%EB%8F%84%EC%83%81%ED%99%98%EC%88%98%EC%88%98%EB%A3%8C%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%B5%9C%EC%9A%B0%EC%84%A0%EB%B3%80%EC%A0%9C%EA%B8%88,%EC%A6%9D%EC%97%AC%EC%84%B8%20%EA%B3%84%EC%82%B0%EA%B8%B0" },
    { label: "네이버 데이터랩 · 301→notfound.html (접근 불가)", url: "https://datalab.naver.com/keyword/trendSearch.naver" },
    { label: "네이버 데이터랩 · 이전 상속세·취득세 비교 (접근 불가)", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_a7b73d83ebd32e65830b2bad85fdce99" },
    universityAiSupport,
    { label: "법제처 · 12월 시행법령", url: "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658" },
    { label: "정책브리핑 · 2027년 확정 예산", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148977090" },
    { label: "국세청 · 연말정산 간소화자료 일괄제공 일정", url: "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1356610" },
    { label: "국가법령정보센터 · 지방세법 제130조", url: "https://www.law.go.kr/법령/지방세법/제130조" },
    { label: "국가법령정보센터 · 지방세법 시행령 제126조", url: "https://www.law.go.kr/법령/지방세법시행령/제126조" },
    { label: "1차 Pages · 필수 5개 프로필 감사 및 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47639208085" },
    { label: "뉴스 · 최신 성공 예약 (16:18 KST 시작)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47622181022" },
    { label: "뉴스 · 19:47 KST 수동 보완 및 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47640305388" },
  ],
};

const grainSeedSupply = { label: "국립종자원 · 보리·밀 정부보급종 추가 공급", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792477" };
export const latestFeatureReview = {
  reviewedAt: "2026-12-07 09:13",
  outcome: "추가 없음",
  reason: "한국 2026-11-06~12-06의 ‘PDF 페이지 번호 넣기’·‘QR 코드 리더’를 기존 ‘PDF 페이지 추출’과 비교했으나 Google Trends HTTP 429와 네이버 데이터랩 오류 화면·모바일 DNS 오류로 비교 집계에 접근할 수 없었습니다. 급상승 RSS 10건에 비교 검색어가 없었지만 수요가 없다는 뜻은 아닙니다. 네이버에서 찾은 Adobe·iLovePDF 도구는 검색 수요 집계가 아닙니다. Adobe·ISO·덴소웨이브 원문은 DNS 조회 실패로 접근 불가입니다. 보리·밀 정부보급종 추가 공급 안내 도구는 늦게 파종하는 농가 대상이라 너무 좁음으로 제외합니다. 대신 기존 PDF 페이지 추출 입력란에 파일 첫 장 기준과 중복 페이지의 최초 위치 유지 안내를 추가했습니다. 추출 로직은 그대로입니다. 필수 브라우저 5개 프로필 감사·Pages 배포와 운영 네 화면 너비에서 추출 순서·중복·입력 검증·초기화를 확인했습니다. 09:39 KST 기준 최신 성공 뉴스 예약(07:54 KST 시작)이 직전 30분 밖이어서 09:39 KST 수동 보완했습니다. 뉴스 Chromium 감사·배포에 성공했고 운영 뉴스는 14개 피드·112건입니다. 수동 보완의 기사 112건·피드 실패 0건은 Actions 주석으로 확인했고 원본 로그는 접근 불가입니다. 수동 실행은 예약 성공으로 세지 않습니다.",
  sources: [
    { label: "Google Trends · 한국 11월 6일~12월 6일 도구 비교 (API HTTP 429, 접근 불가)", url: "https://trends.google.com/trends/explore?date=2026-11-06%202026-12-06&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EC%B6%94%EC%B6%9C,QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94" },
    { label: "한국 급상승 검색 RSS · 10건", url: "https://trends.google.com/trending/rss?geo=KR" },
    { label: "네이버 데이터랩 · 오류 화면 (접근 불가)", url: "https://datalab.naver.com/keyword/trendSearch.naver" },
    { label: "모바일 네이버 데이터랩 · DNS 조회 실패 (접근 불가)", url: "https://m.datalab.naver.com/" },
    { label: "네이버 · 동종 PDF 웹 도구 검색", url: "https://search.naver.com/search.naver?query=%EC%98%A8%EB%9D%BC%EC%9D%B8%20PDF%20%EC%AA%BD%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0" },
    { label: "Adobe · PDF 페이지 번호 도구 (접근 불가)", url: "https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html" },
    { label: "ISO · PDF 표준 (접근 불가)", url: "https://www.iso.org/standard/75839.html" },
    { label: "덴소웨이브 · QR 코드 공식 사이트 (접근 불가)", url: "https://www.qrcode.com/en/" },
    grainSeedSupply,
    { label: "PDF 추출 안내 · Pages 필수 감사와 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47722814956" },
    { label: "뉴스 · 최신 성공 예약 (07:54 KST 시작)", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47712973376" },
    { label: "뉴스 · 09:39 KST 수동 보완과 배포", url: "https://github.com/everyhub/everyhub.github.io/actions/runs/47723876341" },
  ],
};

export const adminProposals = [
  {
    id: "winter-grain-seed-supply",
    title: "보리·밀 정부보급종 추가 공급 안내 도구",
    what: "늦파종용 보리·밀 보급종의 추가 공급을 안내하는 후보입니다.",
    why: { text: "국립종자원이 보리·밀 정부보급종의 추가 공급을 발표했습니다.", sources: [grainSeedSupply] },
    officialSources: [grainSeedSupply],
    scope: "보리·밀을 늦게 파종하는 농가의 추가 공급에 한정됩니다.",
    risks: "전국 공급 공지를 개별 농가의 배정이나 재고 보장으로 해석하면 안 됩니다.",
    createdAt: "2026-12-07 09:13",
    status: "제외",
    decision: "너무 좁음: 보리·밀을 늦게 파종하는 농가에 한정됩니다.",
  },
  {
    id: "university-ai-access-support",
    title: "대학생 AI 활용 지원 안내",
    what: "교육부가 발표한 대학생 AI 활용 지원 대상과 이용 방법을 안내하는 후보입니다.",
    why: { text: "교육부가 2027년부터 대학생의 생성형 AI 활용을 지원한다고 발표했습니다.", sources: [universityAiSupport] },
    officialSources: [universityAiSupport],
    scope: "대학생 대상 사업에 한정됩니다.",
    risks: "대학생 대상 발표를 전체 국민의 구독 지원으로 해석하면 안 됩니다.",
    createdAt: "2026-12-06 19:13",
    status: "제외",
    decision: "너무 좁음: 대학생 대상 지원 사업으로, 일반 사용자를 위한 범용 기능은 아닙니다.",
  },
  {
    id: "deokjeokdo-water-pilot",
    title: "덕적도 지하수저류댐 시범운영 안내",
    what: "시범운영 일정과 시설 적용 지역을 확인하는 후보입니다.",
    why: { text: "정부 보도자료에서 12월 7일부터 시범운영한다고 발표했습니다.", sources: [damPilot] },
    officialSources: [damPilot],
    scope: "인천 옹진군 덕적도 시설의 시범운영에 한정됩니다.",
    risks: "다른 지역의 급수 일정이나 운영 확대 여부는 이 발표로 알 수 없습니다.",
    createdAt: "2026-12-06 14:13",
    status: "제외",
    decision: "너무 좁음: 특정 섬 한 곳의 시설 시범운영으로, 일반 사용자의 범용 기능에 해당하지 않습니다.",
  },
  {
    id: "tuna-catch-quota",
    title: "참다랑어 어획 쿼터 안내 도구",
    what: "공식 발표의 대형 참다랑어 어획 쿼터 변경 내용을 안내하는 후보입니다.",
    why: { text: "해양수산부가 참다랑어 어획 쿼터 추가 확보를 발표했습니다.", sources: [tunaQuota] },
    officialSources: [tunaQuota],
    scope: "참다랑어 어획 쿼터와 직접 관련된 어업 종사자에게 한정됩니다.",
    risks: "국가 쿼터 발표만으로 개별 어선의 배정량을 추정할 수 없습니다.",
    createdAt: "2026-12-06 09:13",
    status: "제외",
    decision: "너무 좁음: 특정 어종을 어획하는 일부 종사자 대상이며 일반 사용자가 자주 찾는 기능이 아닙니다.",
  },
  {
    id: "pdf-rotate",
    title: "온라인 PDF 회전",
    what: "방향이 잘못된 PDF 페이지를 회전해 새 파일로 저장하는 후보입니다.",
    why: { text: "기존 PDF 합치기·페이지 추출에는 회전 기능이 없습니다. 동종 도구 검색 결과는 수요 집계와 구분합니다.", sources: [pdfRotationSearch, decSixthDemand] },
    officialSources: [pdfStandard],
    scope: "브라우저에서 선택한 PDF 페이지의 방향만 바꾸는 도구 후보입니다.",
    risks: "문서 변경 후 전자서명과 양식 보존을 보장할 수 없습니다.",
    createdAt: "2026-12-06 09:13",
    status: "보류",
    decision: "최근 한국 검색 수요 집계를 확보하지 못했고 공식 표준 원문은 접근 불가여서 보류합니다.",
  },
  {
    id: "immigration-administration-innovation",
    title: "이민 행정 혁신 발표회 후속 도구",
    what: "발표회에서 다룬 이민 행정 개선 사례를 업무에 적용할 수 있는지 확인하는 도구 후보입니다.",
    why: { text: "법무부가 이민정책·행정 혁신 발표회 본선 심사와 시상식 개최를 발표했습니다.", sources: [immigrationInnovation] },
    officialSources: [immigrationInnovation],
    scope: "발표회에서 다룬 이민 행정 실무 사례에 한정됩니다.",
    risks: "발표회 개최는 일반 이용자에게 적용되는 새 제도의 시행 공고가 아닙니다.",
    createdAt: "2026-12-05 19:13",
    status: "제외",
    decision: "너무 좁음: 이민 행정 실무를 위한 후보이며 일반 사용자가 자주 찾는 범용 도구가 아닙니다.",
  },
  {
    id: "retirement-income-tax",
    title: "퇴직소득세 계산기",
    what: "퇴직급여액, 비과세 퇴직소득, 만 근속연수와 1년 미만 기간 여부를 입력해 근속연수공제, 환산급여공제, 퇴직소득 산출세액, 개인지방소득세(10%)와 세후 예상 실수령액을 계산합니다.",
    why: {
      text: "기존 퇴직금 계산기는 세전 퇴직금만 산출하며 퇴직소득세와 세후 실수령액을 계산하지 않습니다. 네이버 데이터랩 2026-11-04~12-04(31일, 한국 전체) 비교에서 ‘퇴직소득세 계산기’는 31일 모두 양의 상대 지수(1차 비교 평균 23.73, 최소 6.67·최대 34.66)를 기록했습니다(상대 지수이며 절대 검색량은 아님).",
      sources: [decFifthAfternoonDemandFirst, decFifthAfternoonDemandSecond],
    },
    officialSources: retirementTaxSources,
    scope: "퇴직·실업 분야 /tools/retirement-income-tax/ 1페이지. 2023년 개정 이후 현행 소득세법 제48조·제55조와 지방세법 제103조의13에 따른 근속연수공제(1년 미만 올림), 환산급여공제, 8단계 기본세율, 개인지방소득세 10%와 10원 미만 절사를 브라우저에서만 계산합니다.",
    risks: "임원 퇴직소득 한도 초과분, 종전 퇴직소득 합산, 2015년 이전 퇴직 경과규정, IRP·연금계좌 과세이연과 연금수령 감면, 외국납부세액공제는 제외합니다.",
    createdAt: "2026-12-05 14:13",
    status: "선정·구현",
    decision: "범용성, 최근 31일 네이버 데이터랩 연속 수요(평균 23.73, 31일 양수), 소득세법·지방세법·국세청 공식 원문 근거를 모두 충족해 선정·구현했습니다.",
    result: retirementTaxTool,
  },
  {
    id: "export-company-support-check",
    title: "관세청 '모두의 수출' 유망기업 지원 대상 확인",
    what: "수출 유망 중소·중견기업 발굴·지원 대책의 참여 대상을 확인하는 후보입니다.",
    why: { text: "정책브리핑에서 관세청 '모두의 수출' 종합대책 발표를 확인했습니다.", sources: [exportSupportPolicy] },
    officialSources: [exportSupportPolicy],
    scope: "수출 유망기업 3,000곳 발굴·지원 대상 기업에 한정됩니다.",
    risks: "일반 국민 다수의 반복 계산 수요가 아니며 기업별 심사 요건을 일반 도구로 판정할 수 없습니다.",
    createdAt: "2026-12-05 14:13",
    status: "제외",
    decision: "너무 좁음: 수출 유망 중소·중견기업을 대상으로 한 지원 대책으로 일반 사용자 범용 기능에 해당하지 않습니다.",
  },
  {
    id: "rural-basic-income-pilot-check",
    title: "농어촌 기본소득 시범사업 대상 지역 확인",
    what: "거주하는 군이 농어촌 기본소득 시범사업 확대 대상인지 확인하는 도구 후보입니다.",
    why: { text: "농림축산식품부가 2027년도 시범사업 대상 지역을 기존 17개 군에서 36개 군으로 확대한다고 발표했습니다.", sources: [ruralIncomePolicy] },
    officialSources: [ruralIncomePolicy],
    scope: "공식 발표에 포함된 지정 지역 주민만 해당합니다.",
    risks: "전국민 제도가 아니며 거주 지역만으로 개인의 세부 지급 요건 충족을 판단할 수 없습니다.",
    createdAt: "2026-12-05 09:13",
    status: "제외",
    decision: "너무 좁음: 시범사업에 참여하는 지정 군 주민만 해당합니다.",
  },
  {
    id: "gift-tax",
    title: "증여세 계산기",
    what: "증여자와의 관계, 증여재산가액, 10년간 사용한 공제액, 세대생략 여부와 기한 내 신고 공제를 입력해 과세표준·산출세액·할증세액·신고세액공제·납부할 예상 증여세를 계산합니다.",
    why: {
      text: "기존 증여재산공제 한도 계산기는 10년 기본 공제 한도와 잔여 금액만 보여 주고 실제 증여세를 계산하지 않습니다. 네이버 데이터랩 2026-11-03~12-03(31일, 한국 전체) 비교에서 ‘증여세 계산기’는 31일 모두 양의 상대 지수(평균 45.20, 최소 31.83·최대 58.90)로 신규 후보 중 가장 높았습니다(상대 지수이며 절대 검색량은 아님).",
      sources: [decFourthEveningDemand, decFourthEveningDemandFirst],
    },
    officialSources: giftTaxSources,
    scope: "급여·세금 분야 /tools/gift-tax/ 1페이지. 국내 거주자 일반 증여의 기본 공제, 과세최저한(50만 원 미만 비과세), 5단계 누진세율(10~50%), 세대생략 할증(30%·미성년 20억 원 초과 40%), 기한 내 신고세액공제(3%)와 10원 미만 절사를 브라우저에서만 계산합니다.",
    risks: "혼인·출산 추가 공제, 10년 이내 종전 증여 합산, 부담부증여, 감정평가수수료, 창업자금·가업승계 특례세율과 가산세는 제외합니다.",
    createdAt: "2026-12-04 19:13",
    status: "선정·구현",
    decision: "범용성, 최근 31일 네이버 데이터랩 연속 수요(평균 45.20, 신규 후보 1위), 상속세 및 증여세법·국세청 공식 원문 근거를 모두 충족해 선정·구현했습니다.",
    result: giftTaxTool,
  },
  {
    id: "manufacturing-ai-training-check",
    title: "제조 AI 전문인력 양성 대상 확인",
    what: "제조 현장 AI 전문인력 양성 사업의 참여 대상을 확인하는 안내 후보입니다.",
    why: { text: "정책브리핑의 정책뉴스 목록에서 제조 AI 전문인력 양성 발표를 확인했습니다. 세부 본문은 접근 불가입니다.", sources: [policyNewsList] },
    officialSources: [factoryAiPolicy],
    scope: "제조 현장의 AI 전문인력 양성에 관심 있는 직군을 대상으로 합니다.",
    risks: "확인하지 못한 교육 과정이나 참여 요건은 안내하지 않습니다.",
    createdAt: "2026-12-04 14:13",
    status: "제외",
    decision: "너무 좁음: 제조 현장의 AI 전문인력 양성이라는 특정 직군의 필요에 한정됩니다.",
  },
  {
    id: "chemical-facility-check",
    title: "유해화학물질 취급시설 기준 확인",
    what: "개정 취급시설 기준을 시설 운영자가 확인하는 체크리스트 후보입니다.",
    why: { text: "화학물질안전원이 개정사항과 현장 적용 사례를 담은 해설서를 발표했습니다.", sources: [chemicalFacilityPolicy] },
    officialSources: [chemicalFacilityPolicy],
    scope: "유해화학물질 취급시설을 운영하는 사업장에 해당합니다.",
    risks: "시설별 법적 적용 여부를 일반 안내만으로 판단할 수 없습니다.",
    createdAt: "2026-12-04 09:13",
    status: "제외",
    decision: "너무 좁음: 개정 기준은 유해화학물질 취급시설을 운영하는 특정 사업장에 적용됩니다.",
  },
  {
    id: "policy-loan-2027",
    title: "2027년 정책대출 금리 비교",
    what: "취약차주 정책대출의 변경 전후 금리를 비교하는 후보입니다.",
    why: { text: "2027년 확정 예산에 서민금융 지원 확대와 취약차주 정책대출 금리 인하가 담겼습니다. 기능 자체에 대한 최근 국내 검색 수요는 확인하지 못했습니다.", sources: [confirmedBudget] },
    officialSources: [confirmedBudget],
    scope: "정책대출별 공식 요건·적용 시기·금리 안내 범위에 한정합니다.",
    risks: "확정 예산의 요약만으로 개인별 상품 적용 요건이나 금리를 정할 수 없습니다.",
    createdAt: "2026-12-03 14:13",
    status: "보류",
    decision: "추가 없음: 개별 상품의 적용 요건·시기와 최근 검색 수요를 모두 확인할 때까지 보류합니다.",
  },
  {
    id: "military-discharge-date",
    title: "전역일 계산기",
    what: "입영일과 복무 형태로 전역 예정일과 남은 날을 계산하는 후보입니다.",
    why: { text: "네이버 데이터랩 2026-11-01~12-02 국내 일간 비교에서 32일 모두 양의 상대 지수(평균 27.46)로, 이미 제공하는 BMI 계산기(31.26)와 비슷한 수준이었습니다. 절대 검색량은 아닙니다.", sources: [decThirdDemand] },
    officialSources: [militaryServiceAct, militaryServiceDecree, socialServicePolicy, mmaDuration],
    scope: "현역병(육군·해군·해병대·공군)과 사회복무요원의 정상 복무 만료일만 다루고 전역 보류·복무기간 불산입은 제외할 예정입니다.",
    risks: "법률상 기간과 국방부 조정 기간이 다르므로 현재 군별 복무기간을 병무청·국방부 원문으로 확인해야 합니다. 사회복무요원 21개월만 정책브리핑에서 확인했습니다.",
    createdAt: "2026-12-03 09:13",
    status: "보류",
    decision: "추가 없음: 수요는 확인했지만 병무청·국방부 원문 접근 불가로 군별 현재 복무기간을 공식 원문으로 확인하지 못해 보류합니다.",
  },
  {
    id: "gpa-calculator",
    title: "학점(평점) 계산기",
    what: "과목별 학점과 성적으로 평균 평점을 계산하는 후보입니다.",
    why: { text: "같은 비교에서 32일 모두 양의 상대 지수(평균 32.84)였습니다.", sources: [decThirdDemand] },
    officialSources: [],
    scope: "대학별 4.5·4.3 만점, 등급 환산, P/F 처리 기준이 서로 다릅니다.",
    risks: "공통 공식 기준이 없어 특정 학교 규정을 일반 기준처럼 보이게 할 위험이 있습니다.",
    createdAt: "2026-12-03 09:13",
    status: "제외",
    decision: "공식 근거 없음: 수요는 있으나 전국 공통 공식 기준이 없어 추가하지 않습니다.",
  },
  {
    id: "due-date-calculator",
    title: "출산예정일 계산기",
    what: "마지막 생리 시작일로 출산 예정일과 임신 주수를 계산하는 후보입니다.",
    why: { text: "같은 비교에서 평균 상대 지수 2.29로 다른 후보보다 크게 낮았습니다.", sources: [decThirdDemand] },
    officialSources: [],
    scope: "임신 중인 사람과 가족에 해당합니다.",
    risks: "의료 판단으로 오해될 수 있고 공식 산식 원문을 확인하지 않았습니다.",
    createdAt: "2026-12-03 09:13",
    status: "보류",
    decision: "추가 없음: 최근 상대 수요가 낮고 공식 산식 원문을 확인하지 않아 보류합니다.",
  },
  {
    id: "ev-manufacturing-tax-credit",
    title: "전기차·핵심부품 생산세액공제 계산",
    what: "전기차·핵심부품의 국내 생산에 대한 세액공제 후보입니다.",
    why: { text: "12월 2일 정부 정책 발표에서 도입 추진을 확인했습니다.", sources: [decEvPolicy] },
    officialSources: [decEvPolicy],
    scope: "전기차·핵심부품을 국내에서 생산하는 기업에 한정됩니다.",
    risks: "아직 추진안이므로 적용 요건이나 공제액을 추정하지 않습니다.",
    createdAt: "2026-12-02 19:13",
    status: "제외",
    decision: "너무 좁음: 특정 제조 기업 대상이며 확정된 기준이 아니어서 추가하지 않습니다.",
  },
  {
    id: "qr-reader",
    title: "QR 코드 읽기",
    what: "저장한 이미지의 QR 코드에서 주소나 문구를 읽는 후보입니다.",
    why: {
      text: "기존 QR 코드 만들기와 달리 다른 곳에서 받은 이미지를 읽는 용도입니다. 11월 29일 국내 급상승 검색어와 온라인 도구 목록을 확인했지만 최근 반복 수요의 근거는 아니었습니다. 12월 1일에 10월 29일~11월 28일 국내 후보어 비교를 다시 조회했으나 Google Trends는 HTTP 429를 반환했습니다.",
      sources: [
        { label: "Google Trends · 국내 후보어 비교 (2026-10-29~11-28)", url: "https://trends.google.com/trends/explore?date=2026-10-29%202026-11-28&geo=KR&q=QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94,%EB%8B%A8%EC%9C%84%20%EB%B3%80%ED%99%98" },
        { label: "Google · 대한민국 인기 검색어 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
        { label: "AnyHelp · 온라인 도구 목록", url: "https://anyhelp.me/ko/" },
        decSecondDemand, decThirdAfternoonDemand, qrToolSearch,
      ]
    },
    officialSources: [{ label: "ISO/IEC 18004 · QR 코드 표준", url: "https://www.iso.org/standard/83389.html" }],
    scope: "이미지의 QR 코드를 기기 안에서 읽고 주소를 자동으로 열지 않고 먼저 표시하는 도구 후보입니다.",
    risks: "표준 원문에 따른 지원 범위와 브라우저 호환성을 확인해야 합니다.",
    createdAt: "2026-11-29 14:14",
    status: "보류",
    decision: "추가 없음: 12월 3일 재조회에서 최근 국내 검색 수요를 확인하지 못했고 ISO·덴소웨이브는 접근 불가여서 보류합니다."
  },
  {
    id: "shift-roster",
    title: "교대 근무표 작성기",
    what: "반복 교대 패턴을 달력에 표시하는 후보입니다.",
    why: {
      text: "반복 교대 근무에는 도움이 되지만 일반 달력이나 근무일수 계산과 달리 이용 대상이 제한됩니다.",
      sources: [{ label: "Utilmango · 시간 및 급여 계산기 목록", url: "https://utilmango.com/ko/" }],
    },
    officialSources: [{ label: "산업안전보건공단 · 교대작업 보건관리 자료 확인처", url: "https://oshri.kosha.or.kr/kosha/data/healthPromotionData.do?articleNo=241403&attachNo=118063&mode=download" }],
    scope: "반복 교대 근무 일정을 쓰는 사람에게만 해당합니다.",
    risks: "개별 사업장의 휴무·교대 운영 규칙이나 법정 근로시간을 확인하는 도구는 아닙니다.",
    createdAt: "2026-11-29 14:14",
    status: "제외",
    decision: "너무 좁음: 일반 사용자가 자주 찾는 범용 기능에 해당하지 않습니다."
  },
  {
    id: "jeonse-fraud-minimum-guarantee",
    title: "전세사기 피해자 최소보장 안내",
    what: "2026년 11월 13일 시행한 전세사기 피해자 최소보장 제도의 조건을 안내하는 후보입니다.",
    why: { text: "법제처가 제도 시행을 안내했지만 일반 임차인이 두루 사용하는 절차는 아닙니다.", sources: [] },
    officialSources: [{ label: "법제처 · 11월 주요 시행법령", url: "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156787525" }],
    scope: "피해 인정 절차와 보증금 회수 부족분 지원에 한정됩니다.",
    risks: "공식 피해 인정과 개별 지원 판단을 대체할 수 없습니다.",
    createdAt: "2026-11-28 09:15",
    status: "제외",
    decision: "너무 좁음: 지원 요건을 충족하는 전세사기 피해 상황에 한정됩니다.",
  },
  {
    id: "stress-dsr-calculator",
    title: "스트레스 DSR 계산기",
    what: "연 소득과 연간 원리금으로 신규 주택담보대출의 DSR과 스트레스 DSR을 비교합니다.",
    why: { text: "기존 대출 이자 계산기는 소득 대비 상환 부담을 보여 주지 않습니다. 2026년 11월 1~30일 한국 일간 비교(전체 기기·성별·연령)에서 ‘DSR 계산기’는 매일 양의 상대 지수(9.87~32.56, 평균 17.72)였습니다. ‘대출 이자 계산기’ 평균은 77.35, ‘자동차세 계산기’는 5.26입니다. 절대 검색량이나 스트레스 DSR만의 수요는 아닙니다.", sources: [dsrMobileDemand] },
    officialSources: [dsrPolicyNotice, dsrOperatingTable, ...dsrSources],
    scope: "/tools/stress-dsr/는 2026년 하반기 신규 은행권 변동형 주담대(비거치·원리금균등)만 비교합니다. 수도권 또는 규제지역은 3.00%p, 그 외 지역은 0.75%p를 가산합니다.",
    risks: "DSR 예외·경과 규정·혼합형·주기형·비은행권은 제외하며 실제 대출 한도나 심사 결과는 안내하지 않습니다. 입력값은 브라우저에서만 처리합니다.",
    createdAt: retryReviewTime,
    status: "선정·구현",
    decision: "12월 1일 23:40 KST에는 수요와 적용 범위가 미확인이라 보류했습니다. 이후 모바일 데이터랩과 하반기 운영표로 근거를 확인해 12월 2일 00:12 KST에 선정·구현으로 변경했습니다. 00:50 KST에 Pages 배포와 운영 반영을 확인했습니다.",
    result: { label: "운영 스트레스 DSR 계산기", url: "https://everyhub.github.io/tools/stress-dsr/" },
  },
  {
    id: "public-housing-2027-recruitment",
    title: "2027년 수도권 공공주택 모집 안내",
    what: "공공분양·공공임대 모집 공고를 찾는 안내를 재검토했습니다.",
    why: { text: "11월 한국 ‘공공주택 모집’ 검색어 비교는 HTTP 429였고, 12월 1일 급상승 RSS 표본은 반복 수요의 근거가 아닙니다.", sources: [{ label: "Google Trends · 한국 급상승 검색", url: "https://trends.google.com/trending/rss?geo=KR" }] },
    officialSources: [housingPlan],
    scope: "단지별 공식 공고가 나오면 안내 범위를 다시 판단합니다.",
    risks: "공급 계획은 확정 접수 일정이나 자격이 아닙니다.",
    createdAt: retryReviewTime,
    status: "보류",
    decision: "최근 수요와 개별 모집 공고를 확인하지 못했습니다.",
  },
  {
    id: "national-rd-data-checklist",
    title: "국가 연구개발 과제 연구데이터 등록 체크리스트",
    what: "신규 과제의 연구데이터 관리계획·등록 의무 안내를 재검토했습니다.",
    why: { text: "공식 발표는 확인했지만 일반 사용자가 자주 겪는 문제가 아닙니다.", sources: [] },
    officialSources: [researchPolicy],
    scope: "신규 국가 연구개발 과제를 맡는 연구자와 기관 실무자에 한정됩니다.",
    risks: "모든 연구자나 학생에게 적용되는 의무로 오해할 수 있습니다.",
    createdAt: retryReviewTime,
    status: "제외",
    decision: "너무 좁음: 특정 국가 연구개발 과제에만 해당합니다.",
  },
  {
    id: "electricity-bill",
    title: "전기요금 계산기",
    what: "주택용 전력(저압·고압)의 월 사용량(kWh)과 계절(기타·하계·동계)에 따라 누진 3단계·슈퍼유저 요금, 기후환경요금, 연료비조정요금, 부가가치세(10%), 전력산업기반기금(2.7%)과 예상 청구액을 브라우저에서 계산합니다.",
    why: {
      text: "일반 가구가 매달 고지서 확인과 절약 시뮬레이션에 자주 찾으며 기존 사이트에는 전기요금 계산기가 없었습니다. 네이버 데이터랩 2026-10-30~11-30 일간 비교(32일, 전체 기기·성별·연령)에서 ‘전기요금 계산기, 전기세 계산기’ 묶음이 최소 25.1·평균 41.5·최대 66.0(32일 전 기간 양수)으로 비교 5개 주제 중 평균 1위였습니다(비교 대상: 기초대사량 32.4, 학점 31.3, 자동차세 24.1, 증여세 14.7; 상대 지수이며 절대 검색량은 아님).",
      sources: [decAfternoonDemand]
    },
    officialSources: [
      { label: "한국전력공사 · 주택용 전력(저압·고압) 전기요금표", url: "https://online.kepco.co.kr/PRM004D00" },
      { label: "한국전력공사 · 2026년 4분기 연료비조정단가 산정내역 (+5.0원/kWh)", url: "https://www.kepco.co.kr/home/media/newsroom/notice/boardView.do?boardMngNo=14&boardNo=2759" },
      { label: "국가법령정보센터 · 부가가치세법 제30조 (세율 10%)", url: "https://www.law.go.kr/법령/부가가치세법/제30조" },
      { label: "국가법령정보센터 · 전기사업법 시행령 제36조 (전력산업기반기금 2.7%)", url: "https://www.law.go.kr/법령/전기사업법시행령/제36조" },
      { label: "국가법령정보센터 · 국고금 관리법 제47조 (10원 미만 절사)", url: "https://www.law.go.kr/법령/국고금관리법/제47조" }
    ],
    scope: "생활 계산 하위 /tools/electricity-bill/ 1페이지. 주택용 저압·고압, 기타계절·하계(7~8월)·동계(12~2월) 누진 및 1,000kWh 초과 슈퍼유저 단가, 다음 누진 구간 잔여량, 저압·고압 비교, 복사·초기화·바로가기 검색을 제공합니다.",
    risks: "2026년 4분기 현행 요금표 기준이며 TV수신료, 복지할인, 검침일 일할 계산, 일반용·산업용·계시별 선택요금제는 제외합니다. 2027년 1분기 연료비조정단가 발표 시 갱신해야 합니다. 입력값은 전송하거나 저장하지 않습니다.",
    createdAt: "2026-12-01 14:13",
    status: "완료",
    decision: "범용성, 최근 32일 네이버 데이터랩 상대 지수 1위(평균 41.5), 한국전력 요금표 및 현행 법령 원문 근거를 모두 충족해 선정·구현했습니다.",
    result: electricityTool
  },
  {
    id: "bmr-calorie",
    title: "기초대사량·하루 필요 칼로리 계산기",
    what: "성별·만 나이·키·체중·신체활동 수준으로 기초대사량과 하루 에너지필요추정량(필요 칼로리)을 계산합니다.",
    why: {
      text: "네이버 데이터랩 2026-10-30~11-30 일간 비교에서 ‘기초대사량 계산기, 칼로리 계산기’ 묶음이 최소 21.5·평균 32.4·최대 42.8(32일 전 기간 양수)로 2위를 기록했습니다. 1위 전기요금 계산기는 이미 구현돼 남은 후보 중 가장 높습니다. 상대 지수이며 절대 검색량은 아닙니다. 기존 BMI 계산기는 체중 구간만 보여 주고 하루 필요 에너지는 계산하지 않습니다.",
      sources: [decAfternoonDemand]
    },
    officialSources: [kdriSource],
    scope: "/tools/energy-requirement/는 만 19세 이상 성인에게 보건복지부 2025 한국인 영양소 섭취기준의 BEE(남 204−4.00×나이+450.5×키(m)+11.69×체중, 여 255−2.35×나이+361.6×키(m)+9.39×체중)와 EER(α+β×나이+PA×(γ×체중+δ×키)) 공식을 적용하고 4개 신체활동 수준을 함께 보여 줍니다.",
    risks: "의학적 진단·식단 처방이 아니며 임신·수유 추가량, 질환, 운동선수, 19세 미만은 계산하지 않습니다. 입력값은 브라우저 안에서만 처리하고 외부로 보내지 않습니다.",
    createdAt: "2026-12-01 14:13",
    status: "선정·구현",
    decision: "12월 1일 14:13 KST에는 회당 1건 원칙으로 보류했습니다. 12월 2일 09:13 KST에 원문 산식 대조를 마쳐 범용성·최근 수요·공식 근거를 모두 충족한다고 판단해 선정·구현했습니다. 09:46 KST에 Pages 배포와 운영 반영을 확인했습니다.",
    result: energyTool
  },
  {
    id: "december-2026-industry-laws",
    title: "12월 시행 산업별 법령 안내 (국방반도체·바이오 CDMO 등)",
    what: "2026년 12월 시행되는 국방반도체법, 바이오의약품 위탁개발생산 기업 규제지원 특별법 등 주요 법령 안내 후보입니다.",
    why: { text: "법제처 12월 주요 시행법령 브리핑에서 확인했으나 특정 산업·기업 대상 법령으로 일반 사용자의 반복 계산·조회 수요가 없습니다.", sources: [] },
    officialSources: [decLawsBriefing],
    scope: "특정 산업·기업 규제 및 지원 대상에 한정됩니다.",
    risks: "일반 사용자 대상 범용성이 낮습니다.",
    createdAt: "2026-12-01 14:13",
    status: "제외",
    decision: "너무 좁음: 국방반도체·바이오 의약품 제조 기업 등 특정 업종에만 해당해 신규 기능으로 만들지 않습니다."
  },
  {
    id: "modoo-card-youth-refund",
    title: "모두의카드 대중교통비 환급 계산",
    what: "12월부터 만 13~18세 청소년도 이용할 수 있게 된 모두의카드의 월 대중교통비 환급액을 계산하는 후보입니다.",
    why: { text: "대중교통 이용자가 넓게 쓰는 제도이지만 이번 점검에서 최근 국내 검색 수요를 조회하지 못했습니다.", sources: [] },
    officialSources: [modooCardPolicy],
    scope: "공식 환급 기준에 따른 월 환급 예상액 안내 후보입니다.",
    risks: "보도자료에는 정률형 20%, 수도권 일반형 정액 6만 2000원 ‘적용 예정’만 있고 지역·연령별 정액 기준과 최소 이용 조건은 확인하지 못했습니다. 미확인 기준을 추정하지 않습니다.",
    createdAt: "2026-12-01 09:13",
    status: "보류",
    decision: "공식 세부 환급 기준과 최근 검색 수요를 확인하기 전에는 추가하지 않습니다."
  },
  {
    id: "card-points-local-voucher",
    title: "카드포인트 지역사랑상품권 전환 안내",
    what: "카드포인트를 지역사랑상품권으로 바꾸는 방법과 조건을 정리하는 후보입니다.",
    why: { text: "일반 카드 이용자에게 유용할 수 있지만 최근 국내 검색 수요는 확인하지 못했습니다.", sources: [] },
    officialSources: [cardPointsPolicy],
    scope: "개인정보를 입력받거나 처리하지 않는 전환 절차 안내입니다.",
    risks: "2027년 5월은 개통 목표입니다. 제공 범위와 전환 조건을 추정하지 않습니다.",
    createdAt: afternoonReview,
    status: "보류",
    decision: "실제 개통과 공식 이용 조건, 최근 검색 수요를 확인하기 전에는 추가하지 않습니다."
  },
  {
    id: "benefits-notifier-auto-application",
    title: "혜택알리미 자동 신청 대상 찾기",
    what: "신규 자동 신청 시범 사업의 대상 혜택을 찾는 후보입니다.",
    why: { text: "공식 발표에 따르면 12월 1일부터 정부24에서 시범 운영할 예정입니다. 별도 도구의 최근 검색 수요는 확인하지 못했습니다.", sources: [] },
    officialSources: [benefitsPolicy],
    scope: "시범 사업의 5개 분야, 19개 지방정부 혜택 안내 후보입니다.",
    risks: "지역·자격별 차이가 있어 개별 신청·수급 가능 여부를 추정하지 않습니다.",
    createdAt: afternoonReview,
    status: "제외",
    decision: "공식 서비스와 기능이 겹칩니다."
  },
  {
    id: "specific-disease-medical-cost-change",
    title: "특정 질환 의료비 경감 계산",
    what: "특정 질환의 의료비 제도 변경에 따른 본인부담 차이 계산 후보입니다.",
    why: { text: "공식 정책 변경은 확인했지만 새 계산기를 추가할 일반 이용자 수요는 확인하지 못했습니다.", sources: [] },
    officialSources: [medicalPolicy],
    scope: "희귀·중증난치질환 및 중증당뇨병의 해당 지원 대상에 한정됩니다.",
    risks: "개별 적용 여부를 추정하거나 건강정보를 입력받지 않습니다.",
    createdAt: afternoonReview,
    status: "제외",
    decision: "너무 좁음: 특정 질환 환자만 대상이며 기존 희귀질환 지원 안내 후보와도 일부 겹칩니다."
  },
  {
    id: "pdf-page-numbers",
    title: "PDF 페이지 번호 넣기",
    what: "PDF 페이지에 인쇄용 쪽 번호를 넣는 도구 후보입니다.",
    why: {
      text: "기존 PDF 합치기·페이지 추출은 쪽 번호를 넣지 않습니다. Adobe 웹 도구에서 사용 사례를 확인했지만, 도구가 제공된다는 사실은 검색 수요 근거가 아닙니다. 한국 Google Trends 급상승 RSS의 11월 30일 07:40~08:40 KST 항목 10건에서 ‘온라인 타이머’, ‘PDF 페이지 번호 넣기’, ‘글자 수 세기’와 정확히 일치하는 항목은 없었습니다. 같은 세 검색어를 한국 지역 2026-10-30~11-29 기간으로 비교했으나 HTTP 429로 집계값을 얻지 못했습니다. 급상승 목록에 없다는 사실만으로 수요가 없다고 판단하지 않습니다.",
      sources: [
        { label: "Google Trends · 한국 급상승 검색 RSS", url: "https://trends.google.com/trending/rss?geo=KR" },
        { label: "Adobe Acrobat · PDF 페이지 번호 넣기", url: "https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html" },
        toolDemand, decSecondDemand, decThirdAfternoonDemand, decThirdEveningDemand, pdfPageNumberSearch, decFifthEveningDemand, decSixthDemand
      ]
    },
    officialSources: [{ label: "PDF Association · PDF 표준", url: "https://pdfa.org/pdf-standards/" }],
    scope: "브라우저에서 PDF 쪽 번호를 넣는 도구 후보입니다.",
    risks: "전자서명과 일부 문서 기능의 보존 여부는 구현 전 별도로 검증해야 합니다.",
    createdAt: "2026-11-30 09:43",
    status: "보류",
    decision: "12월 6일 09:13 KST 재검토에서도 최근 한국 검색 수요 집계를 확보하지 못해 보류합니다. 12월 5일 네이버에서 동종 도구가 검색됐지만 집계값은 아니며 당시 Adobe·PDF24 원문은 접근 불가였습니다."
  },
  {
    id: "fertility-treatment-paid-leave",
    title: "난임치료휴가 급여 계산",
    what: "11월 27일부터 확대된 난임치료휴가 급여의 적용 여부를 확인하는 계산기 후보입니다.",
    why: { text: "지원 기간 변경은 공식 발표됐지만, 해당 치료를 받는 근로자 중 지원 조건을 충족하는 경우에만 필요합니다.", sources: [] },
    officialSources: [{ label: "대한민국 정책브리핑 · 11월 달라지는 생활정책", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148974701" }],
    scope: "우선지원대상기업 근로자의 난임치료휴가 급여 지원 안내입니다.",
    risks: "대상이 좁고 민감한 건강정보를 도구에 입력할 필요가 없습니다.",
    createdAt: "2026-11-30 09:43",
    status: "제외",
    decision: "너무 좁음: 특정 치료를 이용하는 일부 근로자에게만 해당해 신규 기능으로 만들지 않습니다."
  },
  {
    id: "carbon-neutral-points",
    title: "탄소중립포인트 적립액 확인",
    what: "무탄소 택시와 다회용 택배상자를 포함한 녹색생활 실천의 적립액 확인 도구 후보입니다.",
    why: { text: "11월에 실천 항목이 늘었지만 탄소중립포인트 공식 서비스에서 참여 방법과 적립 실적을 안내합니다. 별도 계산기의 검색 수요는 확인하지 못했습니다.", sources: [] },
    officialSources: [
      { label: "대한민국 정책브리핑 · 11월 달라지는 생활정책", url: "https://www.korea.kr/news/policyNewsView.do?newsId=148974701" },
      { label: "탄소중립포인트 녹색생활실천", url: "https://www.cpoint.or.kr/netzero/main.do" }
    ],
    scope: "실천 항목별 포인트와 한도를 안내하는 도구 후보입니다.",
    risks: "참여 기업과 개인별 인정 실적에 따라 실제 지급액이 달라집니다.",
    createdAt: "2026-11-30 09:43",
    status: "보류",
    decision: "공식 서비스와 기능이 겹치고 별도의 최근 검색 수요가 확인되지 않아 추가하지 않습니다."
  },
  {
    id: "timer-stopwatch",
    title: "타이머·스톱워치",
    what: "집중 시간이나 조리 시간을 재는 타이머와 구간·누적 시간을 기록하는 스톱워치를 한 페이지에서 제공합니다.",
    why: {
      text: "기존 사이트에는 범용 타이머·스톱워치가 없었습니다. 네이버 데이터랩의 2026-10-28~11-28 일간 조회(32일, 전체 기기·성별·연령)에서 다섯 묶음 모두 매일 양의 상대 지수를 보였습니다. 최소/평균/최대는 타이머 스톱워치(타이머, 스톱워치, 온라인 타이머, 인터넷 타이머) 48.9/76.6/100.0, 연말정산 계산기(연말정산 계산기, 연말정산 환급금 계산기, 연말정산 미리보기) 22.5/49.6/73.8, DSR 계산기(DSR 계산기, 스트레스 DSR 계산기) 16.6/30.0/54.8, 양도소득세 계산기(양도소득세 계산기, 양도세 계산기) 17.4/23.9/30.6, 기초대사량 계산기(기초대사량 계산기, 칼로리 계산기) 7.8/11.9/15.6입니다. 상대 지수는 절대 검색량이 아니며, ‘타이머’에는 기기 상품 검색도 섞일 수 있습니다. 2026-12-01 재확인에서 Google Trends 한국 2026-10-31~11-30 일간 비교의 평균 관심도는 타이머 84, 글자 수 세기 18, 스톱워치 14, 뽀모도로 타이머 0.5, 온라인 타이머 0.3이었습니다.",
      sources: [decemberDemand, latestDemand, { label: "오전 미배포 구현 보존 브랜치", url: timerBranch },
        { label: "19:13 KST 재검수 구현 보존 브랜치", url: timerReviewBranch }]
    },
    officialSources: [
      { label: "W3C · High Resolution Time", url: "https://www.w3.org/TR/hr-time-3/" },
      { label: "W3C · Web Audio API", url: "https://www.w3.org/TR/webaudio/" }
    ],
    scope: "날짜·시간 하위 /tools/timer-stopwatch/ 1페이지입니다. 타이머의 빠른 설정, 시작·일시정지·재개·초기화, 종료음·화면 알림·탭 제목 표시와 100분의 1초 단위 스톱워치의 구간·누적 시간 기록 및 랩 복사를 제공합니다.",
    risks: "브라우저에서만 동작하며 입력과 랩을 저장하거나 전송하지 않습니다. 알림음은 사용자가 시작한 뒤 브라우저가 허용할 때만 재생됩니다. 기기 절전 시 알림이 늦어질 수 있어 정확한 알람을 보장하지 않습니다.",
    createdAt: "2026-11-29 09:15",
    status: "완료",
    decision: "범용 용도, 최근 31일 Google Trends와 32일 네이버 데이터랩의 연속 관심도, W3C 표준 근거를 갖춰 선정했습니다. 웹 도구 전용 검색어의 관심도는 낮아 상대 지수의 한계를 함께 기록합니다. 2026-12-01에 최신 main에서 npm test 124건과 5개 브라우저 프로필 감사를 통과한 뒤 배포했습니다.",
    result: timerTool
  },
  {
    id: "year-end-tax-calculator",
    title: "연말정산 계산기",
    what: "2026년 귀속 근로소득 연말정산의 공제 항목을 반영해 환급 또는 추가 납부 예상액을 계산하는 후보입니다.",
    why: {
      text: "연말정산을 준비하는 근로자가 공제 항목과 예상 세액을 확인하는 데 도움이 됩니다. 네이버 데이터랩 2026-10-28~11-28 일간 비교에서 연말정산 계산기 묶음은 32일 모두 양의 상대 지수(최소 22.5, 평균 49.6, 최대 73.8)를 보였습니다. 절대 검색량은 아닙니다.",
      sources: [latestDemand]
    },
    officialSources: [{ label: "국세청 · 2026년 귀속 연말정산 안내 확인처", url: "https://www.nts.go.kr/" }],
    scope: "2026년 귀속 근로소득 연말정산 계산의 적용 범위와 예외를 공식 안내 원문과 대조한 뒤 검토합니다.",
    risks: "미발표 값과 공제 기준을 추정하지 않습니다.",
    createdAt: "2026-11-29 09:15",
    status: "보류",
    decision: "2026년 귀속 세법 개정과 공제 항목이 많아 국세청의 2026년 귀속 연말정산 안내 원문 전체를 대조하기 전에는 정확하게 계산할 수 없습니다."
  },
  {
    id: "car-tax",
    title: "자동차세 계산기",
    what: "승용차(내연기관·하이브리드·전기차)의 배기량·용도 구분·최초 등록 시기(차령 경감)와 1·3·6·9월 연납 시기에 따른 자동차세 본세·지방교육세·연납 절감액을 브라우저에서 계산합니다.",
    why: {
      text: "일반 차량 소유자가 6월·12월 정기분과 1월 연납 시기에 자동차세를 자주 확인하며, 기존 사이트에는 자동차세 계산기가 없었습니다. 네이버 데이터랩 2026-10-27~11-26 일간 비교에서 ‘자동차세 계산기, 자동차세 연납 계산기’ 묶음이 31일 전 기간 양의 상대 지수(최소 12.8, 평균 15.8, 최대 18.6)를 기록했습니다(비교 대상: DSR 계산기 평균 56.0, 타이머·스톱워치 평균 48.5, 기초대사량·칼로리 평균 15.7, 증여세 계산기 평균 10.1; 상대 지수이며 절대 검색량은 아님). DSR은 금융위원회 스트레스 DSR 세부 공고 원문을 이번 환경에서 직접 대조할 수 없어 보류했고, 2026년 현행 법령 원문으로 정확히 검증할 수 있는 자동차세 계산기를 선정했습니다.",
      sources: [{ label: "네이버 데이터랩 · 5개 계산기·도구 주제 비교 (2026-10-27~11-26)", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_f929c93bf625b3e190287f5f6a50aee0" }]
    },
    officialSources: [
      { label: "국가법령정보센터 · 지방세법 제127조 (과세표준과 세율)", url: "https://www.law.go.kr/법령/지방세법/제127조" },
      { label: "국가법령정보센터 · 지방세법 제128조 (납기와 연납 공제)", url: "https://www.law.go.kr/법령/지방세법/제128조" },
      { label: "국가법령정보센터 · 지방세법 제150조·제151조 (지방교육세 30%)", url: "https://www.law.go.kr/법령/지방세법/제151조" },
      { label: "국가법령정보센터 · 지방세법 시행령 제122조·제125조 (차령·공제율 5%)", url: "https://www.law.go.kr/법령/지방세법시행령/제125조" },
      { label: "국가법령정보센터 · 지방세기본법 제59조 (10원 미만 절사)", url: "https://www.law.go.kr/법령/지방세기본법/제59조" }
    ],
    scope: "생활 계산 하위 /tools/car-tax/ 1페이지. 내연기관·하이브리드 및 전기 승용차, 비영업용·영업용, 최초 등록 반기별 차령 경감(3~12년 최대 50%), 지방교육세(비영업용 30%), 1·3·6·9월 연납 비교, 10만 원 이하 6월 일괄 부과 안내, 복사·초기화·바로가기 검색을 제공합니다.",
    risks: "승용자동차 표준세율(지방세법 제127조) 기준이며 승합·화물·특수·이륜차, 지자체 탄력세율, 중도 취득·양도 일할계산, 장애인·국가유공자 감면은 제외합니다. 입력값은 전송하거나 저장하지 않습니다.",
    createdAt: "2026-11-27 14:25",
    status: "완료",
    decision: "필요성·범용성, 최근 31일 네이버 데이터랩 연속 수요, 2026년 현행 지방세법·시행령 원문 근거를 모두 충족해 선정·구현했습니다.",
    result: { label: "자동차세 계산기", url: "https://everyhub.github.io/tools/car-tax/" }
  },
  {
    id: "loan-interest",
    title: "대출 이자 계산기",
    what: "대출 원금·기간·금리와 거치 기간을 입력해 원리금균등·원금균등·만기일시상환의 월 상환액, 총이자, 총상환액과 방식별 총이자 비교를 브라우저에서 계산합니다.",
    why: {
      text: "일반 사용자가 주택담보·전세·신용대출·할부 이용 전 상환 방식별 월 부담과 총이자를 자주 비교하며, 기존 사이트에는 디딤돌·버팀목 전용 계산기만 있고 범용 대출 이자 계산기가 없었습니다. 네이버 데이터랩 2026-10-26~11-25 일간 조회에서 ‘대출 이자 계산기, 대출이자 계산기, 원리금균등 계산기’ 묶음이 31일 전 기간 양의 상대 지수(최소 45.6, 평균 75.3, 최대 100.0)로 비교 후보 5건(대출 이자, DSR, 타이머·스톱워치, 자동차세, 증여세) 중 가장 높았습니다. 상대 지수이며 절대 검색량은 아닙니다.",
      sources: [{ label: "네이버 데이터랩 · 5개 계산기·도구 주제 비교 (2026-10-26~11-25)", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_044082948704453c0488a2768e1e59d8" }]
    },
    officialSources: [
      { label: "국가법령정보센터 · 이자제한법 제2조 (이자의 최고한도)", url: "https://www.law.go.kr/법령/이자제한법/제2조" },
      { label: "국가법령정보센터 · 이자제한법 최고이자율 규정 (연 20%)", url: "https://www.law.go.kr/법령/이자제한법제2조제1항의최고이자율에관한규정" },
      { label: "국가법령정보센터 · 금융소비자보호법 제19조 (설명의무)", url: "https://www.law.go.kr/법령/금융소비자보호에관한법률/제19조" },
      { label: "한국주택금융공사 · 주택담보대출 상환방식 안내", url: "https://www.hf.go.kr/ko/sub01/sub01_01_01.do" }
    ],
    scope: "생활 계산 하위 /tools/loan-interest/ 1페이지. 원리금균등·원금균등·만기일시상환, 거치 기간, 방식별 총이자 비교, 법정 최고이자율(연 20%) 초과 안내, 쉼표 표기·복사·초기화·바로가기 검색을 제공합니다.",
    risks: "월 단위 표준 상환 산식(원 단위 반올림) 기준이며 은행별 일할 계산, 변동금리, 중도상환수수료, 개인 신용·DSR 한도 심사는 제외합니다. 입력값은 전송하거나 저장하지 않습니다.",
    createdAt: "2026-11-26 19:22",
    status: "완료",
    decision: "필요성·범용성, 최근 31일 네이버 데이터랩 상대 지수 1위, 공식 법령·기관 근거를 모두 충족해 선정·구현했습니다.",
    result: { label: "대출 이자 계산기", url: "https://everyhub.github.io/tools/loan-interest/" }
  },
  {
    id: "deposit-interest",
    title: "예금·적금 이자 계산기",
    what: "정기예금과 정기적금의 세전 이자, 이자 과세액, 세후 이자, 만기 예상 수령액을 단리·월복리와 과세 기준별로 브라우저에서 계산합니다.",
    why: {
      text: "일반 사용자가 정기예금·정기적금 가입 전 만기 수령액을 자주 비교하며, 기존 페이지에는 예·적금 이자 계산기가 없었습니다. 네이버 데이터랩 2026-10-26~11-25 일간 조회에서 ‘적금 이자 계산기, 예금 이자 계산기, 이자 계산기’ 묶음이 31일 전 기간 양의 상대 지수(최소 48.1, 평균 79.1, 최대 100.0)로 비교 후보 5건 중 가장 높았습니다. 상대 지수이며 절대 검색량은 아닙니다.",
      sources: [{ label: "네이버 데이터랩 · 5개 계산기 주제 비교 (2026-10-26~11-25)", url: "https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ab2f0d867f66cca6b6173ad2e50a8502" }]
    },
    officialSources: [
      { label: "국가법령정보센터 · 소득세법 제129조 (이자소득 14%)", url: "https://www.law.go.kr/법령/소득세법/제129조" },
      { label: "국가법령정보센터 · 지방세법 제103조의13 (개인지방소득세 10%)", url: "https://www.law.go.kr/법령/지방세법/제103조의13" },
      { label: "국가법령정보센터 · 조세특례제한법 제88조의2 (비과세종합저축)", url: "https://www.law.go.kr/법령/조세특례제한법/제88조의2" },
      { label: "국가법령정보센터 · 조세특례제한법 제89조의3 (조합등예탁금 저율과세)", url: "https://www.law.go.kr/법령/조세특례제한법/제89조의3" },
      { label: "국가법령정보센터 · 국고금 관리법 제47조 (10원 미만 절사)", url: "https://www.law.go.kr/법령/국고금관리법/제47조" }
    ],
    scope: "생활 계산 하위 /tools/deposit-interest/ 1페이지. 정기예금·정기적금, 단리·월복리, 일반과세(15.4%)·비과세(0%)·조합등예탁금(1.4%·2026년 신규 5%), 10원 미만 세액 절사, 쉼표 표기·복사·초기화·바로가기 검색을 제공합니다.",
    risks: "월 단위 표준 산식 기준이며 은행별 일할 계산(365/366일), 우대금리 조건, 중도해지, 비과세·조합등예탁금 개인 한도 및 가입 요건 판정은 제외합니다. 입력값은 전송하거나 저장하지 않습니다.",
    createdAt: "2026-11-26 14:23",
    status: "완료",
    decision: "필요성·범용성, 최근 31일 네이버 데이터랩 상대 지수, 2026년 현행 법령 원문 근거를 모두 충족해 선정·구현했습니다.",
    result: { label: "예금·적금 이자 계산기", url: "https://everyhub.github.io/tools/deposit-interest/" }
  },
  {
    id: "supermoon-viewing",
    title: "2026년 가장 큰 보름달·월출 확인 안내",
    what: "12월 24일 가장 큰 보름달을 볼 때 달이 차는 시각과 지역별로 달이 뜨는 시각을 어디에서 확인할지 안내합니다.",
    why: {
      text: "2026-11-25 19시대 KST Google Trends 한국 급상승 검색 RSS에서 ‘슈퍼문’ 항목을 확인했습니다. 한국천문연구원은 12월 24일에 2026년 중 가장 큰 보름달을 볼 수 있다고 발표했습니다. 관측 장소의 월출 시각을 직접 확인할 수 있게 안내합니다.",
      sources: [{ label: "Google Trends 한국 급상승 검색 RSS · 2026-11-25 확인", url: "https://trends.google.com/trending/rss?geo=KR" }]
    },
    officialSources: [
      { label: "한국천문연구원 · 2026년도 주목할 천문현상", url: "https://www.kasi.re.kr/publication/post/newsMaterial/32192" },
      { label: "한국천문연구원 · 월별 해·달 출몰시각", url: "https://astro.kasi.re.kr/kor/life/pageView/6" }
    ],
    scope: "생활 정보 /info/supermoon-viewing/ 한 페이지. 2026년 12월 24일 한국시간 날짜, 보름달이 되는 시각과 지역별 월출의 차이, 공식 조회 순서를 안내합니다.",
    risks: "위치 권한 요청, 날씨 연동, 관측 가능 여부 예측, 미발표 연도 계산은 제외합니다. 지역별 실제 시각은 공식 조회를 안내합니다.",
    createdAt: "2026-11-25 19:19",
    status: "보류",
    decision: "급상승 검색어와 공식 자료는 확인했지만, 한 차례 천문 현상은 기존 천문연구원 안내와 월출 조회로 확인할 수 있어 별도 페이지의 필요성이 충분하지 않습니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/10"
  },
  {
    id: "digital-tourism-card",
    title: "디지털 관광주민증 발급·현장 사용 안내",
    what: "발급 지역을 고르고 방문 전 혜택을 조회한 뒤 현장에서 공식 QR 안내를 따르는 순서를 정리합니다.",
    why: {
      text: "2026-11-24 제50회 국무회의는 디지털관광주민증 발급·활용 근거를 마련한 관광진흥법의 12월 3일 시행과 시행령 심의·의결 내용을 브리핑했습니다. 지역별 참여 시설과 사용 방법을 방문 전에 확인하는 데 도움이 됩니다. 국내 검색량은 확인하지 못했습니다.",
      sources: [{ label: "대한민국 정책브리핑 · 제50회 국무회의", url: "https://www.korea.kr/briefing/stateCouncilView.do?newsId=148976402" }]
    },
    officialSources: [
      { label: "한국관광공사 · 디지털 관광주민증 서비스 소개", url: "https://korean.visitkorea.or.kr/dgtourcard/biz/svcIntro/svcIntro.do" },
      { label: "한국관광공사 · 디지털 관광주민증 공식 조회", url: "https://korean.visitkorea.or.kr/dgtourcard/" }
    ],
    scope: "생활 정보 /info/digital-tourism-card/ 한 페이지. 발급과 현장 사용 순서, 해당 지역·시설·혜택을 확인하는 공식 링크를 제공합니다.",
    risks: "회원 로그인·대리 발급·QR 생성·시설 목록 복제를 제외합니다. 혜택이나 할인율은 보장하지 않으며 구현 시 공포 원문과 시행일을 재확인합니다.",
    createdAt: "2026-11-25 19:19",
    status: "보류",
    decision: "공식 조회가 이미 제공되며, 별도 안내를 추가할 만큼 최근 검색 수요는 확인하지 못했습니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/11"
  },
  {
    id: "uuid-v4",
    title: "UUID v4 생성·형식 검사",
    what: "UUID v4를 브라우저에서 한 개 또는 소량 생성·복사하고, 붙여 넣은 문자열의 형식·버전·변형 비트를 검사합니다.",
    why: {
      text: "2026-11-25 KST에 확인한 uuidjs/uuid 공개 저장소의 별은 15,345개로 개발자 관심의 간접 지표입니다. 테스트용 식별자를 복사하거나 기존 값이 v4 형식인지 확인할 수 있습니다. 국내 검색량이나 실제 이용자 수는 확인하지 못했습니다.",
      sources: [{ label: "uuidjs/uuid 공식 저장소 · 공개 별 집계", url: "https://github.com/uuidjs/uuid" }]
    },
    officialSources: [
      { label: "IETF · RFC 9562 §5.4 UUIDv4", url: "https://www.rfc-editor.org/rfc/rfc9562.html#section-5.4" },
      { label: "W3C · Web Cryptography Level 2 randomUUID", url: "https://www.w3.org/TR/webcrypto-2/#Crypto-method-randomUUID" }
    ],
    scope: "개발 도구 /tools/uuid-v4/ 한 페이지. 보안 컨텍스트에서 Web Crypto로 최대 20개까지 생성하고 한 줄씩 복사하거나 UUID v4 형식을 검사합니다.",
    risks: "다른 UUID 버전, 고유성 보장, 인증 토큰 용도, 외부 전송, 브라우저 저장은 제외합니다.",
    createdAt: "2026-11-25 19:19",
    status: "보류",
    decision: "저장소 별 수는 최근 검색 수요를 보여 주지 않으며, 개발 테스트 중심의 도구입니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/12"
  },
  {
    id: "smishing-checklist",
    title: "스미싱 의심 문자 확인·신고 체크리스트",
    what: "문자 링크를 누르지 않고 발신기관에 확인하는 순서, KISA 공식 확인과 118 상담 경로를 정리합니다.",
    why: {
      text: "누구나 의심 문자를 받을 수 있습니다. 네이버 데이터랩의 2026-08-24~11-24 일간 조회에서 ‘스미싱 신고, 스미싱 확인’ 묶음은 마지막 30일 중 22일에 양의 상대 지수를 보였습니다. 절대 검색량은 아닙니다.",
      sources: [{ label: "네이버 데이터랩 · 3개 주제 비교", url: "https://m.datalab.naver.com/trendResult.naver?hashKey=N_3d488555bfb1fa10dea9a4f369641ba1" }]
    },
    officialSources: [
      { label: "KISA 보호나라 · 스미싱 확인서비스 및 118 상담", url: "https://www.boho.or.kr/kr/subPage.do?menuNo=205116" },
      { label: "경찰청 · 사이버범죄 신고시스템", url: "https://ecrm.police.go.kr/minwon/main" }
    ],
    scope: "검토 범위는 생활 정보의 /info/smishing-checklist/ 안내 1페이지였습니다.",
    risks: "사이트가 악성 여부를 판정하거나 링크·문자·번호를 수집하지 않습니다.",
    createdAt: "2026-11-25 09:43",
    status: "거절",
    decision: "최근 수요와 공식 근거는 확인했지만 저장소 관리자의 기존 거절 결정을 유지합니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/7"
  },
  {
    id: "http-status-codes",
    title: "HTTP 상태 코드 빠른 찾기",
    what: "상태 번호 또는 한국어 키워드로 등록된 HTTP 상태 코드를 찾고 IANA에서 연결한 표준을 엽니다.",
    why: {
      text: "404·429·503의 차이를 점검할 때 유용하지만, ‘HTTP 상태 코드, HTTP 오류 코드’ 묶음은 동일한 네이버 데이터랩 조회에서 마지막 30일 중 하루만 양의 상대 지수를 보였습니다.",
      sources: [{ label: "네이버 데이터랩 · 3개 주제 비교", url: "https://m.datalab.naver.com/trendResult.naver?hashKey=N_3d488555bfb1fa10dea9a4f369641ba1" }]
    },
    officialSources: [
      { label: "IANA HTTP 상태 코드 등록부", url: "https://www.iana.org/assignments/http-status-codes" },
      { label: "RFC 9110 상태 코드", url: "https://www.rfc-editor.org/rfc/rfc9110.html#name-status-codes" }
    ],
    scope: "개발 도구에 /tools/http-status-codes/ 조회 화면 1페이지를 추가합니다.",
    risks: "조회값을 전송하지 않으며 URL에 요청을 보내는 상태 검사 기능은 제공하지 않습니다.",
    createdAt: "2026-11-25 09:43",
    status: "보류",
    decision: "기존 등록부로 조회할 수 있고 별도 도구를 추가할 만큼 최근 검색 수요가 뚜렷하지 않았습니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/8"
  },
  {
    id: "unicode-normalize",
    title: "유니코드 NFC·NFD 비교·변환기",
    what: "같은 문자열의 NFC·NFD 형태를 브라우저에서 비교·복사하고 코드 포인트 차이를 확인합니다.",
    why: {
      text: "겉보기에는 같은 문자열의 저장 형식을 비교할 때 유용하지만, ‘유니코드 정규화, NFC NFD’ 묶음은 동일한 네이버 데이터랩 조회에서 마지막 30일에 양의 상대 지수가 표시되지 않았습니다.",
      sources: [{ label: "네이버 데이터랩 · 3개 주제 비교", url: "https://m.datalab.naver.com/trendResult.naver?hashKey=N_3d488555bfb1fa10dea9a4f369641ba1" }]
    },
    officialSources: [
      { label: "Unicode UAX #15 정규화 표준", url: "https://unicode.org/reports/tr15/" },
      { label: "ECMAScript 문자열 정규화", url: "https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype.normalize" }
    ],
    scope: "개발 도구에 /tools/unicode-normalize/ 비교·변환 화면 1페이지를 추가합니다.",
    risks: "NFC·NFD만 지원하며, 파일명 일괄 변경·파일 업로드·입력 저장은 하지 않습니다.",
    createdAt: "2026-11-25 09:43",
    status: "거절",
    decision: "기존 거절 결정을 유지합니다. 문자열 정규화가 필요한 상황에 한정되며 최근 검색 수요도 뚜렷하지 않았습니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/9"
  },
  {
    id: "csv-json-converter",
    title: "CSV·JSON 변환기",
    what: "표 데이터를 CSV와 JSON 객체 배열 사이에서 양방향으로 바꾸고, 결과를 내려받을 수 있는 브라우저 도구를 제안합니다.",
    why: {
      text: "2026-11-25 KST에 확인한 브라우저용 CSV 도구 Papa Parse의 공개 저장소 별 13,601개는 개발자 관심의 간접 근거입니다. 국내 검색량이나 이용자 수는 아닙니다. 기존 JSON 정리 도구만으로는 스프레드시트에서 내보낸 표를 JSON으로 바꿀 수 없습니다.",
      sources: [
        {
          label: "Papa Parse 공식 저장소와 공개 별 집계",
          url: "https://github.com/mholt/PapaParse"
        }
      ]
    },
    officialSources: [
      {
        label: "Python 공식 문서 원본: CSV와 구분자·인용 규칙",
        url: "https://github.com/python/cpython/blob/main/Doc/library/csv.rst"
      },
      {
        label: "Python 공식 문서 원본: JSON 데이터 형식",
        url: "https://github.com/python/cpython/blob/main/Doc/library/json.rst"
      }
    ],
    scope: "개발 도구 하위 /tools/csv-json-converter/ 1페이지. UTF-8 CSV의 첫 줄을 열 이름으로 사용하며 따옴표·쉼표·필드 내부 줄바꿈을 처리합니다. 변환 결과 복사·다운로드와 합성 예제를 제공합니다.",
    risks: "서버 전송·저장, XLSX, 중첩 JSON 평탄화와 자동 숫자 추론은 제외합니다. 중복 열 이름과 행 길이 불일치를 알리며, CSV 내보내기는 스프레드시트의 수식 해석 위험과 안전 처리의 차이를 안내합니다.",
    createdAt: "2026-11-25 09:16",
    status: "완료",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/4"
  },
  {
    id: "civil-service-fertility-leave",
    title: "국가·지방공무원 난임휴직 준비 체크리스트",
    what: "새 난임휴직과 기존 난임치료 시술휴가의 차이, 해당 공무원이 소속기관에 확인할 절차와 서류를 정리하는 안내를 제안합니다.",
    why: {
      text: "2026-11-25 KST 공식 발표 확인: 행정안전부와 인사혁신처가 국무회의에서 의결된 임용령 개정과 12월 3일 시행을 안내했습니다. 휴가와 휴직을 혼동하지 않고 인사 담당 부서에 무엇을 물을지 정리할 수 있습니다. 국내 검색량은 확인하지 않았습니다.",
      sources: [
        {
          label: "대한민국 정책브리핑의 난임휴직 시행 안내",
          url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976392"
        }
      ]
    },
    officialSources: [
      {
        label: "행정안전부·인사혁신처의 임용령 개정 설명(정책브리핑)",
        url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976392"
      },
      {
        label: "국가법령정보센터: 시행일과 공포 원문 재확인",
        url: "https://www.law.go.kr/"
      }
    ],
    scope: "임신·출산·육아 분야 /info/civil-service-fertility-leave/ 1페이지. 국가·지방 적용 근거를 나누고 시행일과 신청 전 확인 항목을 안내합니다. 체크리스트는 화면에서만 표시합니다.",
    risks: "민간 근로자 제도와 합쳐 설명하지 않으며 개인 자격·급여·승인 결과를 판단하지 않습니다. 공포된 시행 조문과 최신 지침을 구현 때 다시 확인하고 미공개 서류나 기준은 추정하지 않습니다. 치료 이력은 받지 않습니다.",
    createdAt: "2026-11-25 09:16",
    status: "제외",
    decision: "범용성 부족: 특정 직군에서 특정 사유로 휴직하려는 경우에만 해당합니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/5"
  },
  {
    id: "rare-disease-support-checklist",
    title: "국가관리대상 희귀질환 지원 확인 순서",
    what: "질환 지정 여부 조회, 건강보험 산정특례, 희귀질환자 의료비 지원 신청을 각각 어디에서 확인할지 정리하는 안내를 제안합니다.",
    why: {
      text: "2026-11-25 KST 공식 발표 확인: 질병관리청은 2026년 국가관리대상 희귀질환 신규 지정을 발표했습니다. 신규 지정과 산정특례 등록·의료비 지원 신청이 같은 절차가 아니라는 점을 안내하면 사용자가 다음 문의처를 찾기 쉽습니다. 국내 검색량은 확인하지 않았습니다.",
      sources: [
        {
          label: "대한민국 정책브리핑의 2026년 희귀질환 신규 지정 안내",
          url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976393"
        }
      ]
    },
    officialSources: [
      {
        label: "질병관리청 신규 지정 및 연계 지원 설명(정책브리핑)",
        url: "https://www.korea.kr/news/policyNewsView.do?newsId=148976393"
      },
      {
        label: "질병관리청 희귀질환 헬프라인(구현 전 연결 재확인)",
        url: "https://helpline.kdca.go.kr/"
      }
    ],
    scope: "생활정보 /info/rare-disease-support-checklist/ 1페이지와 지원금 일정 안내에서 링크 1개. 각 단계에서 확인해야 할 기관·절차·문의 경로를 구분합니다.",
    risks: "진단, 치료 조언, 개인별 자격 판정, 질환명·진료기록 입력과 신청 대행은 제외합니다. 신규 지정의 적용 시점이나 비용은 원문이 확인되지 않으면 표시하지 않으며, 조회처가 연결되는지 구현 전에 다시 검증합니다.",
    createdAt: "2026-11-25 09:16",
    status: "제외",
    decision: "범용성 부족: 국가관리대상 희귀질환 지원을 확인하는 특정 상황에 한정됩니다.",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/6"
  },
  {
    id: "move-in-checklist",
    createdAt: "2026-11-25 00:24",
    title: "전입신고·확정일자 체크리스트",
    what: "이사 전후 전입신고, 확정일자, 임대차 신고의 차이와 준비물·공식 신청 경로를 한 장에 정리합니다.",
    why: {
      text: "카카오뱅크가 2026년 9월 이사·전입신고 가이드를 발행했고, 정부24는 전입신고를 별도 생애주기 서비스로 안내합니다. 임대차 신고 대상 계산기 다음에 실제 신청 순서를 찾는 사람에게 유용합니다. 검색량은 확인하지 않았습니다.",
      sources: [
        {
          label: "카카오뱅크 전입신고 안내 (2026-09-28)",
          url: "https://blog.kakaobank.com/posts/life-moving-in-registration"
        }
      ]
    },
    officialSources: [
      {
        label: "정부24 전입신고",
        url: "https://www.gov.kr/portal/onestopSvc/transferReport"
      },
      {
        label: "찾기쉬운 생활법령정보 확정일자",
        url: "https://www.easylaw.go.kr/CSP/OnhunqueansInfoRetrieve.laf?onhunqnaAstSeq=84&onhunqueSeq=3029"
      },
      {
        label: "국토교통부 부동산거래관리시스템",
        url: "https://rtms.molit.go.kr/main/serviceInfo.do"
      }
    ],
    scope: "주거 허브에 안내 1페이지와 기존 임대차 신고 계산기에서 이어지는 링크를 추가합니다.",
    risks: "보증금 보호를 보장하거나 신청을 대신하지 않습니다. 계약·지역·담당기관별 예외를 공식 안내로 연결합니다.",
    status: "완료",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/2"
  },
  {
    id: "continued-health-insurance",
    createdAt: "2026-11-25 00:24",
    title: "퇴사 후 건강보험 임의계속가입 체크리스트",
    what: "퇴사 후 지역가입, 피부양자, 임의계속가입의 차이와 첫 고지서를 기준으로 무엇을 확인할지 안내합니다.",
    why: {
      text: "2026년 10월에도 관련 안내가 새로 발행됐고 국민건강보험공단은 별도의 제도 소개를 운영합니다. 퇴직금·실업급여를 확인한 다음 보험 선택과 신청 시점을 파악하는 데 도움이 됩니다. 검색량은 확인하지 않았습니다.",
      sources: [
        {
          label: "2026년 10월 국내 임의계속가입 안내 (수요의 간접 신호)",
          url: "https://colaydle.com/nhis-voluntary-continued-coverage/"
        }
      ]
    },
    officialSources: [
      {
        label: "국민건강보험공단 제도 안내",
        url: "https://www.nhis.or.kr/static/alim/paper/oldpaper/202212/sub/18.html"
      },
      {
        label: "국가법령정보센터 국민건강보험법 제110조",
        url: "https://www.law.go.kr/법령/국민건강보험법/제110조"
      }
    ],
    scope: "퇴직·실업 허브에 안내 1페이지와 실업급여·4대보험 계산기에서 이어지는 링크를 추가합니다.",
    risks: "개인 자격이나 보험료는 사이트가 확정하지 않습니다. 가입 요건·기한은 구현 시점의 공단·법령 원문으로 다시 대조합니다.",
    status: "거절",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/3"
  },
  {
    id: "photo-location-metadata",
    createdAt: "2026-11-25 00:24",
    title: "사진 위치정보 확인·삭제 도구",
    what: "JPEG 사진에 GPS 메타데이터가 있는지 기기에서 확인하고 위치정보가 제거된 사본을 저장하는 도구를 제안합니다.",
    why: {
      text: "Apple은 촬영 장소가 사진에 포함된 상태로 공유될 수 있다고 안내하고, Google 포토는 카메라가 넣은 위치를 앱에서 제거할 수 없다고 설명합니다. 2026년 10월에 국내용 안내도 발행됐으며, 사진을 업로드하지 않고 확인하려는 사용자에게 쓸모가 있습니다. 검색량은 확인하지 않았습니다.",
      sources: [
        {
          label: "한국어 사진 위치정보 삭제 안내 (2026-10-30)",
          url: "https://sigilock.app/ko/guides/remove-location-from-photos"
        },
        {
          label: "Google 포토 위치 정보 도움말",
          url: "https://support.google.com/photos/answer/6153599?co=GENIE.Platform%3DiOS&hl=en"
        }
      ]
    },
    officialSources: [
      {
        label: "Apple 위치 메타데이터 안내",
        url: "https://support.apple.com/ko-kr/guide/personal-safety/ips0d7a5df82/web"
      }
    ],
    scope: "이미지·PDF 하위에 JPEG용 도구 1페이지와 합성 JPEG 개인정보 테스트를 추가합니다.",
    risks: "HEIC·동영상과 화면에 찍힌 장소는 제외합니다. 원본은 수정하지 않으며 사본의 GPS 제거와 방향이 바뀌지 않는지 확인합니다.",
    status: "완료",
    issueUrl: "https://github.com/everyhub/everyhub.github.io/issues/1"
  }
];

const priority = { 진행중: 0, 제안: 1, 보류: 1 };

export function sortAdminProposals(entries) {
  return entries.toReversed().sort((a, b) =>
    (priority[a.status] ?? 2) - (priority[b.status] ?? 2) || b.createdAt.localeCompare(a.createdAt));
}
