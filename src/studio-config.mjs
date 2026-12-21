export const studioPath = 'studio/';
export const studioWebglEditors = new Set(['photocraft', 'vectorcraft', 'designcraft', 'effectcraft']);

export const studioApps = [
  { id: 'photocraft', version: '0.24.6', sha256: '70021a1f6c209a2aed6f408faa65baafe6c84981c2ad9200513ebeefaa9348d8', name: '사진·PSD 편집', original: 'PhotoCraft', icon: '◐', description: '레이어, 마스크, 색상 보정, 글자와 PSD 파일을 편집합니다.', steps: ['파일 → 열기로 사진이나 PSD를 엽니다.', '레이어를 복제하고 색상, 크기 또는 마스크를 조정합니다.', '파일 저장 또는 내보내기로 결과를 내려받습니다.'] },
  { id: 'pdfcraft', version: '0.23.2', sha256: 'b5e754838b000e4ad1633cfe9f73b268a3a1dc905ffcfbfdbadd530c9358dedb', name: 'PDF 편집', original: 'PdfCraft', icon: '▤', description: 'PDF 문서를 읽고 페이지를 정리하거나 주석을 추가합니다.', steps: ['파일에서 PDF를 엽니다.', '페이지 순서와 보기, 주석 도구를 확인합니다.', '편집한 문서를 파일로 내보냅니다.'] },
  { id: 'vectorcraft', version: '0.26.0', sha256: 'e02b4f871be322cf8b634d0313b03250b70da66842007a679680e0968c0fbadd', name: '벡터 디자인', original: 'VectorCraft', icon: '◇', description: '로고, 도형, 경로와 벡터 일러스트레이션을 제작합니다.', steps: ['새 문서를 만들거나 지원하는 벡터 파일을 엽니다.', '도형, 펜과 색상 도구로 그림을 구성합니다.', '필요한 형식으로 내보냅니다.'] },
  { id: 'filmcraft', version: '0.21.1', sha256: '76ac2218397c3a1452dd3b9c7f434be1040820e9d4eff0d6c25f272276200854', name: '동영상 편집', original: 'FilmCraft', icon: '▶', description: '영상과 오디오를 타임라인에서 편집합니다.', steps: ['새 프로젝트에 영상 또는 오디오를 가져옵니다.', '타임라인에 배치하고 필요한 부분을 자릅니다.', '지원하는 내보내기 형식을 확인하고 저장합니다.'] },
  { id: 'lightcraft', version: '0.23.0', sha256: 'faacfa9880e271130ddb2fa7f732a0fa5c9a10ce9cabe1b9aa8b193b4e60ed27', name: 'RAW 사진 보정', original: 'LightCraft', icon: '☼', description: '사진의 노출, 색감, 밝기와 RAW 이미지를 보정합니다.', steps: ['사진을 가져와 보정할 이미지를 선택합니다.', '노출, 화이트 밸런스와 색상 설정을 조정합니다.', '작업 내용을 잃지 않도록 결과를 내려받습니다.'] },
  { id: 'designcraft', version: '0.22.0', sha256: '8c7359147ee37299e06c3b3a1bac14bdae28abe1f69f6c0a05522358959ddaa9', name: '출판·레이아웃 디자인', original: 'DesignCraft', icon: '▥', description: '텍스트, 이미지와 페이지 레이아웃으로 인쇄물과 문서를 구성합니다.', steps: ['문서 크기와 페이지를 설정합니다.', '텍스트와 이미지 프레임을 배치합니다.', '완성된 문서를 내보냅니다.'] },
  { id: 'effectcraft', version: '0.26.0', sha256: '90a61a506926a33ea283c4949bbb3eb0856373e91dae989dd5ce2b213e663c9a', name: '모션 그래픽', original: 'EffectCraft', icon: '✧', description: '레이어, 키프레임과 시각 효과로 모션 그래픽을 편집합니다.', steps: ['컴포지션과 레이어를 구성합니다.', '타임라인에서 위치와 효과의 키프레임을 조정합니다.', '미리보기 후 프로젝트 또는 결과를 저장합니다.'] },
].map(app => ({ ...app, path: studioPath + app.id + '/' }));
