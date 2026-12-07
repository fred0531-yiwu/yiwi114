import {
  FontPresetId,
  InquiryItem,
  MagazineArticle,
  PortfolioItem,
  ServicePackage,
  SiteConfig,
} from '../types/cms';

/**
 * ============================================================================
 * 폰트 조합 프리셋 목록
 * - 관리자 대시보드에서 클릭 한 번으로 전체 사이트 서체를 변경할 수 있습니다.
 * ============================================================================
 */
export const FONT_PRESETS: Record<
  FontPresetId,
  { label: string; description: string; displayFont: string; bodyFont: string }
> = {
  'editorial-sans': {
    label: '모던 에디토리얼 산세리프',
    description: 'Noto Sans KR + Outfit 조합으로 깔끔하고 선명한 매거진 감성',
    displayFont: "'Noto Sans KR', 'Outfit', sans-serif",
    bodyFont: "'Noto Sans KR', 'Plus Jakarta Sans', sans-serif",
  },
  'luxury-serif': {
    label: '클래식 매거진 세리프',
    description: 'Noto Serif KR + Cormorant Garamond 조합의 격조 있는 출판 서체',
    displayFont: "'Noto Serif KR', 'Cormorant Garamond', serif",
    bodyFont: "'Noto Sans KR', 'Plus Jakarta Sans', sans-serif",
  },
  'modern-grotesk': {
    label: '고운바탕 하이브리드',
    description: '고운바탕 제목과 모던 본문 서체가 어우러진 문학적 톤',
    displayFont: "'Gowun Batang', 'Cormorant Garamond', serif",
    bodyFont: "'IBM Plex Sans KR', 'Plus Jakarta Sans', sans-serif",
  },
  'clean-ibm': {
    label: '비즈니스 테크 산세리프',
    description: 'IBM Plex Sans KR 기반의 정교하고 신뢰감 있는 비즈니스 서체',
    displayFont: "'IBM Plex Sans KR', 'Outfit', sans-serif",
    bodyFont: "'IBM Plex Sans KR', 'Plus Jakarta Sans', sans-serif",
  },
};

/**
 * ============================================================================
 * 초기 사이트 설정 데이터 (샘플 플레이스홀더)
 * ============================================================================
 */
