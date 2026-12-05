const site = 'https://everyhub.github.io';
const repo = 'https://github.com/everyhub/everyhub.github.io';
const open = (requirement, reason, status = '미확인', links = []) => ({ requirement, status, reason, links });
const verified = (requirement, path, evidence) => ({
  requirement, status: '완료', evidence, links: [path.startsWith('/') ? site + path : path],
});
const tool = (requirement, id, evidence) => verified(requirement, '/tools/' + id + '/', evidence);
export const sharedWishTree = open('여러 방문자가 함께 만드는 공유 트리(B)', '사용자 결정: A 먼저, B는 나중에', '대기', [site + '/ops-7f3a9c2d/#shared-wish-tree']);

export const auditItems = {
  'business-model': [
    verified('기존 프로젝트와 독립된 정적 정보 사이트', '/', '에브리허브 운영 주소·브랜드·도구 허브 확인'),
    open('광고 승인과 실제 자동 수익', '계정 내부 승인·실수익 기록은 미제공입니다. 운영 사이트 방문만으로 수익을 확인할 수 없습니다.'),
  ],
  'search-visibility': [
    verified('기술적 검색 노출 준비', '/sitemap.xml', '공개 URL 응답·canonical 및 소유 확인용 메타 태그 검사'),
    open('Google과 네이버 실제 색인·검색 유입', '소유자 콘솔의 색인·검색 성과 데이터가 필요합니다.'),
  ],
  'pages-start': [
    verified('GitHub Pages 배포', '/', '배포 Actions build/deploy 성공과 운영 주소 HTTP 200 대조'),
    verified('연봉 금액별 검색용 정적 페이지', '/salary/4000/', '연봉 상세 템플릿을 네 화면 너비에서 열고 canonical 확인'),
    tool('연봉 실수령액 계산기', 'salary-calculator', '유효 입력·공란·범위 검사를 브라우저에서 실행'),
  ],
  'anonymous-title': [
    verified('페이지 이름에 개인 이름 미사용', '/', '헤더 로고의 대체 텍스트와 문서 제목의 에브리허브 표기 확인'),
    verified('개인 이름 대신 지속적으로 서비스 브랜드 표시', '/', '공용 헤더와 대표 도구 템플릿의 브랜드 확인'),
  ],
  'organization-choice': [
    verified('선택한 무료 GitHub 조직 주소로 배포', '/', '운영 주소와 GitHub 저장소 소유자 일치'),
  ],
  'organization-url': [
    verified('지정한 조직을 저장소 소유자로 사용', repo, 'GitHub 저장소의 owner 및 공개 Pages 주소 확인'),
  ],
  'rename-request': [
    verified('조직 루트 사이트로 이름과 주소 반영', '/', 'GitHub Pages 운영 주소와 canonical 확인'),
  ],
  'rename-confirmed': [
    verified('사용자가 변경한 저장소 이름과 실제 주소 일치', repo, 'GitHub 저장소 및 사이트 루트 확인'),
  ],
  'github-instructions': [
    verified('GitHub 연결·저장소 설정 절차 안내', repo + '/blob/main/README.md', '사용자에게 절차를 안내하고 저장소 운영 방법을 문서화'),
  ],
  'integration-confirmed': [
    open('사용자가 완료했다고 알린 GitHub 앱 연동', '특정 사용자의 설치 화면에는 접근하지 않았고 이후에는 승인된 토큰 푸시가 확인되었습니다.'),
  ],
  'token-choice': [
    verified('선택한 토큰 방식의 쓰기·배포', repo + '/actions/runs/45436070005', '승인된 기존 토큰으로 푸시 및 Pages 성공 확인; 값은 기록하지 않음'),
  ],
  'official-materials': [
    ...[
      ['최저임금', 'minimum-wage'], ['주휴수당', 'weekly-holiday-pay'], ['퇴직금', 'severance-pay'],
      ['실업급여', 'unemployment-pay'], ['육아휴직급여', 'parental-leave-pay'], ['4대보험', 'insurance-rates'], ['연차', 'annual-leave'],
    ].map(([name, id]) => tool(name + ' 공식 기준 계산·안내', id, '운영 폼·공식 자료 영역과 범위 검사')),
    open('전 연도 전 항목 값 최신화', '노동·세금·주거 법령과 공휴일 대조를 관리 페이지에 기록했습니다. SH 개별 모집공고의 전환이율·한도와 미발표 공식 수치는 별도 확인이 필요합니다.', '부분', [site + '/ops-7f3a9c2d/#official-value-evidence']),
  ],
  'site-verification': [
    verified('Google 및 네이버 소유 확인 메타 적용', '/', '운영 HTML에서 소유 확인 태그 두 개 확인(값은 공개 기록에 복제하지 않음)'),
    open('Google 및 네이버 계정 내 소유 확인 성공', '관리자 전용 콘솔에는 접근하지 않았습니다.'),
  ],
  'after-verification': [
    verified('제출 대상 XML 사이트맵 제공', '/sitemap.xml', 'XML 목록을 읽고 동일 출처 URL의 응답과 canonical 확인'),
    open('두 포털에서 사이트맵 처리 완료', '소유자 콘솔이나 검색 사이트의 처리 상태 증거가 없습니다.'),
  ],
  'sitemap-submitted': [
    verified('사이트맵 공개 응답', '/sitemap.xml', 'XML 응답 및 공개 URL 목록 검사'),
    open('사용자가 알린 실제 제출 결과', '제출 완료 알림과 포털 내부의 성공 처리는 별개입니다.'),
  ],
  'year-2027': [
    verified('공개된 2026·2027 항목 구분', '/info/yearly-rates/', '연도별 비교표와 공식 근거 섹션을 확인'),
    tool('확인 가능한 2027년 보험료율과 상반기 국민연금 기준소득월액', 'insurance-rates', '2026-11-25 보건복지부의 건강보험 총 7.19%, 건강보험료 대비 장기요양 13.90% 결정 및 고시 제2026-31호의 2027년 6월분까지 41만~659만 원을 운영 비교 페이지와 대조했습니다.'),
    open('미확정 2027 항목 자동 추정 없이 갱신', '고용노동부의 구직급여·출산휴가 상한과 업종별 산재 요율, 공단의 하반기 연금·건강보험 상하한, 국세청의 근로소득 간이세액표 확정 원문이 필요합니다. 행정예고는 적용하지 않습니다.', '부분', [site + '/info/yearly-rates/', repo + '/blob/main/README.md']),
  ],
  'korean-wording': [
    verified('주요 메뉴와 홈 제목의 한국어 표기', '/', '홈·주요 허브 제목/메뉴를 확인'),
    verified('페이지 템플릿의 한국어 본문·양식·오류 문구 감수', '/sitemap/', '페이지 템플릿과 입력 도움말·오류 문구를 검토하고 급여 FAQ, 주거 입력 안내, PDF 도움말과 JSON 오류 문구를 수정했습니다. 운영 브라우저에서 잘못된 JSON 입력의 한국어 안내를 확인했습니다.'),
  ],
  'panel-and-content': [
    verified('사이트맵형 좌측 패널', '/', '좌측 메뉴와 모바일 메뉴 그룹 렌더링 확인'),
    verified('주거·근로·정보·도구로 연봉 외 주제 분리', '/sitemap/', '해당 허브 링크와 운영 페이지 응답 확인'),
    open('주제 추가로 인한 실제 검색 유입 증가', '사용자 또는 검색 콘솔 지표가 없습니다.'),
  ],
  'maintain-readme': [
    verified('현재 구조·실행·배포·운영 설명', repo + '/blob/main/README.md', '운영 절차와 감사 명령을 공개 README에서 확인'),
    verified('변경 시 README 갱신 기준', repo + '/blob/main/README.md', '새 작업의 검증 및 README 갱신 규칙을 문서화하고 이번 변경 설명도 갱신'),
  ],
  'news-categories': [
    ...[['korea', '국내 IT'], ['world', '해외 IT'], ['ai', 'AI 모델·이슈'], ['trending', '핫이슈']].map(([id, name]) =>
      verified(name + ' 별도 소식 페이지', '/news/' + id + '/', '운영 페이지의 제목·출처 링크·기사 목록 확인')),
  ],
  'news-cadence': [
    verified('별도 뉴스 작업 수동 실행 경로', repo + '/actions/runs/45426475348', 'workflow_dispatch의 build 및 deploy 성공'),
    verified('실제 뉴스 예약 실행과 배포', repo + '/actions/runs/45515165966', '2026-11-25 09:04 KST 시작, event=schedule, refresh / build·refresh / deploy 모두 success'),
    verified('추천 실행에 연결한 뉴스 보완 갱신 절차', repo + '/actions/runs/45525260475', '2026-11-25 10:22 KST workflow_dispatch에서 112건을 수집했고 피드 실패 0건, 빌드·배포 성공을 확인했습니다. 같은 확인 절차를 추천 운영 문서에 기록했습니다.'),
    open('권장 주기 30분의 지속 실행', '2026-11-25 10:26 KST 재조회까지 09:04 KST 이후 예약 성공 1건만 확인했습니다. 보완 실행은 예약 건수에서 제외하며, 반복 실행 기록이 필요합니다.', '미확인', [repo + '/actions/workflows/news.yml']),
  ],
  'non-calculators': [
    verified('계산기 외 생활정보 허브', '/info/', '공휴일, 세무 일정, 연도별 기준 안내 링크 확인'),
    verified('공휴일과 주요 일정 캘린더', '/info/holidays/2026/', '월별 표, 오늘과 대체공휴일 표시 검사'),
    verified('정부 지원금·신청 일정', '/info/support-calendar/', '9216f93 운영 390·1440px에서 복지로 온라인 신청 기간과 국세청 마감일, 고용24 상시 접수 및 접수처 확인'),
  ],
  'background-tool': [
    tool('도구 메뉴에서 누끼 실행 및 저장', 'background-removal', '합성 이미지 선택 후 모델 실행과 저장 활성화 확인'),
    tool('파일·사진 외부 전송 없음', 'background-removal', '모델·WASM를 포함한 브라우저 요청이 전부 동일 출처 GET인지 확인'),
    ...[
      ['글자 수', 'character-count'], ['만 나이', 'age'], ['D-day', 'date-difference'], ['평수 변환', 'area-converter'],
      ['이미지 크기 변경·압축', 'image-resize'], ['QR 생성', 'qr-generator'], ['비밀번호 생성', 'password-generator'],
    ].map(([name, id]) => tool(name, id, '운영 폼 실행, 결과 또는 다운로드 표시 검사')),
    tool('HEIC → JPG 변환', 'image-resize', '9216f93 운영 Chromium 390·1440px에서 합성 HEIC가 12×8 JPG로 저장되며 WASM 포함 같은 출처 GET만 사용함을 확인'),
  ],
  'shortcut-home': [
    verified('홈에서 카드별 바로가기', '/#shortcuts', '카드와 바로가기 검색의 데스크톱·모바일 배치 확인'),
  ],
  'old-home-name': [
    verified('홈의 기존 ‘일과 급여’ 브랜드명 교체', '/', '문서 제목과 헤더의 에브리허브 확인'),
  ],
  'chosen-brand': [
    verified('에브리허브 (EveryHub) 브랜드·주소 일치', '/', '헤더, 문서 제목, everyhub.github.io canonical 확인'),
  ],
  'housing-tools': [
    tool('일반 전월세 전환 한도', 'rent-conversion', '운영 폼·입력 경계 검사'),
    tool('LH·SH 공공임대 보증금 전환', 'public-rent-conversion', '운영 폼의 LH·SH 안내, 공고별 입력 및 범위 검증'),
    verified('주거 허브에 전세대출·복비·취득세·청약 도구', '/housing/', '해당 링크와 도구 폼 운영 검사'),
  ],
  'compact-nav': [
    verified('HTML 메뉴·사이트맵 요약', '/sitemap/', '분야별 허브 중심 링크와 모바일 가로 넘침 검사'),
    verified('XML 목록 및 기존 주소 유지', '/sitemap.xml', 'XML URL 목록 응답·canonical 대조 및 대표 연봉 상세 검사'),
  ],
  'github-permission': [
    verified('변경된 권한으로 기본 브랜치 푸시', repo + '/actions/runs/45436070005', '푸시 이벤트와 빌드·배포 성공 확인'),
    verified('수동 워크플로 실행 권한', repo + '/actions/runs/45426475348', '수동 뉴스 워크플로 성공 확인'),
    open('저장소 내부 Actions 정책·세부 권한', 'Actions permissions 조회가 403입니다. 저장소·조직 관리자의 정책 화면 확인 또는 해당 권한으로 읽은 결과가 필요합니다.'),
  ],
  'writing-tools': [
    tool('공백 포함·제외 및 UTF-8 글자 수', 'character-count', '합성 한글 입력으로 운영 결과 검사'),
    tool('자기소개서 목표값·직접 입력', 'character-count', '500·1,000·1,500자 예시 및 직접 입력 결과'),
    tool('공식 Bluesky 글자 수·바이트 한도', 'character-count', '390·1440px에서 301자 입력 시 1자 초과 및 2,097바이트 남음 확인'),
    tool('X 일반 게시글 가중치·링크 규칙', 'character-count', '9216f93 운영 390·1440px에서 한글·가족 이모지·긴 URL 입력의 가중치 29, 280 중 251 남음 확인'),
    tool('여권 사진 자르기', 'passport-photo', '390·1440px에서 합성 PNG로 413×531 JPG 생성과 다운로드 확인'),
    tool('증명사진 직접 지정 크기', 'passport-photo', '390·1440px에서 합성 PNG로 320×400 JPG 생성과 다운로드 확인'),
    tool('공식 범위의 음력↔양력 변환', 'lunar-calendar', 'KASI의 37개 월초·월 길이 대조 및 390·1440px에서 2028 윤5월 1일 왕복 변환'),
    tool('사다리 타기', 'ladder-draw', '390·1440px에서 두 참가자와 두 결과 입력 후 그림과 두 도착점 확인'),
    ...[
      ['텍스트 정리', 'text-cleanup'], ['텍스트 비교', 'text-compare'], ['PDF 합치기', 'pdf-merge'],
      ['PDF 추출', 'pdf-split'], ['이미지 → PDF', 'images-to-pdf'], ['근무일수·공휴일 제외', 'workdays'],
      ['세계 시간', 'world-time'], ['BMI', 'bmi'], ['길이·무게·온도 변환', 'unit-converter'],
      ['퍼센트·할인율', 'percentage'], ['더치페이', 'split-bill'], ['무작위 추첨', 'random-picker'],
      ['JSON', 'json-formatter'], ['Base64·URL 인코딩', 'text-encoding'], ['QR 코드', 'qr-generator'],
      ['비밀번호', 'password-generator'], ['색상 변환', 'color-converter'],
    ].map(([name, id]) => tool(name, id, '운영 폼 실행 및 결과 또는 다운로드 검사')),
  ],
  'sidebar-redesign': [
    verified('분야별 아이콘·대표 링크로 왼쪽 메뉴 간결화', '/', '사이드바 그룹 및 아이콘 표시 확인'),
    tool('현재 페이지·상위 그룹 강조', 'age', '운영 사이트에서 활성 도구 그룹 확인'),
    verified('모바일 메뉴 열고 닫기', '/', '좁은 화면 메뉴 토글과 Escape 확인'),
    verified('터치 타깃 크기·고정 스크롤·접힘 전환', '/', '720e41b 운영 390·768·1024·1440px에서 전 메뉴 키보드 토글, 영역 높이 44px 이상과 데스크톱 sticky·독립 스크롤 검사'),
  ],
  'header-home': [
    tool('우측 상단 홈 링크', 'age', '헤더 홈 링크와 목적지 확인'),
    verified('사이트맵 링크 메뉴 하단·푸터 이동', '/sitemap/', '운영 사이트의 메뉴와 푸터 링크 확인'),
  ],
  'salary-removed': [
    verified('홈에서 독립 연봉 입력 폼 제거', '/', '홈의 급여 카드만 유지하며 계산기 입력 폼 없음'),
    verified('기존 salary 쿼리와 해시 유지', '/?salary=4000#calculator', 'Playwright로 전용 도구로 이동한 URL을 정확히 대조'),
  ],
  'standalone-admin': [
    verified('별도 관리 페이지와 두 탭', '/ops-7f3a9c2d/', '관리 타임라인 및 추천 탭 HTTP 200와 noindex 확인'),
    verified('공개 메뉴·XML/HTML 사이트맵·robots.txt에서 미노출', '/sitemap.xml', '공개 탐색 목록에 관리 경로가 없음을 확인'),
  ],
  'visitor-count': [
    open('방문자 집계 도입', '명시적 사용자 승인 전에는 분석·추적 도구를 추가하지 않습니다.', '제외', [repo + '/blob/main/README.md']),
  ],
  'all-chip': [
    verified('각 홈 카드 우측 상단의 전체 → 칩', '/#shortcuts', '1440px·390px에서 카드와 칩 수, 배치, 링크 확인'),
  ],
  'convenience': [
    tool('결과 복사', 'salary-calculator', '운영 버튼을 눌러 복사 결과 확인'),
    tool('입력 초기화', 'age', '입력 후 초기화하여 기준일·값 상태 확인'),
    tool('금액 옆 천 단위 쉼표', 'salary-calculator', '입력 숫자와 시각 표시를 구분하고 계산 결과 확인'),
    verified('맨 위로 버튼', '/', '스크롤 후 버튼을 눌러 최상단 이동 확인'),
    verified('최근 본 도구', '/#shortcuts', '도구에서 돌아왔을 때 홈 목록에 이전 도구 표시 확인'),
    verified('홈 바로가기 검색', '/#shortcuts', '검색 결과 및 비어 있는 상태의 추천어 확인'),
    verified('비민감 설정 복원과 초기화', '/tools/character-count/', '720e41b 운영 390·1440px에서 글자 수 방식, 길이 단위, 면적 단위, 비밀번호 설정 재방문 복원 및 초기화 후 로컬 저장 삭제 확인'),
    verified('키보드 포커스 및 터치 영역', '/', '720e41b 운영 네 너비의 메뉴 타깃 크기 및 키보드 동작과 바로가기 입력 포커스 확인'),
  ],
  'geek-news': [
    verified('긱뉴스 국내 IT 상단', '/news/korea/', '운영 목록 첫 카드의 출처 확인'),
    verified('출처 필터 선택과 해제', '/news/korea/', '긱뉴스 버튼을 눌러 다른 출처 숨김과 전체 복원 확인'),
    verified('토스·GitHub Changelog·LY·DeepMind 피드', '/news/', '각 분야에서 해당 기사 출처 확인'),
    verified('NASA 제외, Hacker News 핫이슈 유지', '/news/trending/', '운영 핫이슈 기사 출처 확인'),
    verified('당근 테크 블로그', '/news/korea/', '390·1440px에서 해당 출처 버튼 선택 후 당근 기사만 표시됨을 확인'),
    verified('Engineering at Meta', '/news/world/', '390·1440px에서 해당 출처 버튼 선택 후 Meta 기사만 표시됨을 확인'),
    verified('우아한형제들 기술블로그 직접 가기', '/news/korea/', '9216f93 운영 390·1440px에서 공식 기술블로그 링크 확인'),
    open('우아한형제들 기술블로그 자동 수집', '공식 RSS·REST 피드가 수집 환경에서 HTTP 403을 반환합니다. 발행처가 해당 환경에서 읽을 수 있는 공식 피드를 제공하거나 접근을 허용해야 합니다.', '부분', ['https://techblog.woowahan.com/feed/', site + '/news/korea/']),
    open('Anthropic News 및 Meta AI 직접 피드', '확인한 발행처 RSS 후보가 404였으며 공식 배포 중인 호환 피드를 확인하지 못했습니다. 비공식 피드로 대체하지 않습니다.', '제외'),
    verified('주소로 바로 열 수 있는 출처별 보기', '/news/korea/#source-geeknews', '720e41b 운영 390·768·1024·1440px에서 출처 주소로 들어가면 해당 기사만 표시'),
  ],
  'date-four-digit': [
    tool('만 나이 여섯 자리 연도 입력 거부', 'age', '브라우저 유효성 검사·친절한 오류 메시지·기준일 재설정 확인'),
    tool('디데이·기타 날짜 도구의 경계 검사', 'date-difference', '빈 값·윤일·123456년·최솟값·최댓값에 대한 운영 브라우저 검사'),
  ],
  'quality-privacy': [
    verified('계산기·도구의 비정상 입력, 모바일 넘침, 콘솔 검사', '/tools/', '브라우저 감사에서 모든 일반 도구 폼과 대표 표시 너비를 검사'),
    verified('입력·파일은 기기 안에서 처리', '/tools/', '감사 중 네트워크를 가로채 동일 출처 GET/HEAD와 쿼리 없음 확인'),
    open('모든 기능·입력 조합 무결함', '자동 퍼징은 대표·경계 사례입니다. 모든 조합과 모든 브라우저에 대해 버그가 없음을 증명하지 못합니다.'),
  ],
  'holiday-calendar': [
    verified('2026·2027 각각 월별 12달 표와 기존 목록', '/info/holidays/2026/', '운영 두 페이지의 12개월 표와 법정공휴일·연휴 목록 확인'),
    verified('색상 범례·대체공휴일·오늘 KST 표시', '/info/holidays/2026/', '날짜를 2026-05-25 KST로 고정하여 today 및 substitute 표시 확인'),
    verified('연도 전환 링크', '/info/holidays/2027/', '2026·2027 상호 이동 링크와 반응형 레이아웃 확인'),
  ],
  'info-visuals': [
    verified('국세청 신고·납부 기간 타임라인', '/info/tax-calendar/', '월별 일정 섹션, 출처 및 모바일 가로 넘침 검사'),
    verified('연도별 요율 모바일 표', '/info/yearly-rates/', '운영 비교표를 390·768·1024·1440px에서 열어 넘침 검사'),
    verified('새 생활정보 페이지의 읽기 쉬운 타임라인', '/info/support-calendar/', '신청 날짜와 각 기관의 공고·접수처를 사업별 타임라인으로 제공'),
  ],
  'original-images': [
    verified('직접 제작한 헤더 마크·홈 일러스트', '/', '운영 홈에서 로고와 SVG 일러스트 로드 확인'),
    verified('파비콘·앱 아이콘·매니페스트', '/assets/brand/site.webmanifest', '운영 매니페스트 및 네 PNG 크기·SVG 자산 응답 확인'),
    verified('1200×630 공유 배너와 메타 태그', '/', '홈과 대표 도구의 OG/Twitter 이미지 메타 및 운영 이미지 응답 확인'),
    verified('원본 공개 라이선스', repo + '/blob/main/src/brand/LICENSE.txt', '원본 이미지 라이선스 파일은 CC0로 명시'),
  ],
  'fuzzy-search': [
    verified('나이·집/방/주거·퇴사·pdf 관련어', '/#shortcuts', '운영 검색에 예시값을 입력하고 기대 URL 및 순위 비교'),
    verified('오타와 초성', '/#shortcuts', '운영 검색에서 디데히와 ㅇㅂ의 기대 결과 비교'),
    verified('키보드·추천 빈 상태·분야와 일치어 표시', '/#shortcuts', '운영에서 /, 화살표, Enter, 결과가 없는 검색을 검사'),
    verified('모바일·사이드바에서 같은 검색 사용', '/#shortcut-search', '720e41b 운영 네 너비에서 사이드바 검색 링크가 동일한 검색창으로 포커스를 이동'),
  ],
  'search-release': [
    verified('검색 커밋·배포', repo + '/actions/runs/45422534123', 'build/deploy 성공과 운영 검색 결과 확인'),
  ],
  'previous-briefs': [
    verified('이전 작업의 커밋 및 배포 실행 링크 제공', repo + '/actions', '이전 회신에서 각 작업의 실행 링크 제시'),
    open('이전 각 작업의 모든 약속까지 완료', '뉴스 예약 실행과 일부 계정 증거·공식 자료 등은 해당 개별 행에 남아 있습니다. 완료한 보완의 운영 증거는 각 행에 기록했습니다.', '부분'),
  ],
  'schedule-recheck': [
    verified('수동 실행의 변경 없음 배포 건너뛰기', repo + '/actions/runs/45426026991', '수동 빌드에서 변경 없음 메시지와 deploy skipped 확인'),
    verified('예약 실행 재조회', repo + '/actions/runs/45515165966', 'Actions API event=schedule과 jobs를 대조해 2026-11-25 09:04 KST 시작 및 빌드·배포 성공 확인'),
  ],
  'admin-address': [
    verified('요청 타임라인 운영 주소', '/ops-7f3a9c2d/', '사용자에게 전달한 주소가 HTTP 200'),
  ],
  'leftover-link': [
    verified('홈에서 독립 연봉 공식 기준 링크 제거', '/', '홈 본문에서 해당 문구와 독립 블록 부재, 카드·검색 링크 유지 확인'),
  ],
  'truthful-status': [
    verified('초기 실패를 실제 성공 배포와 구분', '/ops-7f3a9c2d/', '관리 페이지 과거 운영 기록의 실패 및 사유 확인'),
    verified('요청 세부 항목까지 확인하고서만 종료하는 기준', '/ops-7f3a9c2d/', '운영 타임라인과 회귀 테스트에서 상위 완료에 모든 세부 항목의 설명 및 HTTPS 근거 요구 확인'),
  ],
  'site-layout': [
    verified('헤더와 페이지 그리드 양쪽 정렬', '/', '390·768·1024·1440px에서 헤더와 본문 좌우 경계를 비교'),
    verified('반응형 가로 스크롤 없음', '/sitemap/', '홈·허브·도구·뉴스·주거·정보·상세·관리 템플릿 브라우저 검사'),
    verified('한글 줄바꿈과 홈 제목/검색 정렬', '/#shortcuts', '390·1440px 홈에서 기능을 바로 줄바꿈과 제목·입력 위치 확인'),
    verified('390·1440px 템플릿별 줄바꿈과 글자 크기 감수', '/info/support-calendar/', '96개 템플릿 경로를 두 너비에서 캡처해 확인하고 지원 일정의 세로 글줄과 금액·요율의 모바일 표 줄바꿈을 수정했습니다.'),
  ],
  'proposals-feature': [
    verified('관리 페이지 추천 탭과 초기 제안 3건', '/ops-7f3a9c2d/recommendations/', '운영 카드와 실제 GitHub 이슈 링크 검사'),
    verified('공개 검색 동향을 조사한 첫 정기 후보 갱신', repo + '/actions/runs/45517359629', '2026-11-25 09:13 KST 첫 조사에서 한국 Google Trends 공개 표본과 정책 공고를 검토했고 제안 #4~#6 운영 반영을 확인했습니다. 네이버 비교 수치는 별도 행에서 추적합니다.'),
  ],
  'proposal-approval': [
    verified('각 제안의 무엇·왜·출처·범위·제외 조건', '/ops-7f3a9c2d/recommendations/', '세 카드에서 항목과 승인·거절 안내 확인'),
    verified('GitHub 이슈를 통한 승인 검토 링크', '/ops-7f3a9c2d/recommendations/', '승인 버튼이 실제 해당 이슈를 여는지 검증'),
    verified('승인된 실제 제안 반영과 결과 기록', repo + '/issues/4#issuecomment-7149108445', '사용자가 승인한 #1·#2·#4를 운영 검사 후 댓글을 남겨 종료했습니다. 정기 승인 확인 실행은 별도 행에서 추적합니다.'),
  ],
  'timeline-order': [
    verified('진행중 먼저, 그룹 안에서 최신순', '/ops-7f3a9c2d/', '문서 로드 후 모든 행의 순서와 날짜 비교'),
  ],
  'daily-choice': [
    verified('09:13 KST 매일 일일 자동화 등록', 'https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9', '사용자가 등록과 실행 시각을 확인했으며 첫 실행 결과는 별도 항목에서 추적'),
    verified('첫 09:13 실행과 결과 검증', repo + '/actions/runs/45517359629', '2026-11-25 첫 추천 조사에서 제안 #4~#6 등록, 빌드·배포 성공 및 운영 추천 탭 반영 확인.'),
  ],
  'issues-permissions': [
    verified('제안·승인·거절 라벨', repo + '/labels', 'GitHub API로 세 라벨 존재 확인'),
    verified('실제로 생성된 제안 이슈', repo + '/issues', '운영 추천 카드의 링크와 실제 이슈 세 건 대조'),
  ],
  'full-audit': [
    verified('보관 대화와 현재 세션 요청 목록 배포', '/ops-7f3a9c2d/', '이전 운영 배포의 요청 목록과 Markdown 61개 행 대조'),
    open('모든 원문 요구·이전 약속을 각각 운영 검사', '이전 감사는 일부 작업을 묶었거나 미검증 약속에 완료를 부여했습니다. 세부 항목을 분리하고 누락 검증을 계속합니다.', '진행중'),
  ],
  'audit-saved': [
    verified('관리 타임라인·Markdown 같은 순서와 내용', '/ops-7f3a9c2d/', '기존 운영 61개 행의 요청·상태·사유·URL 대조'),
    verified('상·하위 상태와 근거를 같은 원본에서 생성', '/ops-7f3a9c2d/', '운영 페이지의 개별 항목과 Markdown 원본의 상태·사유·근거 대조'),
  ],
  'schedule-experiment': [
    verified('기본 브랜치 별도 워크플로·7,37 * * * *', repo + '/actions/workflows/news.yml', '워크플로 active, main 파일의 cron, 성공한 수동 빌드/배포 확인'),
    verified('두 예정 시각 포함 최소 45분 관찰', repo + '/actions/workflows/news.yml', '00:31~01:16 KST 관찰 기록과 schedule 실행 0건 확인'),
    verified('이후 실제 예약 실행 확인', repo + '/actions/runs/45515165966', '2026-11-25 09:04 KST 시작한 Refresh news 예약 빌드 및 배포 성공'),
    open('GitHub 내부 예약 등록과 미실행 원인', 'Actions 설정 API가 403이고 내부 예약 등록 상태가 API에 공개되지 않습니다. 조직·저장소 관리자의 정책 확인 후에도 이상이 없으면 GitHub 측 예약 등록 확인이 필요합니다.'),
  ],
  'publish-audit': [
    verified('이전 감사 커밋 푸시·배포', repo + '/actions/runs/45435239660', 'push run 완료, build와 deploy 모두 성공'),
  ],
  'home-polish': [
    verified('한눈에 바로가기·검색 입력 수직 정렬', '/#shortcuts', '1440px의 중앙Y 비교 및 390px 세로 배치 검사'),
    verified('카테고리 링크 기본 밑줄 제거·호버만·전체 칩 유지', '/#shortcuts', '기본과 hover의 computed style, 칩 확인'),
    verified('기능을 바로가 분리되지 않음', '/', '390px·1440px에서 두 단어의 baseline 비교'),
  ],
  'automation-correction': [
    verified('관리 페이지의 등록됨 · 첫 실행 확인 대기 표기', '/ops-7f3a9c2d/recommendations/', 'f09b795 배포에서 추천 탭과 타임라인 한국어 문구 확인'),
    verified('09:13 KST 및 첫 실행 예정 운영 문서', repo + '/blob/main/docs/daily-proposals.md', 'f09b795 운영 문서와 예약 상태 동기화'),
    verified('첫 실행 결과의 운영 확인', repo + '/actions/runs/45517359629', '2026-11-25 일일 추천 첫 예약 실행의 제안 등록, Pages build·deploy와 운영 추천 탭 표시 확인'),
  ],
  'site-proposal-news-review': [
    verified('전체 화면과 주요 도구 재검수', '/sitemap/', '390·768·1024·1440px에서 104개 경로의 캡처 416장을 이전 검수 증거와 비교하고 차이 영역과 주요 화면을 육안 확인했습니다. 114회 양식 실행, 1,640개 검사, 동일 출처 요청 5,549건에서 문제 0건을 기록했습니다. 반복 상세는 표본입니다.'),
    verified('새 추천 후보 3건 검색 및 운영 등록', '/ops-7f3a9c2d/recommendations/', '기존 제안과 중복을 확인하고 스미싱 신고 안내, HTTP 상태 코드 찾기, NFC·NFD 비교 제안 #7~#9의 공식 출처와 범위를 기록했습니다. 390·768·1024·1440px에서 세 카드와 이슈 링크를 확인했습니다. 국내 검색량을 확인하지 못해 수치를 적지 않았습니다.'),
    verified('하루 여러 번 추천 조사와 승인 확인 예약 등록', 'https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9', '09:13·14:13·19:13 KST 등록을 확인했습니다. 09:13 첫 실행 검증과 14:13·19:13 실행 확인 대기는 별도로 기록합니다.'),
    verified('실제 뉴스 예약과 카카오 수집 복구 확인', repo + '/actions/runs/45515165966', '09:04 KST 예약 빌드·배포 성공. 해당 실행에서 카카오 요청이 시간 초과되어 캐시를 사용했고, 한 번 재시도하도록 고친 배포 #45520510235는 112건과 피드 실패 0건을 기록했습니다.'),
    verified('국내 공식 RSS와 사용 조건 확인 및 과기정통부 추가', '/news/korea/#source-msit', '원문 공공누리 제1유형 표기와 출처를 확인한 보도자료 제목·원문 8건이 네 너비에서 필터로 표시됩니다. 네이버·언론사·정책브리핑 검토 결과와 제외 사유는 README에 기록했습니다.'),
  ],
  'csv-json-converter': [
    tool('입력과 양방향 CSV·JSON 변환', 'csv-json-converter', '운영 브라우저에서 클립보드 붙여 넣기와 합성 UTF-8 파일, 쉼표·탭·세미콜론, 앞자리 0 보존, BOM·따옴표·셀 내부 줄바꿈을 확인했습니다.'),
    tool('결과 복사·다운로드·초기화', 'csv-json-converter', '운영 브라우저에서 클립보드와 JSON·TSV 내려받기 내용을 결과와 비교했고, 잘못된 입력과 초기화 후에는 이전 결과를 복사·다운로드할 수 없음을 확인했습니다.'),
    tool('브라우저 전용 및 외부 요청 없음', 'csv-json-converter', '페이지 로딩 후 네트워크를 끈 상태에서 붙여 넣기·파일 읽기·변환·복사·다운로드가 동작했고 상호작용 중 네트워크 요청은 0건, 전체 운영 감사 외부 요청은 0건입니다.'),
    verified('경계값·테스트·운영 감사와 Pages 배포', repo + '/actions/runs/45521833543', '단위 테스트 93건 통과. 중복 헤더·행 길이 불일치·잘못된 UTF-8·중첩 JSON·수식 보호를 검사했습니다. 운영 브라우저 감사는 네 너비 420개 레이아웃, 1,658개 검사, 문제 0건. 빌드와 배포 모두 성공했습니다.'),
    verified('승인 이슈에 결과 댓글을 남기고 완료 종료', repo + '/issues/4#issuecomment-7149108445', '운영 검증 후 검사 결과와 배포 링크를 댓글로 남기고 이슈를 완료로 닫았습니다.'),
    verified('09:04 KST 이후 news.yml 예약 실행 재조회', repo + '/actions/runs/45515165966', '2026-11-25 10:00 KST Actions API에서 event=schedule 및 09:04 KST 이후로 조회한 결과 1건입니다. #45515165966은 09:04:30 KST에 생성되어 성공했습니다. 수동 실행은 제외했고 30분 반복은 미확인입니다.'),
  ],
  'remaining-work-review': [
    verified('별도 승인 카드 알림을 추가하지 않고 기존 방식 유지', '/ops-7f3a9c2d/recommendations/', '추천 카드는 기존 관리 탭과 GitHub 이슈를 계속 사용합니다. 사이트와 계정 알림 설정은 변경하지 않았습니다.'),
    verified('세 시간대와 조사 도메인 허용 목록 기록', 'https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9', '09:13·14:13·19:13 KST 및 search.naver.com, ssl.pstatic.net, www.google.com, helpline.kdca.go.kr 등록을 운영 절차에 기록했습니다. 허용과 실제 조회 성공은 별개입니다.'),
    open('첫 14:13 KST 실행 확인', '예약은 등록됐으며 실행 로그, 중복 여부, 배포 결과 확인 대기입니다.', '진행중', ['https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9']),
    open('첫 19:13 KST 실행 확인', '예약은 등록됐으며 첫 실제 실행 확인 대기입니다.', '진행중', ['https://app.devin.ai/automations/24995db258e34007bc506bbdf23280c9']),
    verified('뉴스 예약 이력 재조회 및 보완 실행 검증', repo + '/actions/runs/45525260475', '10:26 KST 기준 실제 예약은 #45515165966 한 건입니다(09:04:30 KST 생성, success). 별도 workflow_dispatch는 기사 112건, 피드 실패 0건, 빌드·배포 성공입니다.'),
  ],
  'official-values-browser-matrix': [
    open('공개된 2026·2027년 공식 수치 전수 대조 및 불일치 수정', '노동·세금·주거 법령과 2026년 22일·2027년 24일 공휴일의 원문 근거를 추가했습니다. SH 청년창업인·신혼신생아Ⅱ 공고 본문과 첨부는 반복 리디렉션되고 서울주거포털과 일반 법령에서는 해당 공고의 전환이율·한도를 확인할 수 없었습니다.', '부분', [site + '/ops-7f3a9c2d/#official-value-evidence', 'https://housing.seoul.go.kr/site/main/home']),
    verified('운영 Chromium·Firefox·WebKit 4개 너비 기능·레이아웃', repo + '/actions/runs/45527730525', '1aa3344 배포의 운영 감사에서 각 엔진 390·768·1024·1440px, 420개 레이아웃·3,316개 검사, 문제 0건입니다. iPhone 15·Pixel 7 에뮬레이션은 각각 로컬 105개 레이아웃·826개 검사에서 문제 0건이었으며 실제 기기·OS 클립보드 검증은 아닙니다.'),
    verified('cf59d3a 운영 배포의 브라우저 재감사', repo + '/actions/runs/45528824434', '요청을 직렬 처리하고 HTTP 429 대기·재시도를 적용한 운영 감사에서 Chromium·Firefox·WebKit 각각 390·768·1024·1440px, 420개 레이아웃·3,316개 검사, 문제 0건입니다. 각 엔진에서 내부 링크 250개를 확인했습니다.'),
    open('국민취업지원제도 접수 기간', '고용24 원문은 연결 시간 초과였고 대체 출처인 구직자취업촉진법 제8조는 신청 근거만 규정합니다. 연중 접수 단정은 삭제하고 신청처에서 확인하도록 안내합니다.', '부분', [site + '/info/support-calendar/']),
  ],
  'daily-proposals-2026-11-25': [
    verified('미완료 승인 이슈 확인', repo + '/issues?q=is%3Aissue', '신규 제안 등록 전 저장소 이슈 API와 추천 데이터를 대조했습니다. #1·#2 완료, #3 거절로 모두 종료되어 구현 대상이 없습니다.'),
    verified('국내 검색 동향의 공개 표본과 정책 공고 조사', 'https://trends.google.com/trending?geo=KR', '2026-11-25 KST에 한국 Google Trends 최신 RSS 표본(07:40~08:10 KST)과 네이버 데이터랩 공개 화면, 대한민국 정책브리핑 공고를 확인했습니다. 표본을 국내 키워드별 검색량으로 해석하지 않았습니다.'),
    verified('네이버 데이터랩 후보 키워드 비교 수치 재조회', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_5811b2d66f4a46a789f67beafd635709', '첫 실행에서는 조회하지 못했으나 2026-11-25 공식 모바일 양식과 XLSX로 10-24~11-24 일간·전체 범위의 최고 상대 지수(CSV 변환 0, 난임휴직 100, 희귀질환 지원 1.8315)를 확인했습니다. 0은 절대 검색량이 0이라는 뜻이 아닙니다.'),
    ...[4, 5, 6].map((id) => verified(`신규 이슈 #${id}에 제안 등록`, repo + '/issues/' + id, 'GitHub API의 HTTP 201 응답, 실제 이슈 주소와 제안 라벨을 확인했습니다.')),
    verified('뉴스 실제 예약 실행·배포 확인', repo + '/actions/runs/45515165966', '2026-11-25 09:04 KST 시작, schedule 실행의 build와 deploy가 모두 성공했습니다.'),
    verified('GitHub Pages 배포 및 공개 대표 주소 확인', repo + '/actions/runs/45517359629', 'c321c2f의 build·deploy가 success. 운영 홈·연봉 계산기·뉴스·sitemap.xml HTTP 200 확인'),
    verified('추천 탭 운영 검증', '/ops-7f3a9c2d/recommendations/', '390·768·1024·1440px에서 카드 3건의 내용·출처와 실제 GitHub 이슈 연결, noindex,nofollow를 확인했습니다. 운영 공개 홈·XML 사이트맵·robots.txt에 관리 주소가 없음을 확인했습니다.'),
  ],
  'strict-audit': [
    verified('이전 요청과 약속을 분리하고 확인된 누락 기능 수정', '/ops-7f3a9c2d/', '관리 화면의 세부 상태 및 음양력·증명사진·SNS·사다리·추가 뉴스 출처 운영 검사'),
    verified('모든 세부 항목에 운영 근거가 없으면 완료 금지', repo + '/blob/main/test/pages.test.mjs', '부모 상태의 회귀 테스트와 운영 타임라인 내용 비교'),
    open('모든 미완료 항목 해소 및 확인', 'HEIC·지원금 일정·X 가중치 보완은 운영에서 확인했습니다. 계정 전용 증거·실제 예약 실행·미발표 공식 자료와 미완료 검증은 해당 행에 남습니다.', '진행중'),
  ],
  'close-audit-gaps': [
    tool('같은 출처 HEIC → JPG', 'image-resize', '9216f93 운영에서 합성 HEIC JPG 변환·WASM 요청 출처를 390·1440px에서 확인'),
    tool('공식 X 가중치 지원', 'character-count', '9216f93 운영에서 X 일반 게시글의 글자 수 결과를 390·1440px에서 확인'),
    verified('공식 기관 지원금·신청 일정', '/info/support-calendar/', '9216f93 운영에서 복지로·국세청 신청 날짜 및 고용24 상시 접수 확인'),
    verified('우아한형제들 접근 대안', '/news/korea/', '운영 국내 IT 출처 섹션에 공식 기술블로그 원문 연결 확인; 자동 피드는 발행처 접근 허용 필요'),
    open('나머지 검증과 외부 조건', '공식 뉴스 피드 접근, 추가 14:13·19:13 예약 첫 실행, 계정 권한, 미발표 공식 자료와 일부 원문 대조가 남았습니다. 각 사유는 개별 요청에서 확인할 수 있습니다.', '진행중', [site + '/ops-7f3a9c2d/']),
  ],
  'site-review-checklist': [
    verified('전체 개별 템플릿과 반복 상세 표본의 네 너비 화면 점검', '/sitemap/', '104개 경로의 390·768·1024·1440px 캡처 416장과 대표 푸터를 확인했습니다. 주거 금액 단위, 관리 표 상태, 홈·검색과 누끼 조작부 높이를 고쳤습니다.'),
    verified('정상·경계·오류 입력과 내부 링크·편의 기능 점검', repo + '/actions/runs/45446245464', 'b5b1139 운영 감사에서 232개 HTML의 내부 대상 247개, 입력 검사 114회와 1,640개 사례를 통과했으며 브라우저 오류와 외부 요청이 없었습니다. 빈 결과에서는 복사를 비활성화합니다.'),
    verified('앞으로의 배포 전 검수 규칙 문서화', repo + '/blob/b5b1139/README.md#배포-전-검수-체크리스트', 'README와 일일 추천 운영 절차에 네 화면 너비, 기본·경계·오류 입력, 운영 근거, 현재 작업 표시와 종료 절차를 기록했습니다.'),
  ],
  'qualitative-ux-review': [
    verified('390·1440px 템플릿과 도구의 전체 높이 감수', repo + '/actions/runs/45534867981', '135개 경로를 각 너비에서 첫 화면부터 푸터까지 검토했습니다. 반복 상세의 변형·최소·최대값과 기사가 표시된 운영 뉴스 4개 분류를 포함했습니다. 운영에서 연봉 최소·대표·최대 금액의 비교 표가 한 줄로 표시되는 것을 확인했습니다.'),
    verified('관리 표의 긴 근거 URL을 짧은 한 줄 이름으로 표시', '/ops-7f3a9c2d/#qualitative-ux-review', '운영 390·1440px에서 표와 검수 세부 항목에 표시된 근거 링크 183개가 각각 한 줄이고 원본 주소를 유지하는 것을 확인했습니다.'),
    verified('오류·복사·초기화·키보드 동작', repo + '/actions/runs/45533656953', '38f3c50 운영 390·1440px에서 Enter로 잘못된 자녀 수를 제출했을 때 이전 연봉 결과와 복사가 숨겨지고, 올바른 값으로 재계산되는 것을 확인했습니다. JSON 오류는 복사할 수 없으며 초기화하면 지워집니다.'),
    verified('이후 배포의 문구·사용성 검수 기준 기록', repo + '/blob/b68e3ed/README.md#배포-전-검수-체크리스트', '공개 README에 첫 화면부터 푸터까지의 템플릿·도구 감수, 반복 페이지의 변형과 값 범위, 문구·줄바꿈·키보드·오류 결과 복사 기준을 기록했습니다.'),
  ],
  'automatic-feature-selection': [
    verified('필요성·최근 검색 수요·공식 근거를 모두 확인하고 회당 최대 1건, 없으면 유지보수', '/ops-7f3a9c2d/recommendations/#latest-feature-review', 'README와 운영 절차의 공개 버전을 대조했습니다. 60a10a1 배포의 운영 추천 탭을 390·1440px에서 열어 세 기준, 회당 최대 1건, 유지보수 우선, 승인 버튼 제거 및 이번 결과인 추가 없음을 확인했습니다.'),
    verified('방문자 집계·추적 추가 안 함', '/', '변경에 집계·추적 코드를 도입하지 않았습니다. 60a10a1 운영 홈·관리 타임라인·추천 탭을 390·1440px에서 열었을 때 외부 요청은 0건이었습니다.'),
    { ...verified('이슈 #5~#9 사유 기록 및 종료', '/ops-7f3a9c2d/recommendations/', 'GitHub API에서 다섯 이슈가 사유 댓글과 함께 not_planned로 닫힌 것을 확인했습니다. 60a10a1 운영 추천 탭의 390·1440px에서 각 카드와 사유가 보이는 것을 확인했습니다. #7은 최근 수요와 공식 근거가 있지만 기존 거절을 유지했습니다.'),
      links: [site + '/ops-7f3a9c2d/recommendations/', ...[5, 6, 7, 8, 9].map((id) => repo + '/issues/' + id)] },
    verified('정기 Devin 실행에 새 절차 적용 확인', repo + '/actions/runs/45761588069', '2026-11-26 14:13 KST 정기 예약 실행이 새 기준(필요성·검색 수요·공식 근거, 회당 최대 1건)으로 수행돼 예금·적금 이자 계산기 1건을 선정·배포·기록한 것을 확인했습니다.'),
  ],
  'admin-active-work': [
    verified('운영 관리 페이지에 현재 작업·단계와 시작·갱신 시각 표시', '/ops-7f3a9c2d/', '0b3ec81 운영 390·1440px에서 실제 작업 제목, 배포 검증 단계 및 KST 시각 2개 확인'),
    verified('전체·진행중·부분·미확인·완료·제외로 타임라인 필터', '/ops-7f3a9c2d/', '0b3ec81 운영 390·1440px에서 필터 6개를 클릭해 요청과 세부 항목이 함께 표시·숨김 처리되는 것을 확인'),
  ],
  'proposal-decisions-review': [
    tool('사진 위치정보 확인·삭제: 업로드 없음', 'photo-location', 'a6d23d7 운영 390·1440px에서 페이지를 연 뒤 오프라인으로 합성 JPG의 EXIF GPS 좌표를 확인하고 EXIF 없는 사본을 저장; 처리 중 네트워크 요청 0건'),
    verified('전입신고·확정일자 체크리스트', '/housing/move-in-checklist/', 'a6d23d7 운영 390·1440px에서 14일·30일 기한과 확정일자 특례 및 정부24·등기소·국토부·법령 링크를 확인'),
    ...[1, 2, 3].map((id) => verified(`이슈 #${id} 결과 댓글과 종료`, repo + '/issues/' + id, id === 3 ? '거절 라벨에 따라 구현하지 않고 결과 댓글 후 종료' : '운영 확인 결과와 배포 링크를 댓글로 남겨 종료')),
    verified('한국어 표현과 390·1440px 템플릿 편집 감수', '/sitemap/', '템플릿 본문·양식 도움말·오류 문구와 96개 경로의 두 너비 스크린샷을 검토했습니다. 지원 일정·주거 표 줄바꿈과 JSON 오류 문구를 수정했습니다.'),
  ],
  'daily-proposals-2026-11-25-evening': [
    verified('19:13 KST 승인·거절 라벨 확인', repo + '/issues/8', '열린 제안의 라벨과 라벨 이벤트를 대조했습니다. 승인 #8 한 건과 거절 #5·#7·#9를 확인했습니다.'),
    ...[10, 11, 12].map((id) => verified(`신규 제안 #${id} 등록`, repo + '/issues/' + id, '공식 자료, 사용자 이점, 대상 주소와 제외 범위가 있는 열린 제안 이슈 및 제안 라벨을 확인했습니다.')),
    open('네이버 데이터랩 검색어 동향', '데스크톱 조회가 접근 오류를 반환했습니다. 공식 모바일 조회는 네트워크 접근 승인 대기이며, 수치는 기록하지 않았습니다.'),
    open('승인 #8 전체 브라우저 감사와 운영 검증', '당시 로컬 단위 테스트 98건과 Chromium 감사를 통과했으나 배포하지 않았습니다. 이후 새 선정 기준의 최근 검색 수요를 충족하지 않아 구현하지 않고 이슈를 종료했습니다.', '제외', [repo + '/issues/8']),
    verified('운영 추천 카드·검색 제외 확인', repo + '/actions/runs/45594658093', 'Pages build/deploy 성공 뒤 운영 추천 탭에서 HTTP 200, noindex,nofollow, #10~#12의 카드·공식 출처·이슈 링크, #5·#7·#9 거절과 #8 보류를 대조했습니다. 추천 데이터 배포용 단위 테스트 96건과 Chromium·Pixel 7 감사는 통과했습니다.'),
  ],
  'news-refresh-2026-11-25-evening': [
    verified('17:21 KST 실제 예약 실행', repo + '/actions/runs/45575503149', 'Actions에서 event=schedule과 refresh / build·refresh / deploy 성공을 확인했습니다.'),
    verified('19:25 KST 뉴스 보완 실행과 배포 생략', repo + '/actions/runs/45594849070', 'event=workflow_dispatch. 빌드 성공, 아티팩트 업로드와 배포 생략, 운영 뉴스 스냅샷과 보완 실행의 커밋 일치를 확인했습니다.'),
    verified('운영 뉴스 스냅샷과 국내 뉴스 HTTP 확인', '/news/', '운영 스냅샷의 14개 피드·112건과 국내 뉴스의 6개 출처를 확인했습니다.'),
    open('뉴스 수집 로그와 반복 주기', '원본 로그 도메인 접근 승인을 기다리고 있어 이번 빌드의 수집 건수와 피드 실패 건수는 미확인입니다. 같은 날 확인한 예약 성공 2건과 별도로 30분 주기의 지속 여부를 확인해야 합니다.'),
  ],
  'daily-feature-review-2026-11-26-afternoon': [
    verified('검색 수요·공식 법령 근거 검증 및 1건 선정', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ab2f0d867f66cca6b6173ad2e50a8502', '네이버 데이터랩 2026-10-26~11-25 비교에서 예금·적금 이자 계산기가 31일 전 기간 최고 상대 지수를 기록했고, 국가법령정보센터에서 소득세법 제129조·지방세법 제103조의13·조세특례제한법 제88조의2·제89조의3·국고금 관리법 제47조 원문을 확인했습니다.'),
    verified('예금·적금 이자 계산기 운영 배포 및 브라우저 검증', repo + '/actions/runs/45761588069', '22567a6 Pages 배포 성공 후 운영 /tools/deposit-interest/·/tools/everyday/·sitemap.xml·관리 페이지 HTTP 200과 noindex, connect-src none, 오프라인 계산·오류 시 복사 비활성·초기화·홈 바로가기 검색(적금)을 확인했습니다. 로컬 단위 테스트 98건과 Chromium(390/768/1024/1440px)·Pixel 7 감사를 통과했습니다(Firefox·WebKit은 환경 미설치로 미실행).'),
    verified('뉴스 예약 실행 확인 및 보완 갱신', repo + '/actions/runs/45761732433', '2026-11-26 03:48 KST(45678945682)·11:08 KST(45740409324) 예약 성공을 확인했고, 직전 30분 성공 예약이 없어 14:27 KST 수동 보완 실행(45761732433)으로 refresh / build·deploy 성공과 운영 news-data.json 14개 피드·112건을 확인했습니다.'),
  ],
  'daily-feature-review-2026-11-26-evening': [
    verified('검색 수요·공식 법령 근거 검증 및 1건 선정', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_044082948704453c0488a2768e1e59d8', '네이버 데이터랩 2026-10-26~11-25 비교에서 대출 이자 계산기가 31일 전 기간 최고 상대 지수(최소 45.6, 평균 75.3, 최대 100.0)를 기록했고, 국가법령정보센터(이자제한법 제2조·최고이자율 규정·금융소비자보호법 제19조)와 한국주택금융공사 원문을 확인했습니다.'),
    verified('대출 이자 계산기 운영 배포 및 브라우저 검증', repo + '/actions/runs/45801024297', '43429b4 Pages 배포 성공 후 운영 /tools/loan-interest/·/tools/everyday/·sitemap.xml·관리 페이지 HTTP 200과 noindex, connect-src none, 390·1440px 오프라인 계산·오류 시 복사 비활성·초기화·홈 바로가기 검색(대출이자)을 확인했습니다. 로컬 단위 테스트 99건과 Chromium(390/768/1024/1440px)·Pixel 7 감사를 통과했습니다(Firefox·WebKit은 환경 미설치로 미실행).'),
    verified('뉴스 예약 실행 확인 및 보완 갱신', repo + '/actions/runs/45801245895', '2026-11-26 03:48 KST(45678945682)·11:08 KST(45740409324) 예약 성공 이후 직전 30분 성공 예약이 없어 19:25 KST 수동 보완 실행(45801245895)으로 refresh / build 성공(내용 동일로 deploy 생략) 및 운영 news-data.json 14개 피드·112건을 확인했습니다.'),
  ],
  'christmas-wish-tree': [
    verified('희미한 소원 글자, 불빛·눈·별이 있는 원뿔형 나선 트리와 예시 40개', '/info/christmas-wish-tree/', 'fe888d9 운영 Chromium·Firefox·WebKit 390·1440px 캡처에서 트리와 예시 안내를 눈으로 확인하고, 회전·일시 정지·움직임 줄이기 동작을 검사했습니다. 새 소원의 상향 나선은 운영에서 화면 녹화했습니다.'),
    verified('입력·30자 제한·이모지·키보드·접근 가능한 소원 목록', '/info/christmas-wish-tree/', '운영 세 엔진과 두 너비에서 Enter 등록, 공백·길이 오류, 결합 이모지 30개 및 HTML처럼 보이는 문자열의 텍스트 처리와 접근 가능한 목록을 확인했습니다.'),
    verified('로컬 저장·개수·초기화·상호작용 중 네트워크 요청 0건', '/info/christmas-wish-tree/', '운영 세 엔진에서 오프라인 등록·소원 개수·새로고침 후 복구를 확인했습니다. 초기화는 개인 소원만 지우며 예시 40개와 다른 저장 키를 유지합니다. 상호작용 중 네트워크 요청은 0건입니다.'),
    verified('홈 바로가기·검색·사이트맵·SEO 및 390·1440px 운영 검증', repo + '/actions/runs/45825119686', 'Pages build·deploy 성공, 운영 홈 링크, 트리·크리스마스·소원 검색 첫 결과와 HTML·XML 사이트맵을 확인했습니다. 운영 세 엔진 390·1440px에서 페이지 제목·canonical·오류 0건을 확인했습니다.'),
    sharedWishTree,
  ],
  'shared-wish-tree': [sharedWishTree],
  'wish-tree-cache': [
    verified('내용 기반 자산 버전과 소원 트리의 운영 동작 확인', '/info/christmas-wish-tree/', 'Pages #45833273166 배포 후 CSS·시작 모듈·하위 모듈의 응답 바이트와 URL 해시가 일치했습니다. 버전 없는 자산을 차단해도 트리가 렌더링·회전했고, Chromium·Firefox·WebKit 390·1440px에서 상호작용 요청과 오류가 없었습니다.'),
  ],
  'adsense-ownership': [
    verified('ads.txt와 소유권 태그 운영 확인', '/ads.txt', '운영 루트에서 HTTP 200과 text/plain, 정확한 판매자 정보를 확인했습니다. 홈·관리·도구·독립 편집기에 소유권 태그가 있고 광고 코드가 없음을 확인했습니다.'),
    open('AdSense 승인 및 광고 게시', 'AdSense 계정에서 심사를 요청하고 결과를 확인하는 단계가 남았습니다. 승인과 별도 활성화 전에는 광고를 표시하지 않습니다.', '대기'),
  ],
  'play-tools': [
    verified('놀이 허브와 브라우저 도구 7종 운영 검증', '/play/', 'Pages #45835971327 운영 390·1440px에서 새해 자정 효과, PNG 2종, 가려서 보는 마니또, 룰렛, 설 기준 띠·만 나이, 균등 팀 배정과 기존 소원 트리·사다리 타기를 확인했습니다. 두 너비 모두 외부 요청·상호작용 요청·페이지 오류가 없었습니다.'),
  ],
  'prompt-fortune-cookie': [
    verified('질문 뽑기·다시 뽑기·복사와 움직임 줄이기', '/play/prompt-fortune-cookie/', '한국어 질문 102개와 주제별·전체 뽑기, 최근 질문 제외를 테스트합니다. 브라우저 감사에서 Enter·Space, 쿠키 깨기 효과와 움직임 줄이기, Chromium 클립보드를 검사합니다.'),
    verified('놀이 허브·홈 검색·사이트맵과 외부 전송 차단', '/play/', '놀이 목록·검색·canonical·사이트맵에 등록했습니다. 브라우저 감사는 오프라인 뽑기와 복사, 상호작용 요청 0건을 검사하며, AI 서비스는 사용자가 링크를 눌러야 열리고 질문이 링크에 포함되지 않습니다.'),
  ],
  'remove-unsolicited-site-pages': [
    verified('공통 탐색 요소와 삭제한 페이지의 내부 링크 제거', '/', '공통 푸터와 독립 편집기에서 제거했습니다. 전체 HTML 감사에서 해당 페이지의 존재와 링크 또는 안내 문구가 남지 않았는지 검사합니다.'),
    verified('자동 운영에서도 요청 없는 공통 안내를 재추가하지 않음', repo + '/blob/main/docs/daily-proposals.md', 'README와 자동 운영 문서에 같은 기준을 명시했습니다. 기존 소유권 확인 태그와 공개 판매자 파일은 유지합니다.'),
  ],
  'play-ux-review': [
    verified('개별 칸·Enter 이동·입력 보존과 결과 표시', '/play/', '브라우저 감사에서 네 놀이의 빈칸·중복·수 변경·초기화를 검사합니다. 사다리 경로 선택, 룰렛의 당첨 강조, 팀 배정, 마니또의 개인 확인과 결과 복사를 검증합니다.'),
    verified('소원 트리·사다리의 기존 주소와 놀이 분류', '/info/christmas-wish-tree/', '생활 정보·생활 계산의 중복 노출을 없앴습니다. 기존 주소와 canonical을 유지하고 검색·사이트맵에서는 놀이로 분류합니다.'),
    verified('포춘쿠키 질문과 신규 놀이 후보 검토', '/play/prompt-fortune-cookie/', '전체 질문을 점검하고 평범하거나 모호한 질문을 구체적인 놀이·퀴즈로 바꿨습니다. 주사위·빙고·퀴즈 타이머는 최근 탐색 수요를 확인하지 못해 추가하지 않았습니다.'),
  ],
  'daily-feature-review-2026-11-27-afternoon': [
    verified('검색 수요·공식 법령 근거 검증 및 1건 선정', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_f929c93bf625b3e190287f5f6a50aee0', '네이버 데이터랩 2026-10-27~11-26 5개 후보 비교에서 자동차세 계산기가 31일 전 기간 양의 상대 지수(최소 12.8, 평균 15.8, 최대 18.6)를 기록했고, 국가법령정보센터에서 2026년 현행 지방세법 제127·128·150·151조, 시행령 제122·125조(연납 공제율 5%), 지방세기본법 제59조 원문을 직접 확인했습니다.'),
    verified('자동차세 계산기 배포·브라우저 감사·운영 동작 확인', repo + '/actions/runs/45946438033', 'npm test 117건 통과, 브라우저 감사 Chromium(484 레이아웃·0건)·Pixel(121 레이아웃·0건) 통과 후 Pages #45946438033 배포 성공을 확인했습니다. 운영 /tools/car-tax/ HTTP 200, CSP connect-src none, 390px 가로 넘침 없음, 외부 요청 0건, 홈 바로가기·생활 계산 허브·XML 사이트맵·추천 탭 반영을 확인했습니다. Firefox·WebKit은 네트워크 제한 환경 미설치로 미실행입니다.'),
    verified('뉴스 예약 실행 확인 및 수동 보완 갱신', repo + '/actions/runs/45946650076', '최근 예약 실행 #45932922831(2026-11-27 12:13 KST, 성공) 이후 직전 30분 내 예약이 없어 news.yml 수동 보완 실행 #45946650076을 실행해 빌드 성공·내용 변동 없음으로 배포 생략을 확인했습니다(수동 실행은 예약 성공으로 세지 않음). 운영 /news/ 4개 섹션 112건 HTTP 200을 확인했습니다.'),
  ],
  'daily-feature-review-2026-11-29-morning': [
    verified('검색 수요 확인 및 도구 1건 선정', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f', '사용자가 직접 조회한 2026-10-28~11-28 일간 비교에서 타이머·스톱워치 묶음은 32일 모두 양의 상대 지수(최소 48.9, 평균 76.6, 최대 100.0)를 보였습니다. 상대 지수는 절대 검색량이 아니며 기기 상품 검색이 섞일 수 있습니다.'),
    open('타이머·스톱워치 전체 브라우저 감사 및 기능 배포', 'npm test는 통과했고 Chromium 감사 이슈는 0건이었으나 Firefox·WebKit 브라우저 다운로드 호스트 미허용으로 전체 감사를 완료하지 못했습니다. 기능은 배포하지 않았으며 다음 실행에서 전체 감사 통과 후 배포합니다.', '미완료', [repo + '/tree/devin/timer-stopwatch']),
    verified('최근 뉴스 예약 실행 확인', repo + '/actions/runs/46188575091', '09:42 KST에 조회한 최근 성공 예약은 05:51 KST에 시작했습니다. 직전 30분에는 성공한 예약이 없었으며 뉴스·Pages 실행도 진행 중이지 않았습니다.'),
    verified('뉴스 수동 보완 빌드·배포 확인', repo + '/actions/runs/46207692355', '09:42 KST 수동 실행의 빌드·Pages 배포가 성공했습니다. 운영 /news/ HTTP 200과 스냅샷 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('뉴스 빌드 로그의 기사 건수·피드 실패 수 확인', 'Actions 원본 로그 다운로드 호스트를 찾지 못해 로그상의 기사 건수와 피드 실패 수를 확인하지 못했습니다.', '미확인', [repo + '/actions/runs/46207692355/job/141174075054']),
  ],
  'daily-feature-review-2026-11-29-afternoon': [
    verified('11월 29일 오후 후보 재검토 및 추가 없음 결정', 'https://trends.google.com/trends/explore?date=2026-10-29%202026-11-28&geo=KR&q=QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94,%EB%8B%A8%EC%9C%84%20%EB%B3%80%ED%99%98', '12월 1일에 QR 코드 읽기의 최근 국내 검색 수요를 다시 조회했으나 Google Trends가 HTTP 429를 반환했습니다. 단위 변환은 기존 도구와 겹치고, 교대 근무표는 너무 좁아 제외했습니다. 2027년 구직급여 상한 입법예고는 확정 수치로 적용하지 않았습니다.'),
    verified('추천 탭의 기존 근거 링크 표시 및 관리 검색 제외', '/ops-7f3a9c2d/recommendations/#latest-feature-review', '최신 운영 추천 탭의 최근 점검에서 근거 링크와 noindex,nofollow를 직접 확인했습니다. 이미 운영 중인 표시 기능은 중복 수정하지 않았습니다.'),
    verified('당시 최근 30분 뉴스 예약 확인', repo + '/actions/runs/46213618247', '11월 29일 14:15 KST 조회 당시 최신 성공 예약은 10:58 KST 시작으로 직전 30분 밖이었습니다.'),
    verified('수동 뉴스 빌드 원본 로그 및 Pages 배포 결과 확인', repo + '/actions/runs/46228329882/job/141238286208', '11월 29일 14:15 KST 보완 실행의 빌드·Pages 배포가 성공했습니다. 원본 로그를 12월 1일에 다시 열어 뉴스 112건·피드 실패 0건·내용 변경을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
  ],
  'daily-feature-review-2026-11-29-evening': [
    open('기존 후보의 범용성·검색 수요·공식 근거 재검토', '기존 32일 비교 기록에서 평균 상대 지수 76.6으로 다섯 후보 중 가장 높았습니다. 절대 검색량은 아니며 기기 검색이 섞일 수 있습니다. 이번에는 공유 링크가 결과 없음으로 연결되어 기존 수치를 사용했습니다. 범용 용도와 W3C 표준을 근거로 이 후보만 이어서 검수했습니다.', '부분', ['https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_0547eba5f816a3a3e9a6ef0374d1261f', 'https://www.w3.org/TR/hr-time-3/', 'https://www.w3.org/TR/webaudio/']),
    open('타이머·스톱워치 구현, 입력·복사·모바일·외부 전송 검사 및 전체 브라우저 감사', '구현의 npm test 121건이 통과했고 Chromium 4개 너비와 Pixel 7 감사에서 문제 0건을 확인했습니다. 390·1440px에서 한글 레이아웃과 랩 표를 확인했습니다. cdn.playwright.dev 및 playwright.download.prss.microsoft.com 네트워크 승인이 도착하지 않아 Firefox·WebKit·iPhone 감사는 미실행입니다.', '부분', ['https://github.com/everyhub/everyhub.github.io/tree/devin/1795947556-timer-stopwatch-review']),
    open('타이머·스톱워치 기능 배포 및 운영 동작 확인', '기능은 배포하지 않았습니다. 전체 감사 통과 뒤 Pages와 운영 동작을 확인해야 합니다.', '미확인', [repo + '/actions/workflows/pages.yml']),
    verified('착수 시점의 최근 뉴스 예약 상태 확인', repo + '/actions/runs/46251133030', '19:12 KST에 시작한 예약의 빌드·배포 성공을 확인했습니다. 점검 시작 직전 30분 내 성공한 예약이어서 수동 갱신하지 않았습니다. 운영 스냅샷은 14개 피드·112건입니다.'),
    open('최근 뉴스 예약의 빌드 원본 로그 확인', 'Actions 원본 로그 다운로드 호스트의 DNS 조회 실패로 로그상의 기사 건수와 피드 실패 수는 미확인입니다.', '미확인', [repo + '/actions/runs/46251133030/job/141309388503']),
  ],
  'daily-feature-review-2026-11-28-morning': [
    verified('신규 기능 추가 여부 및 제외 근거 기록', 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=156787525', '11월 28일 점검에서 최근 검색 수요와 DSR 세부 원문을 확인하지 못해 추가 없음으로 결정하고, 전세사기 피해자 최소보장 안내는 적용 대상이 너무 좁아 제외했습니다. 이후 타이머 출시는 별도 점검 기록입니다.'),
    verified('자동차세 복사 차단·초기화와 5개 브라우저 감사', repo + '/actions/runs/46631612431', 'Chromium·Firefox·WebKit·iPhone 15·Pixel 7 감사가 문제 0건으로 통과했습니다. 운영 자동차세 390px에서 정상·오류 입력, 이전 결과 복사 차단, 초기화와 조작 중 요청 0건을 확인했습니다.'),
    verified('뉴스 예약 원본 로그와 운영 게시 확인', repo + '/actions/runs/46073373786', '11월 28일 06:55 KST 예약과 12월 1일 08:39 KST 예약(#46538530869)은 빌드·배포에 성공했습니다. 두 빌드 원본 로그에서 뉴스 112건·피드 실패 0건을 확인했고, 운영 스냅샷에는 14개 피드·112건이 있습니다.'),
  ],
  'daily-feature-review-2026-11-28-evening': [
    verified('신규 기능 추가 없음과 제외 근거', 'https://trends.google.com/trending/rss?geo=KR', '급상승 검색의 이자는 기존 도구와 중복입니다. 타이머·스톱워치는 당시 새 검색 추이가 미확인이었고 공무직·기간제 임금 실태조사는 특정 직군 대상이라 너무 좁습니다.'),
    verified('자동차세 오류 입력·복사 차단·초기화', repo + '/actions/runs/46631612431', '기존 Pages의 필수 5개 프로필 감사와 배포가 성공했습니다. 설치 후 로컬 감사도 5개 프로필에서 문제 0건이며, 운영 390·1440px에서 오류 입력 시 이전 결과 삭제·복사 차단, 초기화와 조작 중 요청 0건을 확인했습니다.'),
    verified('당일 뉴스 예약 원본 로그 확인', repo + '/actions/runs/46104737729', '12:50 KST 뉴스 예약 빌드와 배포가 성공했습니다. 원본 로그는 기사 112건·피드 실패 0건입니다. 19:13 점검 직전 30분에는 성공한 예약이 없었고 당시 수동 보완은 전체 감사 미완료로 실행하지 않았습니다.'),
  ],
  'daily-feature-review-2026-11-30-morning': [
    verified('신규 기능 추가 여부와 제외 사유 기록', 'https://www.korea.kr/news/policyNewsView.do?newsId=148974701', '11월 생활정책 원문에서 난임치료휴가 급여 지원 대상이 제한됨을 확인해 너무 좁음으로 제외했습니다. 웹 타이머와 PDF 쪽 번호는 최근 한국 검색 수요 집계를 확인하지 못해 보류했습니다.'),
    verified('PDF 페이지 추출 안내의 검수·배포', repo + '/actions/runs/46331084368', 'npm test 119건, 로컬 Chromium·Pixel 문제 0건, Pages의 5개 프로필 브라우저 감사와 deploy 성공을 확인했습니다.'),
    verified('PDF 페이지 추출 안내의 운영 동작', '/tools/pdf-split/', '운영 390·1440px에서 쉼표·하이픈 안내의 줄바꿈, 입력란과 안내 연결, 1·3·4·5쪽이 담긴 다운로드, 마지막 쪽과 범위 초과 오류, 초기화를 확인했습니다. 콘솔 오류와 외부 요청은 0건이었습니다.'),
    verified('최근 뉴스 예약의 빌드·배포 확인', repo + '/actions/runs/46297544039', '03:51 KST 시작한 schedule 실행의 refresh / build와 refresh / deploy 성공을 확인했습니다. 운영 스냅샷은 14개 피드·112건입니다.'),
    verified('뉴스 수동 보완 갱신과 운영 반영', repo + '/actions/runs/46331885798', 'Pages 배포 후 최근 30분의 성공 예약이 0건이고 실행 중인 뉴스·Pages 작업이 없었습니다. 09:56 KST 수동 실행의 빌드·배포 성공, 운영 /news/ HTTP 200, 배포 전후에 기사 스냅샷이 달라졌고 배포 후 14개 피드·112건임을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('뉴스 원본 빌드 로그의 기사 건수·피드 실패 수', 'results-receiver.actions.githubusercontent.com에 연결할 수 없어 예약·보완 실행 원본 로그의 수치는 확인하지 못했습니다. 운영 스냅샷 건수는 빌드 로그 또는 실패 수를 대신하지 않습니다.', '미확인', [repo + '/actions/runs/46297544039/job/141454819696', repo + '/actions/runs/46331885798/job/141563380868']),
  ],
  'daily-feature-review-2026-11-30-afternoon': [
    verified('신규 기능 판단과 제외 사유 기록', 'https://trends.google.com/trending/rss?geo=KR', '한국 급상승 검색과 공식 정책을 확인했습니다. 최근 국내 웹 도구 검색어 비교의 원본 집계를 얻지 못해 추가하지 않았습니다. 특정 질환의 의료비 계산은 너무 좁음으로 제외했습니다.'),
    verified('PDF 페이지 추출의 검수 및 배포', repo + '/actions/runs/46359123392', 'npm test 119건과 로컬 Chromium·Pixel 감사(문제 0건), Pages의 필수 5개 프로필 감사와 deploy가 통과했습니다. 로컬 Firefox·WebKit·iPhone은 브라우저 미설치로 CI에서 검사했습니다.'),
    verified('PDF 페이지 추출의 수정 예시 운영 확인', '/tools/pdf-split/', 'Chromium 390·768·1024·1440px에서 역순·형식·범위 초과 오류, Enter 제출, 정상·경계 추출, 다운로드 및 초기화를 확인했습니다. 390·1440px 화면에서 문구와 줄바꿈을 확인했고, 가로 넘침·콘솔 오류·외부 요청은 0건이었습니다.'),
    verified('Pages 배포 이후 뉴스 예약 실행 확인', repo + '/actions/runs/46333853534', '최근 성공한 10:16 KST 예약의 빌드·배포를 확인했습니다. PDF 변경 배포 뒤 최근 30분의 성공 예약이 없었고 실행 중인 뉴스·Pages 작업이 없었습니다.'),
    verified('뉴스 수동 보완 갱신과 운영 반영', repo + '/actions/runs/46360222086', '14:32 KST 수동 실행의 빌드·Pages 배포 성공, 운영 뉴스 HTTP 200, 스냅샷 14개 피드·112건과 게시물 변경을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('뉴스 원본 빌드 로그의 기사 건수·피드 실패 수', 'Actions 로그 API가 반환한 원본 저장소 호스트의 DNS 조회가 실패했습니다. 운영 스냅샷 건수는 빌드 로그 또는 실패 수를 대신하지 않습니다.', '미확인', [repo + '/actions/runs/46333853534/job/141569556267', repo + '/actions/runs/46360222086/job/141653470531']),
  ],
  'daily-feature-review-2026-11-30-evening': [
    verified('신규 기능 추가 여부와 제외 사유 기록', 'https://trends.google.com/trending/rss?geo=KR', '국내 11월 1~29일 웹 도구 검색어 비교 집계를 확인하지 못해 추가 없음으로 기록했습니다. 난임치료휴가 급여 계산은 대상이 너무 좁아 기존 제외 결정을 유지했습니다.'),
    verified('최신 고시의 상한과 적용 기간 확인', 'https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20261100886', '고시 첨부 원문에서 2026년 11월 27일 시행, 12월 31일까지 유효와 단태아·미숙아·다태아 지원 상한 660만 원·7,333,330원·880만 원을 확인했습니다.'),
    verified('출산전후휴가급여 안내와 유효하지 않은 입력의 복사 차단', repo + '/actions/runs/46408113125', '첫 Pages 실행은 필수 감사 실패로 생략됐으나, 이후 커밋 87166c8의 Pages 실행에서 5개 브라우저 프로필 감사와 배포가 성공했습니다. 2026-12-01 운영 계산기에서 고시 제2026-78호 안내를 확인했습니다.'),
    open('뉴스 예약 상태와 보완 갱신 확인', '19:31 KST 예약의 빌드는 성공했고 필수 브라우저 감사 실패로 배포가 생략됐습니다. 원본 로그의 기사 건수·피드 실패 수는 미확인입니다.', '미확인', [repo + '/actions/runs/46400828903']),
  ],
  'daily-feature-review-2026-12-01-morning': [
    verified('후보의 범용성·최근 검색 수요·공식 근거 확인', 'https://trends.google.com/trends/explore?date=2026-10-31%202026-11-30&geo=KR&q=%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0,%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%ED%83%80%EC%9D%B4%EB%A8%B8,%EC%8A%A4%ED%86%B1%EC%9B%8C%EC%B9%98,%EB%BD%80%EB%AA%A8%EB%8F%84%EB%A1%9C%20%ED%83%80%EC%9D%B4%EB%A8%B8', 'Google Trends 한국 2026-10-31~11-30 일간 비교에서 타이머 평균 84, 스톱워치 14, 기준 글자 수 세기 18을 확인했습니다. 온라인 타이머(0.3)·뽀모도로 타이머(0.5)는 낮고 상대 지수이며 절대 검색량이 아닙니다. 공식 근거는 W3C High Resolution Time·Web Audio API입니다.'),
    open('모두의카드 청소년 환급 계산 후보 검토', '보도자료의 환급 기준은 적용 예정 값이며 지역·연령별 정액 기준과 최근 수요를 확인하지 못해 보류했습니다.', '보류', ['https://www.korea.kr/news/policyNewsView.do?newsId=148976499']),
    verified('타이머·스톱워치 구현과 입력·복사·모바일·외부 전송 검사', repo + '/actions/runs/46548002745', '최신 main에서 npm test 124건과 CI=true npm run audit 5개 프로필(Chromium·Firefox·WebKit 4개 너비, iPhone 15, Pixel 7)에서 문제 0건을 확인했고, Pages 실행의 같은 5개 프로필 감사도 성공했습니다. 390·1440px 화면을 직접 확인했습니다.'),
    verified('타이머·스톱워치 Pages 배포와 운영 동작 확인', site + '/tools/timer-stopwatch/', 'Pages 실행 #46548002745의 빌드·5개 프로필 감사·배포가 성공했습니다. 운영 홈·도구 허브·날짜·시간·새 도구·sitemap.xml이 200이고, 390px 운영 화면에서 1분 타이머 시작·일시정지·초기화, 스톱워치 랩 2건 기록을 외부 요청 0건·가로 넘침 없이 확인했습니다.'),
    open('최종 Pages 이후 뉴스 예약 확인', '최근 성공 예약은 08:39 KST 시작(#46538530869)으로 직전 30분 밖이었고 진행 중 실행이 없어 09:58 KST에 보완 실행(#46549559574)했습니다. 빌드는 성공했고 뉴스 변경이 없어 배포는 생략됐습니다. 작업 로그 저장소 호스트가 허용 목록에 없어 뉴스 건수·피드 실패 수는 확인하지 못했습니다.', '미확인', [repo + '/actions/runs/46538530869', repo + '/actions/runs/46549559574']),
  ],
  'daily-feature-review-2026-12-01-afternoon': [
    verified('검색 수요·공식 근거 검증 및 1건 선정', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_ea0b6315eebcd79dda52ac697acbfc25', '네이버 데이터랩 2026-10-30~11-30 일간 비교(32일)에서 전기요금 계산기 묶음이 평균 41.5(최소 25.1·최대 66.0, 32/32일 양수)로 5개 주제 중 1위였습니다. 한국전력공사 2026년 4분기 요금표·연료비조정단가(+5.0원/kWh)와 부가가치세법 제30조(10%)·전기사업법 시행령 제36조(2.7%)·국고금 관리법 제47조 원문을 확인했습니다.'),
    verified('전기요금 계산기 구현·5개 프로필 감사·Pages 배포 및 운영 동작 확인', repo + '/actions/runs/46585388861', 'npm test 125건과 CI=true npm run audit 5개 프로필(Chromium·Firefox·WebKit·iPhone 15·Pixel 7) 문제 0건 통과 후 Pages 실행 #46585388861의 빌드·5개 프로필 감사·배포가 성공했습니다. 운영 /tools/electricity-bill/ HTTP 200, 250kWh 저압 44,880원·고압 비교 38,830원 계산, 390px 가로 넘침 0, 외부 요청 0건, 홈·sitemap.xml 반영을 확인했습니다.'),
    open('최종 Pages 이후 뉴스 예약 확인', '최근 성공한 뉴스 예약은 2026-12-01 08:39 KST 시작(#46538530869)으로 직전 30분 밖이어서 14:58 KST에 수동 보완 실행(#46586940562)했습니다. 빌드·Pages 배포가 성공했고 운영 /news/ HTTP 200과 /news-data.json 14개 피드·112건을 확인했습니다. 수동 보완은 예약 성공으로 세지 않으며 30분 예약 주기의 지속 여부와 원본 빌드 로그의 피드 실패 수는 미확인입니다.', '미확인', [repo + '/actions/runs/46538530869', repo + '/actions/runs/46586940562', site + '/news/']),
  ],
  'daily-feature-review-2026-12-01-evening': [
    verified('최근 검색 수요·공식 정책 검토 및 추가 여부 기록', 'https://trends.google.com/trends/explore?date=2026-11-01%202026-11-30&geo=KR&q=%EA%B8%B0%EC%B4%88%EB%8C%80%EC%82%AC%EB%9F%89%20%EA%B3%84%EC%82%B0%EA%B8%B0,%ED%95%99%EC%A0%90%20%EA%B3%84%EC%82%B0%EA%B8%B0,%EC%A0%84%EA%B8%B0%EC%9A%94%EA%B8%88%20%EA%B3%84%EC%82%B0%EA%B8%B0,PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0', '한국 11월 비교 집계를 확보하지 못해 추가 없음으로 기록했습니다. 법제처의 12월 산업별 시행법령은 너무 좁음으로 기존 제외를 유지했습니다.'),
    verified('전기요금 누진 경계 안내와 입력 검증·모바일·외부 요청 검사, Pages 및 운영 확인', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46628165091', '커밋 696aae8의 단위 테스트 125건과 필수 5개 브라우저 프로필 감사에서 문제 0건을 확인했고, Actions의 동일 감사와 Pages 배포도 성공했습니다. 운영 390·1440px에서 250·400·401kWh 안내, 0kWh에서 이전 결과 복사 차단, 초기화, 가로 넘침·외부 요청·콘솔 오류 0건을 확인했습니다.'),
    verified('한전 기본공급약관 별표 1 대조', 'https://www.kepco.co.kr/c2r/FileDownload.do?fileNo=8N%2BKizBlI6ypFuwKp%2FtNgg%3D%3D&fileSeq=DIMtNyzfJ3kKEXQCksqfEQ%3D%3D', '저압·고압 기본요금·전력량요금, 기타계절 200·400kWh와 하계 300·450kWh 경계는 일치합니다. 저압 슈퍼유저 736.2원/kWh는 일치하고, 고압은 사이버지점 593.3원/kWh 대신 약관의 601.3원/kWh로 정정했습니다. 적용 시기는 7~8월과 12~2월입니다.'),
    verified('고압 슈퍼유저 단가 정정 배포·운영 확인', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46676367277', 'Pages 빌드·필수 5개 브라우저 감사·배포 성공을 확인했습니다. 운영 390·1440px에서 동계 고압 1,100kWh의 예상 청구액 318,670원과 1,000kWh 초과분 100kWh 적용을 확인했습니다. 외부 요청·가로 넘침·콘솔 오류는 0건입니다.'),
    open('한전ON 요금표 직접 조회', '시간 초과로 해당 화면은 확인하지 못했습니다. 한전 기본공급약관 원문으로 대조했습니다.', '미확인', ['https://online.kepco.co.kr/PRM004D00']),
    verified('Pages 배포 이후 뉴스 예약·보완 원본 로그 확인', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46629771518', '예약(#46538530869)과 수동 보완(#46629771518) 원본 로그에서 각각 기사 112건·피드 실패 0건·변경 있음 및 배포 성공을 확인했습니다. 08:39 KST 예약은 직전 30분 밖이며, 19:45 KST 수동 보완은 예약 성공에 포함하지 않습니다. 운영 뉴스는 HTTP 200·14개 피드·112건입니다.'),
  ],
  'daily-feature-review-2026-12-01-retry': [
    verified('스트레스 DSR 검색 수요 재확인 및 선정 변경', 'https://m.datalab.naver.com/trendResult.naver?hashKey=N_dcfb8d1cf3b568a0544262c646a8a53e', '12월 1일 23:40 KST 추가 없음 이후 모바일 데이터랩 국내 11월 일간 비교에서 DSR 계산기 상대 지수 평균 17.72(30일 모두 양수)를 확인해 12월 2일 00:12 KST에 선정·구현으로 바꿨습니다.'),
    verified('스트레스 DSR 공식 운영 범위', 'https://m.kfb.or.kr/news/info_news_view.php?idx=1989', '금융위원회 예고 원문과 은행연합회 2026년 하반기 운영표를 대조해 은행권 변동형 주담대의 지역별 가산 금리 3.00%p·0.75%p를 확인했습니다.'),
    verified('스트레스 DSR 필수 브라우저 감사·Pages 배포·운영 확인', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46682165351', '구현 커밋 de0e06a의 첫 실행은 대기 중 취소됐으나 이를 포함한 후속 커밋 aa5e45e에서 필수 5개 브라우저 감사와 Pages 배포가 성공했습니다. 00:50 KST에 운영 도구·홈·사이트맵·관리 두 탭의 HTTP 200과 선정 기록 반영을 확인했습니다.'),
    verified('스트레스 DSR 배포 후 뉴스 예약과 수동 보완', repo + '/actions/runs/46684786360', '00:50 KST 기준 직전 30분에 예약 성공이 없어 00:51 KST 수동 보완(#46684127166)을 실행했습니다. 이후 12월 2일 00:54:46 KST 예약 실행(#46684786360)의 빌드·배포가 성공했습니다. 두 실행의 원본 로그는 각각 기사 112건·피드 실패 0건입니다. 운영 뉴스는 HTTP 200·14개 피드·112건이며, 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('수요 및 금융위원회 원문 재검증', '네이버 데이터랩 접근 오류와 Google Trends HTTP 429로 수요 미확인, 금융위원회 원문 두 건과 공공주택 공급 계획은 조회했습니다. 신규 기능 추가 없음으로 기록합니다.', '부분', ['https://datalab.naver.com/keyword/trendSearch.naver', 'https://www.fsc.go.kr/no010101/84617', 'https://www.fsc.go.kr/no010101/85432']),
    verified('23:40 KST 재검증 당시 Playwright 5개 프로필', repo + '/actions/workflows/pages.yml', '호스트 WebKit 의존성 설치가 APT 잠금과 시간 초과로 막혀 공식 Playwright Ubuntu 이미지에서 전체 감사를 실행했습니다. Chromium·Firefox·WebKit·iPhone 15·Pixel 7은 각각 문제 0건이었습니다.'),
    verified('11월 28일 미확인 뉴스 피드 실패 수', repo + '/actions/runs/46104737729', '예약 빌드 원본 로그에서 기사 112건·피드 실패 0건을 확인했습니다.'),
    open('최근 뉴스 예약과 보완 실행', '12월 1일 08:39 KST 예약 및 19:45·23:37 KST 수동 실행의 원본 로그에서 각각 기사 112건·피드 실패 0건을 확인했습니다. 23:54 KST 기준 직전 30분에 예약 성공은 없었으며, 수동 실행은 예약 성공으로 세지 않습니다.', '부분', [repo + '/actions/runs/46538530869', repo + '/actions/runs/46629771518', repo + '/actions/runs/46669588686', site + '/news/']),
  ],
  'daily-feature-review-2026-12-02-morning': [
    verified('기초대사량·칼로리 검색 수요와 공식 산식 대조', 'https://www.mohw.go.kr/board.es?act=view&bid=0019&list_no=1488446&mid=a10411010100&nPage=1&tag=', '네이버 데이터랩 2026-10-30~11-30 비교에서 32일 모두 양의 상대 지수(평균 32.4)를 확인했고, 2025 한국인 영양소 섭취기준 원문 PDF의 성인 BEE·EER 공식과 성별 신체활동계수를 코드와 대조했습니다. 공식 표의 19~29세 기준 체위(남 174.8cm·69.1kg, 여 161.5cm·55.9kg, 저활동적) 계산값 2,701·2,087kcal를 테스트로 고정했습니다.'),
    open('이번 실행의 최신 검색 추이 재조회', 'Google Trends HTTP 429, 모바일 데이터랩 직접 조회 접근 불가로 이번 실행에서는 다시 집계하지 못했습니다. 12월 1일 14:13 KST 기록의 32일 비교를 근거로 사용했습니다.', '접근 불가', ['https://trends.google.com/trends/explore?geo=KR', 'https://m.datalab.naver.com/']),
    verified('기초대사량 계산기 로컬 검사', '/tools/energy-requirement/', 'npm test 130건 통과, CI=true npm run audit 필수 5개 프로필(Chromium·Firefox·WebKit·iPhone 15·Pixel 7) 문제 0건입니다. 기본값·여성 기준 체위·19세 미만 거부·초기화·복사·외부 요청 0건을 검사했습니다.'),
    verified('기초대사량 계산기 필수 브라우저 감사·Pages 배포·운영 확인', repo + '/actions/runs/46780165380', '커밋 a7608ce의 Browser audit (5 required profiles)와 deploy가 성공했습니다. 09:46 KST에 운영 도구·홈·생활 계산·XML 사이트맵·관리 두 탭의 HTTP 200을 확인했고, 운영 모바일 화면에서 여성 24세 기준 2,087kcal, 가로 넘침·콘솔 오류·외부 요청 0건을 확인했습니다.'),
    verified('배포 이후 뉴스 예약 확인과 수동 보완', repo + '/actions/runs/46781807872', '최근 성공 예약은 00:54 KST(#46684786360)로 직전 30분 밖이었고 실행 중인 작업이 없어 09:47 KST에 수동 보완을 실행했습니다. 빌드·배포 성공, 운영 뉴스 데이터는 커밋 a7608ce 기준 14개 피드·112건입니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('수동 보완 원본 로그', 'Actions 로그 저장소(productionresultssa10.blob.core.windows.net) 접근 불가로 원본 로그의 피드 실패 수는 확인하지 못했습니다. 운영 news-data.json으로 피드·기사 수를 대조했습니다.', '접근 불가', [repo + '/actions/runs/46781807872']),
  ],
  'daily-feature-review-2026-12-02-afternoon': [
    open('최근 국내 검색 수요와 후보 선정', 'Google Trends HTTP 429, 네이버 데이터랩 접근 오류로 원본 집계는 미확인입니다. 신규 기능을 추가하지 않습니다. 법제처의 12월 법령 중 국방반도체·바이오 위탁개발생산은 적용 대상이 너무 좁아 제외를 유지합니다.', '부분', ['https://trends.google.com/trends/explore?date=2026-11-02%202026-12-01&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EA%B8%80%EC%9E%90%20%EC%88%98%20%EC%84%B8%EA%B8%B0,QR%20%EC%BD%94%EB%93%9C%20%EB%A6%AC%EB%8D%94', 'https://datalab.naver.com/keyword/trendSearch.naver', 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658']),
    verified('PDF 페이지 추출 필수 감사와 Pages 배포', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46817959609', '커밋 db9ba1a의 npm test 130건, 로컬 필수 5개 브라우저 감사 문제 0건을 확인했습니다. Pages의 Browser audit (5 required profiles)와 deploy도 성공했습니다.'),
    verified('운영 PDF 페이지 추출의 전각 입력', '/tools/pdf-split/', '390·1440px에서 ３，１－２를 Enter로 제출해 3·1·2쪽 순서로 저장되며, 결과 복사·초기화가 동작하고 전각 ０은 거부되는 것을 확인했습니다. 가로 넘침·콘솔 오류·외부 요청 0건입니다.'),
    verified('배포 후 최근 뉴스 예약 확인', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46684786360', '14:46 KST 기준 최근 성공 예약은 00:54 KST 시작으로 직전 30분 밖이었습니다.'),
    verified('뉴스 수동 보완 빌드·Chromium 감사·배포 및 운영 반영', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46819595625', '14:46 KST 수동 보완이 시작됐으며 빌드·Chromium 뉴스 감사·Pages 배포가 성공했습니다. Actions 빌드 주석은 기사 112건·피드 실패 0건이고 운영 뉴스 HTTP 200 및 스냅샷 14개 피드·112건을 확인했습니다. 예약 성공으로 분류하지 않습니다.'),
    open('수동 보완 원본 빌드 로그', '원본 로그 저장소(productionresultssa12.blob.core.windows.net)는 접근 불가입니다. 기사 건수와 피드 실패 수는 Actions 빌드 주석에서 확인했습니다.', '접근 불가', ['https://github.com/everyhub/everyhub.github.io/actions/runs/46819595625']),
  ],
  'daily-feature-review-2026-12-02-evening': [
    open('최근 국내 검색 수요와 후보 선정', '한국 최근 후보 검색 수요 원본 집계는 Google Trends HTTP 429와 네이버 데이터랩 접근 불가로 미확인입니다. 신규 기능은 추가하지 않았습니다. 공식 생산세액공제 추진안은 특정 제조 기업 대상이라 너무 좁음으로 제외했습니다.', '미확인', ['https://datalab.naver.com/keyword/trendSearch.naver', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977008']),
    verified('스트레스 DSR 안내 필수 감사와 Pages 배포', repo + '/actions/runs/46862549141', '커밋 8b60346의 npm test 130건과 로컬 필수 5개 브라우저 감사 문제 0건, Pages의 Browser audit (5 required profiles)와 deploy 성공을 확인했습니다.'),
    verified('운영 스트레스 DSR 입력 안내 및 외부 전송 없음', '/tools/stress-dsr/', '390·1440px에서 30년은 360개월 예시, Enter 제출, 기본 결과 39.92%, 경계 12·600개월, 오류 11·601개월, 복사와 초기화를 확인했습니다. 가로 넘침·콘솔 오류·외부 요청은 0건입니다.'),
    verified('최근 뉴스 예약 조회', repo + '/actions/runs/46684786360', '19:44 KST 기준 최신 성공 예약은 당일 00:54 KST에 시작하여 직전 30분 밖이었습니다.'),
    verified('수동 뉴스 보완 빌드·Chromium 감사·배포', repo + '/actions/runs/46864320110', '19:45 KST 수동 보완에서 빌드·Chromium 뉴스 감사·Pages 배포가 성공했습니다. Actions 주석 기사 112건·피드 실패 0건, 운영 뉴스 스냅샷 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('수동 뉴스 보완 원본 빌드 로그', '원본 로그 저장소(productionresultssa16.blob.core.windows.net)는 접근 불가입니다. 기사 건수와 피드 실패 수는 Actions 빌드 주석에서 확인했습니다.', '접근 불가', [repo + '/actions/runs/46864320110']),
  ],
  'daily-feature-review-2026-12-03-morning': [
    verified('최근 국내 검색 수요 집계', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_933ff0341606d2d072cee3df8ed01e98', '네이버 데이터랩 2026-11-01~12-02 일간 상대 지수(전체 기기·성별·연령)에서 학점 계산기 32.84, BMI 계산기 31.26(기존 도구), 전역일 계산기 27.46, 연말정산 계산기 11.12, 출산예정일 계산기 2.29의 평균을 확인했습니다. 절대 검색량이 아닙니다. Google Trends는 HTTP 429였습니다.'),
    open('전역일 계산기 공식 복무기간', '병역법 제18조(육군 2년·해군 2년 2개월·공군 2년 3개월)와 제19조 조정 근거, 시행령 제27조(입영한 날부터 기산)는 확인했습니다. 현재 18·20·21개월의 국방부·병무청 원문은 접근 불가여서 기능을 추가하지 않았습니다.', '접근 불가', ['https://www.law.go.kr/법령/병역법', 'https://www.mma.go.kr/minwon/contents.do?mc=mma0000728']),
    verified('디데이 계산기 요일·1일째 표시 로컬 검사', '/tools/date-difference/', 'npm test와 CI=true npm run audit 필수 5개 프로필에서 2026-12-03 기준 2026-08-26은 D+99·100일째, 2026-12-25는 D-22와 각 요일 표시를 검사했습니다.'),
    verified('디데이 개선 Pages 배포와 운영 확인', repo + '/actions/runs/47004022542', '커밋 9457233의 Pages build(필수 5개 브라우저 감사 포함)와 deploy가 성공했습니다. 09:47 KST 운영 412·1440px에서 D+99·100일째·요일 세 줄 표시, 2월 30일 거부, 가로 넘침·콘솔 오류·외부 요청 0건과 홈·사이트맵·관리 두 탭 HTTP 200을 확인했습니다.'),
    verified('최근 뉴스 예약 조회', repo + '/actions/runs/46895448099', '09:47 KST 기준 최신 성공 예약은 12월 2일 22:48 KST에 시작하여 직전 30분 밖이었습니다.'),
    verified('수동 뉴스 보완', repo + '/actions/runs/47006179994', '09:47 KST 수동 보완이 성공했습니다. Actions 주석은 기사 112건·피드 실패 0건이며 내용이 같아 배포는 생략됐고 운영 뉴스 데이터는 14개 피드입니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
  ],
  'daily-feature-review-2026-12-03-afternoon': [
    open('최근 국내 검색 수요 집계', '한국 2026-11-02~12-02의 온라인 타이머·QR 코드 리더·PDF 페이지 번호 넣기·글자 수 세기를 비교하려 했으나 Google Trends HTTP 429와 네이버 데이터랩 데스크톱·모바일 접근 불가로 수요는 미확인입니다. 급상승 RSS 10건에 일치 항목이 없지만 수요 없음으로 해석하지 않습니다.', '미확인', ['https://datalab.naver.com/keyword/trendSearch.naver', 'https://trends.google.com/trending/rss?geo=KR']),
    open('후보 공식 근거와 추가 여부', '추가 없음. 정책브리핑의 2027년 확정 예산은 개별 대출 요건 확인 전 보류, 전기차·핵심부품 생산세액공제 추진안은 특정 제조 기업 대상이라 너무 좁음으로 기존 제외를 유지합니다. QR 표준·덴소웨이브·Adobe는 접근 불가였습니다.', '부분', ['https://www.korea.kr/news/policyNewsView.do?newsId=148977090', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977008', 'https://www.iso.org/standard/83389.html', 'https://www.qrcode.com/en/']),
    open('기타 출처 재조회', 'W3C High Resolution Time은 DNS 조회 실패, 12월 시행법령 브리핑은 연결 시간 초과로 접근 불가입니다. 공식 기준 변경에 사용하지 않았습니다.', '접근 불가', ['https://www.w3.org/TR/hr-time-3/', 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658']),
    verified('텍스트 비교 로컬 감사와 Pages 배포', repo + '/actions/runs/47042519968', '커밋 f159b67의 npm test 130건과 CI=true npm run audit 필수 5개 프로필 문제 0건, Pages의 Browser audit (5 required profiles)와 deploy 성공을 확인했습니다.'),
    verified('운영 텍스트 비교 안내와 외부 전송 없음', '/tools/text-compare/', '운영 390·1440px에서 100줄과 101줄 표시, Tab·Enter 제출, 편집 후 이전 결과 복사 차단, 안내가 들어간 결과 복사와 초기화를 확인했습니다. 가로 넘침·콘솔 오류·외부 요청은 0건이며 홈·관리 두 탭·사이트맵도 HTTP 200입니다.'),
    verified('최근 뉴스 예약 조회', repo + '/actions/runs/46895448099', '14:37 KST 기준 최신 성공 예약이 12월 2일 22:48 KST에 시작해 직전 30분 밖이었으며 진행 중인 뉴스·Pages 작업이 없었습니다.'),
    verified('수동 뉴스 보완 빌드·Chromium 감사·Pages 배포', repo + '/actions/runs/47043975071', '14:37 KST 수동 보완은 뉴스 내용이 변경되어 빌드·Chromium 뉴스 감사·Pages 배포에 성공했습니다. Actions 빌드 주석은 기사 112건·피드 실패 0건이고 운영 뉴스와 스냅샷은 HTTP 200이며 14개 피드·112건입니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('수동 뉴스 보완 원본 빌드 로그', '원본 로그 저장소(productionresultssa10.blob.core.windows.net)는 접근 불가입니다. 기사 건수와 피드 실패 수는 Actions 빌드 주석으로 대조했습니다.', '접근 불가', [repo + '/actions/runs/47043975071']),
  ],
  'daily-feature-review-2026-12-03-evening': [
    open('최근 국내 검색 수요 및 인기 도구 비교', '한국 2026-11-03~12-03의 PDF 페이지 번호 넣기·온라인 타이머·학점 계산기 비교는 Google Trends HTTP 429, 데스크톱 데이터랩 접근 오류(모바일 DNS 실패)였습니다. 급상승 RSS 10건에 일치 항목이 없었고 네이버 검색에서 동종 서비스는 확인했지만 어느 쪽도 검색 수요 집계가 아닙니다. Adobe·iLovePDF·Smallpdf 직접 조회는 접근 불가였습니다.', '미확인', ['https://trends.google.com/trends/explore?date=2026-11-03%202026-12-03&geo=KR&q=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8%20%EB%84%A3%EA%B8%B0,%EC%98%A8%EB%9D%BC%EC%9D%B8%20%ED%83%80%EC%9D%B4%EB%A8%B8,%ED%95%99%EC%A0%90%20%EA%B3%84%EC%82%B0%EA%B8%B0', 'https://search.naver.com/search.naver?query=PDF%20%ED%8E%98%EC%9D%B4%EC%A7%80%20%EB%B2%88%ED%98%B8', 'https://datalab.naver.com/keyword/trendSearch.naver', 'https://m.datalab.naver.com/keyword/trendSearch.naver', 'https://trends.google.com/trending/rss?geo=KR', 'https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html', 'https://www.ilovepdf.com/add_pdf_page_number', 'https://smallpdf.com/add-page-numbers-to-pdf']),
    open('공식 정책 변경과 후보 선정', '추가 없음. 전기차·핵심부품 생산세액공제는 특정 제조 기업만 해당하는 추진안으로 너무 좁음에 해당합니다. 2027년 확정 예산 재조회는 응답 시간 초과로 접근 불가였으며 세부 요건을 추정하지 않았습니다.', '부분', ['https://www.korea.kr/news/policyNewsView.do?newsId=148977008', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977090']),
    open('기타 공식 원문 재조회', '정책브리핑 정책뉴스 목록과 국가법령정보센터 병역법은 응답 시간 초과로 접근 불가였으며 근거로 사용하지 않았습니다.', '접근 불가', ['https://www.korea.kr/news/policyNewsList.do', 'https://www.law.go.kr/법령/병역법']),
    verified('근무일수 개선 로컬 검사와 Pages 배포', 'https://github.com/everyhub/everyhub.github.io/actions/runs/47087922555', '커밋 37863cf의 npm test 130건과 CI=true npm run audit 필수 5개 프로필 문제 0건, Pages의 Browser audit (5 required profiles) 및 deploy 성공을 확인했습니다.'),
    verified('운영 근무일수 기간 표시·복사와 입력 검증', '/tools/workdays/', '390·1440px에서 5월 1~5일의 근무일 1일·총 5일과 양끝 포함 기간이 결과·복사문에 표시됩니다. Tab·Enter 제출, 같은 날, 날짜 역순 거부, 편집 후 이전 복사 차단, 초기화를 확인했으며 가로 넘침·콘솔 오류·조작 중 네트워크 요청은 0건입니다.'),
    verified('Pages 배포 이후 뉴스 예약 조회', 'https://github.com/everyhub/everyhub.github.io/actions/runs/46895448099', '19:50 KST 기준 최신 성공 예약은 12월 2일 22:48 KST, 직전 30분 밖입니다. 진행 중인 뉴스·Pages 작업은 없었습니다.'),
    verified('수동 뉴스 보완과 운영 뉴스 자료', 'https://github.com/everyhub/everyhub.github.io/actions/runs/47090193620', '19:51 KST 수동 보완은 기사 112건·피드 실패 0건(Actions 주석)으로 빌드에 성공했습니다. 내용이 같아 뉴스 브라우저 감사와 배포가 생략됐습니다. 운영 스냅샷 14개 피드·112건과 국내 IT 기사 표시를 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('수동 뉴스 보완 원본 빌드 로그', '원본 로그 저장소(productionresultssa4.blob.core.windows.net)는 DNS 조회 실패로 접근 불가이며, 건수와 배포 생략 사유는 Actions 빌드 주석으로 대조했습니다.', '접근 불가', ['https://github.com/everyhub/everyhub.github.io/actions/runs/47090193620']),
    verified('20:12 KST 수동 뉴스 보완', 'https://github.com/everyhub/everyhub.github.io/actions/runs/47093639547', '직전 30분에 성공한 예약이 없어 수동 실행했습니다. 뉴스 Chromium 감사와 Pages 배포가 성공했고, Actions 주석 기준 기사 112건·피드 실패 0건입니다. 운영 뉴스 HTTP 200과 14개 피드·112건을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('20:12 KST 수동 뉴스 보완 원본 빌드 로그', '원본 로그 저장소(productionresultssa16.blob.core.windows.net)에 연결할 수 없어 접근 불가입니다. 기사 건수와 피드 실패 수는 Actions 주석에서 확인했습니다.', '접근 불가', ['https://github.com/everyhub/everyhub.github.io/actions/runs/47093639547']),
  ],
  'daily-feature-review-2026-12-05-evening': [
    open('검색 집계와 동종 도구 원문', '한국 최근 1개월 PDF 페이지 번호 넣기·페이지 추출 비교는 Google Trends HTTP 429, 데이터랩 오류 화면·DNS 오류로 미확인입니다. Adobe·PDF24 원문에도 접근할 수 없었습니다.', '접근 불가', ['https://datalab.naver.com/keyword/trendSearch.naver', 'https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html', 'https://tools.pdf24.org/ko/add-page-numbers']),
    verified('범용성 기준으로 좁은 후보 제외', 'https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792401', '이민정책·행정 혁신 발표회 후속 도구는 행정 실무에 한정되어 너무 좁음으로 제외했습니다.'),
    open('기존 퇴직소득세 입력 안내의 로컬 검사·Pages·운영 검증', '기존 근속연수 올림을 예시로 안내합니다. 로컬 필수 검사, Pages 배포, 운영 확인 전입니다.', '미확인', [site + '/tools/retirement-income-tax/']),
    open('배포 후 최신 뉴스 예약과 보완 상태 확인', '착수 시 최신 성공 예약은 17:57 KST 시작으로 직전 30분 밖이었습니다. Pages 배포 후 다시 확인합니다.', '미확인', [repo + '/actions/runs/47501678203']),
  ],
  'daily-feature-review-2026-12-05-afternoon': [
    verified('최근 국내 검색 수요 집계(네이버 데이터랩 31일)', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_094f892233a167ebad8899296d635c0a', '2026-11-04~12-04(31일, 한국 전체) 비교에서 퇴직소득세 계산기가 31일 모두 양의 상대 지수(1차 평균 23.73, 최소 6.67·최대 34.66; 2차 평균 21.31)를 기록했습니다(상대 지수이며 절대 검색량은 아님).'),
    verified('범용성 기준으로 좁은 후보 제외', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977262', '관세청 모두의 수출 종합대책은 수출 유망기업 대상이라 너무 좁음으로 제외했습니다.'),
    verified('퇴직소득세 공식 법령·국세청 원문 대조', 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880', '소득세법 제48조(근속연수공제·1년 미만 올림·환산급여공제), 제55조(기본세율·산출세액), 지방세법 제103조의13(개인지방소득세 10%), 국고금 관리법 제47조, 지방세기본법 제59조(10원 미만 절사)와 국세청 20년·1억 원 사례(산출세액 112만 원)를 대조했습니다.'),
    verified('로컬 테스트 140건 및 필수 5개 브라우저 프로필 감사', 'https://github.com/everyhub/everyhub.github.io/actions/runs/47485027461', '커밋 fe48dcf의 단위 테스트 140건과 Chromium·Firefox·WebKit·iPhone 15·Pixel 7 감사가 문제 0건으로 통과했고 Pages 빌드·배포가 성공했습니다.'),
    verified('운영 퇴직소득세 계산기 및 사이트맵 반영 확인', site + '/tools/retirement-income-tax/', '운영 390·1440px에서 기본 1억 원·20년(산출세액 1,120,000원·세후 98,768,000원), 3년+1년 미만 올림 2천만 원(380,000원·19,582,000원), 0원 오류·복사 비활성, 가로 넘침·콘솔 오류·외부 요청 0건과 홈·사이트맵·sitemap.xml HTTP 200을 확인했습니다.'),
    verified('14:51 KST 수동 뉴스 보완', 'https://github.com/everyhub/everyhub.github.io/actions/runs/47485922770', '14:50 KST 기준 최신 성공 뉴스 예약(#47457450358, 09:52 KST)이 직전 30분 밖이어서 수동 보완을 실행했고 빌드·배포 성공(Actions 주석 기준 기사 112건·피드 실패 0건)과 운영 뉴스 HTTP 200을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    open('Google Trends 비교 조회', 'Google Trends API 비교 요청이 HTTP 429를 반환해 접근 불가였습니다. 수요 판단은 네이버 데이터랩 31일 원본 집계로 확인했습니다.', '접근 불가', ['https://trends.google.com/trending/rss?geo=KR']),
    open('14:51 KST 수동 뉴스 보완 원본 빌드 로그', '원본 빌드 로그 저장소가 DNS 조회 실패(EAI_AGAIN)로 접근 불가였으며 기사 112건·피드 실패 0건은 Actions 빌드 주석으로 확인했습니다.', '접근 불가', ['https://github.com/everyhub/everyhub.github.io/actions/runs/47485922770']),
  ],
  'daily-feature-review-2026-12-05-morning': [
    verified('국내 검색·웹 도구·공식 정책 조사 및 선정 판단', 'https://trends.google.com/trending/rss?geo=KR', '추가 없음. 2026-11-04~12-04 한국 퇴직소득세·상속세·증여세 계산기와 PDF 쪽 번호 검색 집계를 얻지 못했습니다. 급상승 RSS 10건과 네이버의 Adobe·iLovePDF 동종 도구 검색은 수요 집계가 아니고 증여세 계산기는 이미 제공합니다.'),
    verified('범용성 기준으로 좁은 후보 제외', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977281', '농어촌 기본소득 시범사업 확대는 지정된 36개 군 주민만 해당해 너무 좁음으로 제외했습니다.'),
    open('검색 집계 및 일부 공식 원문', 'Google Trends는 HTTP 429, 데스크톱 데이터랩은 오류 화면, 모바일 데이터랩·Adobe·ISO는 DNS 조회 실패, 국세청 퇴직소득세 계산방법 상세와 청소년복지시설 퇴소 지원 상세는 응답 시간 초과로 접근 불가였습니다.', '접근 불가', ['https://datalab.naver.com/keyword/trendSearch.naver', 'https://m.datalab.naver.com/', 'https://www.iso.org/standard/75839.html', 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6444&cntntsId=7880', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977196']),
    verified('증여세 공식 신고·납부기한 확인', 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2342&cntntsId=7730', '증여일이 속한 달의 말일부터 3개월 및 토요일·공휴일·근로자의 날의 기한 연장을 국세청 안내와 대조했습니다.'),
    verified('증여세 입력 안내 로컬 검사와 Pages 배포', repo + '/actions/runs/47454399746', '커밋 71f1fbc의 npm test 138건 통과, CI=true npm run audit 필수 5개 프로필 문제 0건 및 Pages의 Browser audit (5 required profiles)와 deploy 성공을 확인했습니다.'),
    tool('운영 증여세 입력 안내와 외부 전송 없음', 'gift-tax', '390·1440px에서 신고기한·휴일 예외와 키보드 제출, 공제 선택, 과세표준 50만 원 경계, 입력 오류, 결과 복사·초기화가 정상이며 가로 넘침·콘솔 오류·조작 중 요청은 0건입니다. 홈·대표 계산기·사이트맵·관리 두 탭은 HTTP 200입니다.'),
    verified('배포 후 뉴스 예약 확인', repo + '/actions/runs/47391786592', '09:36 KST 기준 최신 성공 예약은 12월 5일 02:53 KST 시작으로 직전 30분 밖입니다. 진행 중인 뉴스·Pages 작업은 없었으며 예약의 빌드·배포와 주석의 기사 112건·피드 실패 0건을 확인했습니다.'),
    verified('수동 뉴스 보완과 운영 반영', repo + '/actions/runs/47455673653', '09:37 KST 수동 보완의 빌드·Chromium 뉴스 감사·Pages 배포 성공 및 빌드 주석의 기사 112건·피드 실패 0건을 확인했습니다. 운영 /news/·/news/korea/는 HTTP 200, 스냅샷은 14개 피드·112건입니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    verified('09:52 KST 뉴스 예약 후속 확인', repo + '/actions/runs/47457450358', '관리 기록 커밋 5d5290b의 Pages 배포 이후 10:00 KST에 뉴스 예약 빌드·Chromium 뉴스 감사·Pages 배포가 성공했습니다. Actions 빌드 주석은 기사 112건·피드 실패 0건, 운영 뉴스는 HTTP 200, 스냅샷은 14개 피드·112건입니다.'),
    open('뉴스 예약·수동 보완 원본 빌드 로그', '원본 로그 저장소에 연결할 수 없어 접근 불가입니다. 기사 건수와 피드 실패 수는 각 실행의 Actions 빌드 주석에서 확인했습니다.', '접근 불가', [repo + '/actions/runs/47391786592', repo + '/actions/runs/47455673653', repo + '/actions/runs/47457450358']),
  ],
  'daily-feature-review-2026-12-04-evening': [
    verified('최근 국내 검색 수요 집계(네이버 데이터랩 31일)', 'https://datalab.naver.com/keyword/trendResult.naver?hashKey=N_a7b73d83ebd32e65830b2bad85fdce99', '2026-11-03~12-03(31일, 전체) 비교에서 증여세 계산기가 31일 모두 양의 상대 지수(평균 45.20, 최소 31.83·최대 58.90)로 신규 후보 중 1위였습니다(기존 자동차세 계산기 75.51, 퇴직소득세 계산기 24.66, 상속세 계산기 21.80, 월세 세액공제 계산기 0일). 1차 비교에서 PDF 페이지 번호 넣기는 5일 양수(평균 0.43)로 낮았습니다.'),
    verified('증여세 계산기 공식 법령·국세청 원문 대조', 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2340&cntntsId=7728', '상속세 및 증여세법 제26·53·55·56·57·69조(기본 공제, 과세최저한 50만 원 미만, 10~50% 누진세율, 세대생략 30%/40% 할증, 신고세액공제 3%)와 국세청 증여세 세액계산 흐름도, 국고금 관리법 제47조(10원 미만 절사)를 대조했습니다.'),
    open('일부 외부 출처 조회', 'Google Trends 비교는 HTTP 429, 정책브리핑 목록 일부는 연결 시간 초과(접근 불가)였습니다.', '접근 불가', ['https://trends.google.com/trending/rss?geo=KR', 'https://www.korea.kr/news/policyNewsList.do']),
    verified('증여세 계산기 로컬 감사와 Pages 배포', repo + '/actions/runs/47319526990', '커밋 2431b51의 npm test 136건 통과, CI=true npm run audit 필수 5개 프로필(chromium·firefox·webkit·iphone·pixel) 문제 0건 및 Pages build·deploy 성공을 확인했습니다.'),
    tool('운영 증여세 계산기 동작·외부 전송 없음 확인', 'gift-tax', '운영 390·1440px에서 기본 1억 원(4,850,000원)과 미성년·21억 원·세대생략(912,576,000원) 계산, 가로 넘침·콘솔 오류·외부 요청 0건 및 홈·사이트맵·관리 두 탭 HTTP 200을 확인했습니다.'),
    verified('배포 후 뉴스 예약 조회', repo + '/actions/runs/47302328399', '20:00 KST 기준 최신 성공 예약은 12월 4일 17:59 KST 시작으로 직전 30분 밖이었습니다.'),
    verified('수동 뉴스 보완 빌드·배포 확인', repo + '/actions/runs/47321235533', '20:00 KST 수동 실행의 refresh / build와 refresh / deploy가 성공했고, 이후 /news/와 /tools/gift-tax/ HTTP 200을 확인했습니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
  ],
  'daily-feature-review-2026-12-04-afternoon': [
    verified('최근 국내 검색·웹 도구·공식 정책 조사 및 선정 판단', 'https://trends.google.com/trending/rss?geo=KR', '추가 없음. 한국 급상승 RSS 10건과 네이버 검색의 도구 사례는 최근 반복 수요 근거가 아닙니다. PDF 합치기는 기존 도구와 중복입니다.'),
    verified('범용성 기준으로 좁은 후보 제외', 'https://www.korea.kr/news/policyNewsList.do', '제조 AI 전문인력 양성 관련 대상 확인은 특정 직군에 한정되어 너무 좁음으로 제외했습니다.'),
    open('검색 수요 원본 및 일부 도구·정책 원문', '2026-11-04~12-03 한국 Google Trends 비교는 HTTP 429, 네이버 데이터랩 데스크톱 접근 오류·모바일 접근 불가였습니다. Adobe·PDF24·iLovePDF, ISO·덴소웨이브 및 제조 AI 발표 상세 본문도 접근 불가였습니다.', '접근 불가', ['https://trends.google.com/trends/explore?date=2026-11-04%202026-12-03&geo=KR&q=' + ['PDF 페이지 번호 넣기', 'QR 코드 리더', 'PDF 합치기'].map(encodeURIComponent).join(','), 'https://datalab.naver.com/keyword/trendSearch.naver', 'https://m.datalab.naver.com/', 'https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html', 'https://tools.pdf24.org/ko/add-page-numbers', 'https://www.ilovepdf.com/ko/add_pdf_page_number', 'https://www.iso.org/standard/83389.html', 'https://www.qrcode.com/en/', 'https://www.korea.kr/news/policyNewsView.do?newsId=148977121']),
    verified('PDF 합치기 개선 검수 및 Pages 배포', repo + '/actions/runs/47275519712', '커밋 6195cb4의 로컬 테스트 134건, 필수 5개 브라우저 감사 문제 0건 및 Actions 감사·배포 성공.'),
    tool('운영 PDF 합치기 개선 확인', 'pdf-merge', '운영 390·1440px에서 선택 개수 0→1→2→1→0, 한 파일 오류, 키보드 제출·저장 순서·복사·초기화 및 가로 넘침·외부 요청·페이지 오류 0건을 확인했습니다.'),
    verified('배포 후 뉴스 예약 조회', repo + '/actions/runs/47151248696', '14:50 KST 기준 최신 성공 예약은 12월 4일 01:29 KST 시작으로 직전 30분 밖입니다. 빌드·배포 성공, Actions 주석 기사 112건·피드 실패 0건을 확인했습니다.'),
    verified('수동 뉴스 보완 결과 확인', repo + '/actions/runs/47276836192', '14:50 KST 수동 실행은 빌드 성공, 내용·커밋 동일로 뉴스 감사·배포 생략입니다. Actions 주석 기준 기사 112건·피드 실패 1건입니다. 수동 실행은 예약 성공으로 세지 않습니다.'),
    verified('운영 뉴스 응답과 스냅샷 확인', '/news/', 'HTTP 200과 스냅샷 14개 피드·112건을 확인했습니다.'),
    open('뉴스 원본 빌드 로그와 실패한 피드 상세', '예약 및 수동 실행의 원본 로그 저장소 DNS 조회가 되지 않았습니다. 주석은 기사·실패 건수만 보여 주므로 수동 실행에서 실패한 피드와 원인은 미확인입니다.', '접근 불가', [repo + '/actions/runs/47151248696', repo + '/actions/runs/47276836192']),
  ],
  'daily-feature-review-2026-12-04-morning': [
    verified('최근 국내 검색·웹 도구·공식 정책 점검과 선정 판단', 'https://trends.google.com/trending/rss?geo=KR', '추가 없음. 급상승 RSS 10건과 네이버 검색의 PDF24·iLovePDF는 최근 반복 수요 근거가 아닙니다. 모두의카드 청소년 확대는 세부 기준과 수요가 미확인이고, 학점 계산은 전국 공통 기준이 없어 기존 제외를 유지합니다.'),
    verified('범용성 기준으로 좁은 후보 제외', 'https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792288', '취급시설 기준 자체 점검은 유해화학물질 취급 사업장 대상이라 너무 좁음으로 제외했습니다.'),
    open('최근 검색 수요 원본 집계', 'PDF 페이지 번호 넣기·학점 계산기·QR 코드 리더의 한국 11월 3일~12월 3일 Google Trends 비교는 HTTP 429, 네이버 데이터랩 데스크톱 접근 오류 및 모바일 DNS 조회 실패입니다.', '접근 불가', ['https://trends.google.com/trends/explore?date=2026-11-03%202026-12-03&geo=KR&q=' + ['PDF 페이지 번호 넣기', '학점 계산기', 'QR 코드 리더'].map(encodeURIComponent).join(','), 'https://datalab.naver.com/keyword/trendSearch.naver', 'https://m.datalab.naver.com/keyword/trendSearch.naver']),
    open('일부 도구·공식 원문 조회', 'Adobe·PDF24·iLovePDF, QR ISO·덴소웨이브, K-패스, IANA 웹사이트 및 ECMA-402는 DNS 조회 실패이고 12월 시행법령 브리핑은 응답 시간 초과입니다. 미확인 기준은 사용하지 않았습니다.', '접근 불가', ['https://www.adobe.com/kr/acrobat/online/add-pdf-page-numbers.html', 'https://tools.pdf24.org/ko/add-page-numbers', 'https://www.ilovepdf.com/ko/add_pdf_page_number', 'https://www.iso.org/standard/83389.html', 'https://www.qrcode.com/en/', 'https://korea-pass.kr/', 'https://www.iana.org/time-zones', 'https://tc39.es/ecma402/', 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=156791658']),
    verified('세계 시간 사용성 개선 검수 및 운영 적용', repo + '/actions/runs/47236791761', '커밋 575c2fc의 로컬 테스트 133건·필수 5개 브라우저 감사 및 Pages 배포 성공. 운영 390·1440px에서 전날·다음 날, 복사, 이전 결과 제거, 잘못된 입력·초기화, 가로 넘침과 조작 중 요청 0건을 확인했습니다.'),
    verified('작업 시작 시 뉴스 예약 조회', repo + '/actions/runs/47151248696', '최신 성공 예약은 12월 4일 01:29 KST로 직전 30분 밖입니다. 빌드·배포 성공 및 Actions 주석 기사 112건·피드 실패 0건을 확인했습니다.'),
    open('뉴스 원본 빌드 로그', '최신 성공 예약과 수동 보완의 원본 로그 저장소(productionresultssa31.blob.core.windows.net, productionresultssa13.blob.core.windows.net)는 연결 불가였습니다. 기사·피드 실패 수는 Actions 주석으로 확인했습니다.', '접근 불가', [repo + '/actions/runs/47151248696', repo + '/actions/runs/47238403504']),
    verified('배포 후 뉴스 예약 재확인 및 보완', repo + '/actions/runs/47238403504', '직전 30분 내 성공 예약이나 진행 중인 뉴스·Pages 작업이 없어 09:45 KST에 수동 보완했습니다. 빌드·Pages 배포 성공, Actions 주석 기준 기사 112건·피드 실패 0건, 운영 뉴스 HTTP 200과 스냅샷 14개 피드·112건을 확인했습니다. 수동 보완은 예약 성공으로 세지 않습니다.'),
  ],
  'pages-audit-reliability': [
    verified('알림을 발생시킨 실패 실행 식별', repo + '/actions/runs/46404539709', 'Pages 두 건과 뉴스 한 건은 브라우저 감사 실패 후 배포를 생략했습니다. Firefox에서 유효하지 않은 급여 입력 직후 마우스 초기화 클릭이 양식에 도달하지 않는 경우를 재현했습니다.'),
    open('새 검사와 뉴스 예약의 장기 안정성', '전체 Pages 감사와 운영 동작, 뉴스 수동 실행을 확인하더라도 이후 자동 예약의 반복 안정성은 별도 확인이 필요합니다.', '미확인', [repo + '/actions/workflows/pages.yml', repo + '/actions/workflows/news.yml']),
  ],
  'automatic-feature-deploy-review': [
    verified('이전 기능 배포와 선정 근거 구분', '/tools/car-tax/', '예금·적금, 대출, 자동차세 페이지가 운영 HTTP 200입니다. 세 기능은 서로 다른 계산 문제를 해결하고 공식 법령·기관 근거가 있습니다. 당시 31일 상대 지수 기록은 남아 있지만 데이터랩 공유 링크 3개 모두 오류 화면으로 이동해 원본은 다시 대조하지 못했습니다. 11월 29일 두 회차는 타이머 기능 대신 점검 기록·뉴스만 배포했습니다. 나머지 예약 회차의 개별 세션 로그는 재확인하지 못했습니다.'),
    verified('타이머 재선정 여부', 'https://m.datalab.naver.com/keyword/trendSearch.naver', '범용 타이머는 사이트에 없고 W3C 표준으로 구현할 수 있습니다. 기존 지수는 일반 기기 검색을 포함하며 결과 링크와 모바일 조회에서 온라인 도구 수요를 재확인할 수 없어 이번에는 추가하지 않았습니다. 보존 브랜치는 유지합니다.'),
    verified('자동차세 수정과 전체 5개 감사의 운영 확인', repo + '/actions/runs/46631612431', '필수 5개 브라우저 프로필에서 문제 0건, Pages 배포 성공을 확인했습니다. 운영 자동차세 390px에서 잘못된 입력 후 이전 결과와 복사가 비활성화되며, 초기화로 기본 계산이 복원됩니다.'),
  ],
};

export const unconfirmed = (requirement, reason, links) => open(requirement, reason, '미확인', links);