export const INITIAL_SITE_CONFIG: SiteConfig = {
  brandName: '월간니하오',
  logoImageUrl: '/assets/aistudio/Weixin_Image_20250420102028_70ff0ee8.png',
  brandTagline: 'MONTHLY NIHAO · 한중 비즈니스 매거진 & 광고 에이전시',
  heroKicker: 'VOL.48 · SEOUL & YIWU CREATIVE EDITION',
  heroTitle: '브랜드의 가치를 한중 비즈니스 무대 위에 각인하다',
  heroSubtitle:
    '월간니하오는 고품격 월간잡지 지면 광고부터 브랜드 로고 아이덴티티, 웹사이트 구축, 그리고 현지인을 위한 편한 이우생활 인사이트까지 비즈니스의 품격을 높이는 크리에이티브 솔루션을 제공합니다.',
  heroPrimaryCta: '광고 · 제작 문의하기',
  heroSecondaryCta: '포트폴리오 감상',
  heroImageUrl: '/src/assets/images/hero_magazine_spread_1796434711418.jpg',
  heroBannerCaptionLeft: 'MONTHLY NIHAO · 한중 비즈니스 매거진 & 광고 에이전시',
  heroBannerCaptionRight: '서울 강남 · 중국 이우 동시 발행',
  heroPurpleGradientOpacity: 55,
  backgroundColor: '#050505',
  accentColor: '#f97316',
  fontPreset: 'editorial-sans',
  latestIssueLabel: '2026년 12월호 · 통권 제48호',
  heroMetrics: [
    {
      id: 'hm-1',
      value: '140+',
      label: '누적 광고 · 브랜딩 파트너',
      description: '서울·이우 B2B 및 소비재 기업',
      highlightAccent: true,
    },
    {
      id: 'hm-2',
      value: 'VOL.48',
      label: '매월 정기 발행 호수',
      description: '오프라인·디지털 동시 배포',
      highlightAccent: false,
    },
    {
      id: 'hm-3',
      value: '96.4%',
      label: '연간 광고 재집행률',
      description: '바이어 직접 도달 효과 입증',
      highlightAccent: false,
    },
    {
      id: 'hm-4',
      value: '24H',
      label: '한중 양국 디자인 대응',
      description: '기획·촬영·인쇄 원스톱 감리',
      highlightAccent: false,
    },
  ],
  seo: {
    title: '월간니하오 — 한중 비즈니스 매거진 & 프리미엄 광고 에이전시',
    description:
      '월간잡지 지면 광고, 브랜드 로고 디자인, 웹 제작 및 편한 이우생활 정보를 연결하는 프리미엄 한중 비즈니스 크리에이티브 에이전시 월간니하오입니다.',
    keywords:
      '월간니하오, 월간잡지 광고, 편한 이우생활, 이우 무역, 브랜드 로고 디자인, 인쇄 제작, 웹 제작 에이전시',
    ogSiteName: '월간니하오',
  },
  contact: {
    phone: '02-548-2026 / +86-579-8520-2026',
    email: 'ad@monthlynihao.com',
    seoulOffice: '서울특별시 강남구 테헤란로 152, 크리에이티브 스튜디오 14층',
    yiwuOffice: '중국 저장성 이우시 푸톈 국제상무성 비즈니스 센터 804호',
    businessHours: '평일 09:30 – 18:30 (한국·중국 현지 동시 지원)',
  },
  social: {
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    naverBlog: 'https://blog.naver.com',
    kakaoChannel: 'https://pf.kakao.com',
    wechatId: 'MonthlyNihao_Official',
  },
};

/**
 * ============================================================================
 * 초기 9:16 세로형 포트폴리오 갤러리 데이터
 * - 모든 이미지는 사전 생성된 고해상도 에셋 및 전용 타이포그래피 포스터로 구성됩니다.
 * ============================================================================
 */
export const INITIAL_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'pf-1',
    title: '오스쿠라 오토매틱 매거진 전면 광고',
    client: '오스쿠라 코리아 (OSCURA)',
    category: '기타',
    issueOrYear: '2026 · VOL.48 표지 대면',
    imageUrl: '/src/assets/images/portfolio_luxury_watch_1796434710649.jpg',
    summary:
      '매트 블랙 다이얼과 구리빛 오렌지 림 라이팅을 강조해 월간니하오 연말 특별호 지면 광고로 집행한 타임피스 캠페인입니다.',
    deliverables: '지면 광고 아트디렉션 · 3D 조명 리터칭 · VIP 브로슈어',
    fallbackTone: 'orange',
  },
  {
    id: 'pf-2',
    title: '이우 글로벌 파빌리온 아키텍처 화보',
    client: '푸톈 커머셜 그룹',
    category: '물류',
    issueOrYear: '2026 · VOL.47 특집 화보',
    imageUrl: '/src/assets/images/portfolio_yiwu_architecture_1796434711960.jpg',
    summary:
      '이우 신도시 상업 파빌리온의 야간 조명과 비즈니스 라운지 문화를 9:16 세로형 화보 시리즈로 담아낸 스페셜 에디토리얼입니다.',
    deliverables: '현장 로케이션 촬영 · 지면 6P 특집 · 디지털 배너',
    fallbackTone: 'plum',
  },
  {
    id: 'pf-3',
    title: '녹턴 스킨케어 브랜드 런칭 & 패키지',
    client: '녹턴 코스메틱스 (NOCTURNE)',
    category: '생활',
    issueOrYear: '2026 · VOL.46 브랜드 스포트라이트',
    imageUrl: '/src/assets/images/portfolio_cosmetic_brand_1796434711765.jpg',
    summary:
      '천연 흑요석 질감의 용기 디자인과 앰버 글래스 보틀의 대비를 살려 한중 면세점 및 백화점 입점용 카탈로그와 잡지 광고를 동시 제작했습니다.',
    deliverables: '패키지 그래픽 · 스튜디오 화보 · 인쇄 카탈로그',
    fallbackTone: 'amber',
  },
  {
    id: 'pf-4',
    title: '벨트 아키텍츠 코퍼 포일 스테이셔너리',
    client: '벨트 건축사무소 (VELDT)',
    category: '공장',
    issueOrYear: '2026 · 브랜드 리뉴얼',
    imageUrl: '/src/assets/images/portfolio_typography_print_1796434712798.jpg',
    summary:
      '무광 흑지(Black Paper) 위에 동판 오렌지 금박(Copper Foil) 후가공을 적용한 하이엔드 명함, 레터헤드 및 포트폴리오 양장북입니다.',
    deliverables: '로고 심볼 · VIP 스테이셔너리 · 고급 박 인쇄 감리',
    fallbackTone: 'orange',
  },
  {
    id: 'pf-5',
    title: '하비타트 인테리어 매거진 커버 디자인',
    client: '하비타트 리빙 서울',
    category: '식당',
    issueOrYear: '2026 · 가을 스페셜 에디션',
    imageUrl: '/src/assets/images/magazine_issue_cover_1796434713959.jpg',
    summary:
      '노출 콘크리트 갤러리 공간과 번트 오렌지 가구의 색채 대비를 통해 하이엔드 리빙 브랜드의 정체성을 시각화한 표지 프로젝트입니다.',
    deliverables: '매거진 커버 아트디렉션 · 지면 타이포그래피 · 인쇄 제작',
    fallbackTone: 'slate',
  },
  {
    id: 'pf-6',
    title: '루나 트레이드 허브 반응형 웹 플랫폼',
    client: '루나 무역상사',
    category: '스포츠',
    issueOrYear: '2026 · 디지털 전환 패키지',
    imageUrl: 'editorial-poster-web',
    summary:
      '한중 바이어가 실시간으로 쇼룸 제품을 탐색하고 견적을 요청할 수 있도록 다크 모드 기반의 모던 웹 플랫폼을 구축했습니다.',
    deliverables: 'UX/UI 디자인 · 반응형 웹 개발 · SEO 메타 최적화',
    fallbackTone: 'plum',
  },
];

/**
 * ============================================================================
 * 초기 매거진 · 편한 이우생활 · 공지사항 게시글 데이터
 * ============================================================================
 */
export const INITIAL_ARTICLES: MagazineArticle[] = [
  {
    id: 'art-1',
    title: '2026-2027 한중 크로스보더 브랜드가 잡지 지면 광고에 다시 주목하는 이유',
    category: '매거진',
    issueNumber: 'VOL.48 커버스토리',
    publishedAt: '2026.12.01',
    author: '김도현 편집장',
    readTime: '5분 읽기',
    summary:
      '디지털 광고 피로도가 극에 달한 지금, 이우와 서울의 의사결정권자 책상 위에 직접 놓이는 프리미엄 인쇄 매거진의 신뢰도와 전환율을 분석합니다.',
    content:
      '디지털 배너와 숏폼 광고가 3초 만에 스쳐 지나가는 시대일수록, 실물 매체가 지니는 물리적 무게감과 신뢰도는 오히려 강력한 차별화 요소가 됩니다.\n\n월간니하오는 서울 강남의 브랜드 본사와 중국 이우 국제상무성 주요 바이어 라운지, 한인 비즈니스 협회 및 주요 전시회 VIP 라운지에 매월 정기 배포됩니다. 실제 독자층의 78%가 대표이사, 구매 총괄, 무역 디렉터로 구성되어 있어 단발성 노출이 아닌 장기 파트너십 문의로 이어지는 비율이 압도적으로 높습니다.\n\n이번 48호 커버스토리에서는 지면 광고와 QR 랜딩페이지, 그리고 맞춤형 브랜드 카탈로그를 결합해 6개월 만에 B2B 계약 문의를 2.4배 끌어올린 국내 뷰티·라이프스타일 기업들의 실제 집행 사례를 공개합니다.',
    coverImageUrl: '/src/assets/images/magazine_issue_cover_1796434713959.jpg',
    featured: true,
    status: '게시됨',
  },
  {
    id: 'art-2',
    title: '편한 이우생활 가이드: 푸톈 시장 1~5구 바이어 동선 및 신규 통관 체크리스트',
    category: '편한 이우생활',
    issueNumber: '이우생활 리포트',
    publishedAt: '2026.11.24',
    author: '이서연 이우 특파원',
    readTime: '6분 읽기',
    summary:
      '처음 이우를 방문하는 한국 바이어와 현지 주재원을 위해 푸톈 국제상무성 구역별 핵심 품목, 효율적인 샘플 픽업 동선, 결제 유의사항을 정리했습니다.',
    content:
      '중국 저장성 이우시는 전 세계 소상품 무역의 심장부입니다. 하지만 여의도 면적의 수배에 달하는 푸톈 국제상무성 1구부터 5구까지를 사전 계획 없이 방문하면 체력과 시간을 크게 소모하게 됩니다.\n\n1구는 액세서리·완구·인테리어 소품, 2구는 가방·우산·공구·전자제품, 3구는 문구·화장품 부자재·안경, 4구는 양말·언더웨어·생활잡화, 5구는 수입상품관 및 침구·자동차 용품으로 구분됩니다.\n\n오전 9시 30분 개장 직후에는 1층 위주의 쇼룸 미팅을 잡고, 오후에는 위챗(WeChat)으로 미리 연결한 공장 담당자와 샘플 단가 및 최소주문수량(MOQ)을 조율하는 것이 효율적입니다. 또한 숙소는 국제상무성 도보권인 빈왕(Binwang) 지역이나 샹그릴라 일대를 추천하며, 한국어 지원이 가능한 현지 물류 에이전시 연락처를 사전에 확보해 두면 한결 편한 이우생활과 비즈니스 출장이 가능합니다.',
    coverImageUrl: '/src/assets/images/portfolio_yiwu_architecture_1796434711960.jpg',
    featured: false,
    status: '게시됨',
  },
  {
    id: 'art-3',
    title: '이우 한인 비즈니스 거점 지역 맛집·병원·국제학교 생활 인프라 총정리',
    category: '편한 이우생활',
    issueNumber: '이우생활 12월편',
    publishedAt: '2026.11.18',
    author: '박지훈 에디터',
    readTime: '4분 읽기',
    summary:
      '이우 장기 체류 및 가족 동반 주재원을 위한 한인타운 주요 편의시설, 외국어 진료 가능 병원 예약 팁, 주말 근교 휴식처를 소개합니다.',
    content:
      '성공적인 현지 비즈니스는 안정적인 일상 생활에서 시작됩니다. 이우 시내 주요 한인 상권은 한국풍정거리(韩国风情街)와 푸톈 삼구 맞은편 일대를 중심으로 형성되어 있어 한국 식자재 마트, 한식당, 세탁소, 미용실 등 생활 편의시설 접근성이 매우 우수합니다.\n\n응급 상황이나 건강검진이 필요할 때는 저장대학 의학원 부속 제4병원(이우 중심병원 국제진료부)을 미리 알리페이 또는 위챗 미니프로그램으로 예약하는 방법을 숙지해 두시면 대기 시간을 크게 줄일 수 있습니다. 월간니하오 독자분들께는 제휴 한의원 및 현지 통번역 지원 데스크 혜택도 매달 제공됩니다.',
    coverImageUrl: '/src/assets/images/magazine_issue_cover_1796434713959.jpg',
    featured: false,
    status: '게시됨',
  },
  {
    id: 'art-6',
    title: '이우-인천 항공·해상 물류 특송 및 샘플 통관 실무 완벽 가이드',
    category: '편한 이우생활',
    issueNumber: '물류 · 통관 리포트',
    publishedAt: '2026.11.12',
    author: '정우성 물류 자문',
    readTime: '5분 읽기',
    summary:
      'LCL 소량 혼적부터 항공 특송, 원산지 증명서(FTA) 발급 및 KC 인증 사전 점검까지 이우 무역 실무자가 꼭 알아야 할 통관 포인트를 정리했습니다.',
    content:
      '이우에서 소싱한 샘플과 본 물량을 한국으로 반입할 때는 품목별 HS코드 확인과 인증 요건 사전 검토가 필수입니다.\n\n특히 화장품 용기, 주방용품, 어린이 제품 등은 식약처 정밀검사나 KC 안전확인 대상 여부에 따라 통관 소요 기간이 크게 달라집니다. 발주 전 포워딩 파트너에게 제품 재질과 사진, 단가를 먼저 공유해 예상 관부가세와 부대 비용을 산출해 두면 불필요한 체선료와 반송 리스크를 예방할 수 있습니다.',
    coverImageUrl: '/src/assets/images/portfolio_typography_print_1796434712798.jpg',
    featured: false,
    status: '게시됨',
  },
  {
    id: 'art-4',
    title: '[공지] 2027년 1월 신년 특집호(VOL.49) 지면 광고 및 기업 탐방 기사 마감 안내',
    category: '공지사항',
    issueNumber: '편집부 공지',
    publishedAt: '2026.12.02',
    author: '월간니하오 편집국',
    readTime: '2분 읽기',
    summary:
      '신년 특집호 발행에 따라 전면 광고, 내지 브로슈어 삽입, 대표 인터뷰 기획 기사의 원고 마감 일정을 안내해 드립니다.',
    content:
      '안녕하십니까, 월간니하오 편집국입니다.\n\n다가오는 2027년 1월 신년 특집호(통권 제49호)는 서울·이우·상하이 주요 무역 박람회 및 한인 상공회의소 신년 교례회에 특별 증쇄 배포될 예정입니다.\n\n- 광고 지면 예약 마감: 2026년 12월 18일(금)\n- 디자인 시안 및 촬영 확정: 2026년 12월 23일(수)\n- 발행 및 배포 개시: 2027년 1월 4일(월)\n\n신규 광고주 기업에는 지면 광고 크기와 동일한 9:16 모바일 홍보 카드뉴스 및 웹사이트 포트폴리오 등재 혜택을 함께 지원하오니 문의하기 메뉴를 통해 사전 예약해 주시기 바랍니다.',
    featured: false,
    status: '게시됨',
  },
  {
    id: 'art-5',
    title: '흑지와 오렌지 동박 인쇄: 손끝에서 완성되는 럭셔리 기업 브로슈어 디자인',
    category: '매거진',
    issueNumber: 'VOL.47 디자인 노트',
    publishedAt: '2026.11.05',
    author: '최유진 아트디렉터',
    readTime: '4분 읽기',
    summary:
      '프리미엄 브랜드가 인쇄물 종이 평량과 후가공(형압·박·코팅)에 투자해야 하는 이유와 실제 제작 공정 노하우를 공유합니다.',
    content:
      '비즈니스 미팅 테이블 위에서 건네는 카탈로그와 명함은 기업의 첫인상을 결정짓습니다. 단순히 정보를 나열한 광택지 전단지와 달리, 350g 이상의 탄탄한 수입 매트 블랙 용지에 코퍼 오렌지 박(Foil Stamping)과 엠보싱 형압을 더한 인쇄물은 받는 순간 브랜드의 격을 전달합니다.\n\n월간니하오 디자인 & 인쇄 팀은 그래픽 기획부터 지류 선정, 별색 잉크 조색, 이우 및 서울 직영 인쇄소 감리까지 원스톱으로 진행하여 시안과 실제 결과물 사이의 오차를 최소화합니다.',
    coverImageUrl: '/src/assets/images/portfolio_typography_print_1796434712798.jpg',
    featured: false,
    status: '게시됨',
  },
];

/**
 * ============================================================================
 * 초기 디자인 & 인쇄 서비스 패키지 데이터
 * ============================================================================
 */
export const INITIAL_SERVICES: ServicePackage[] = [
  {
    id: 'srv-1',
    numberLabel: '01.',
    iconName: 'PenTool',
    title: '브랜드 로고 & 아이덴티티 디자인',
    subtitle: 'LOGO & BRAND SYSTEM',
    description:
      '한중 양국 시장에서 모두 직관적으로 기억되는 심볼 마크와 타이포그래피, 명함·패키지 적용 가이드라인을 설계합니다.',
    deliverables: ['로고 시안 3종 개발', '컬러·서체 가이드북', '명함·봉투 인쇄 원본'],
    startingPrice: '₩1,200,000 ~',
    duration: '평균 2주',
  },
  {
    id: 'srv-2',
    numberLabel: '02.',
    iconName: 'Globe',
    title: '프리미엄 웹 제작 & SEO 패키지',
    subtitle: 'WEB & DIGITAL PRESENCE',
    description:
      '기업 브랜드 소개서부터 관리자 대시보드, 다국어 무역 카탈로그 사이트까지 반응형 웹과 검색엔진 최적화를 한 번에 구축합니다.',
    deliverables: ['반응형 웹 디자인·개발', '관리자 CMS 탑재', '네이버·구글 SEO 세팅'],
    startingPrice: '₩2,800,000 ~',
    duration: '평균 3~4주',
  },
  {
    id: 'srv-3',
    numberLabel: '03.',
    iconName: 'BookOpen',
    title: '월간지 지면 광고 & 고급 인쇄 제작',
    subtitle: 'MAGAZINE AD & PRINT',
    description:
      '월간니하오 매거진 표지·내지 광고 집행은 물론 기업 카탈로그, 박람회 리플렛, VIP 패키지 박스의 디자인과 인쇄 감리를 전담합니다.',
    deliverables: ['월간니하오 지면 게재', '전면 화보·기사 기획', '고급 후가공 인쇄 납품'],
    startingPrice: '₩850,000 ~',
    duration: '매월 정기 마감',
  },
  {
    id: 'srv-4',
    numberLabel: '04.',
    iconName: 'Compass',
    title: '편한 이우생활 & 현지 비즈니스 홍보',
    subtitle: 'YIWU LOCAL SUPPORT',
    description:
      '이우 현지 전시 부스 그래픽, 중문·한문 홍보물 번안, 현지 바이어 대상 9:16 모바일 광고 소재 제작을 밀착 지원합니다.',
    deliverables: ['한·중 카피라이팅 번안', '9:16 모바일 룩북 제작', '이우 상무성 배포 네트워크'],
    startingPrice: '₩950,000 ~',
    duration: '맞춤 일정 협의',
  },
];

/**
 * ============================================================================
 * 초기 문의 내역 샘플 (관리자 대시보드에서 확인 가능)
 * ============================================================================
 */
export const INITIAL_INQUIRIES: InquiryItem[] = [
  {
    id: 'inq-1',
    companyOrName: '(주)한빛트레이딩 / 정민수 이사',
    contactInfo: '010-8421-9032',
    email: 'ms.jung@hanbittrade.co.kr',
    serviceInterest: '월간지 지면 광고 & 고급 인쇄 제작',
    budgetRange: '300만 원 ~ 500만 원',
    message:
      '내년 1월 신년호 전면 광고 게재와 함께 이우 박람회에서 배포할 국영중 3개국어 브로슈어 인쇄 견적을 문의드립니다.',
    createdAt: '2026.12.03 14:20',
    status: '답변 대기',
  },
];
