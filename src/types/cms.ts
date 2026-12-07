/**
 * ============================================================================
 * 월간니하오 CMS 데이터 모델 및 타입 정의 (TypeScript Interfaces)
 * - 프론트엔드 화면과 관리자 대시보드가 공유하는 모든 상태 구조를 정의합니다.
 * ============================================================================
 */

/** 폰트 프리셋 식별자 */
export type FontPresetId = 'editorial-sans' | 'luxury-serif' | 'modern-grotesk' | 'clean-ibm';

/** 히어로 하단 핵심 신뢰 지표 항목 */
export interface HeroMetricItem {
  id: string;
  /** 강조 수치 또는 키워드 (예: 140+, VOL.48) */
  value: string;
  /** 지표 제목 (예: 누적 광고 · 브랜딩 파트너) */
  label: string;
  /** 보조 설명 문구 */
  description: string;
  /** 포인트 컬러 강조 여부 */
  highlightAccent?: boolean;
}

/** 사이트 전역 설정 (로고, 히어로 문구, 컬러, 폰트, SEO, 소셜 미디어) */
export interface SiteConfig {
  /** 브랜드 로고 텍스트 (예: 월간니하오) */
  brandName: string;
  /** 브랜드 로고 이미지 경로 (업로드 또는 기본 제공 로고) */
  logoImageUrl: string;
  /** 브랜드 영문/서브 타이틀 (히어로 및 푸터용) */
  brandTagline: string;
  /** 히어로 섹션 상단 1줄 소개 문구 */
  heroKicker: string;
  /** 히어로 메인 타이틀 */
  heroTitle: string;
  /** 히어로 서브 설명 문구 */
  heroSubtitle: string;
  /** 히어로 주요 CTA 버튼 텍스트 */
  heroPrimaryCta: string;
  /** 히어로 보조 CTA 버튼 텍스트 */
  heroSecondaryCta: string;
  /** 히어로 배너 우측 이미지 경로 */
  heroImageUrl: string;
  /** 히어로 배너 이미지 하단 좌측 캡션 문구 */
  heroBannerCaptionLeft?: string;
  /** 히어로 배너 이미지 하단 우측 캡션 문구 */
  heroBannerCaptionRight?: string;
  /** 보라색 그라데이션 효과 강도 (0 ~ 100) */
  heroPurpleGradientOpacity: number;
  /** 배경 캔버스 색상 (#050505 등) */
  backgroundColor: string;
  /** 포인트 강조 색상 (기본 주황색 #f97316) */
  accentColor: string;
  /** 선택된 폰트 조합 프리셋 */
  fontPreset: FontPresetId;
  /** 매거진 최신 호수 표기 */
  latestIssueLabel: string;
  /** 히어로 하단 핵심 신뢰 지표 (4개 항목) */
  heroMetrics: HeroMetricItem[];
  /** SEO 메타데이터 설정 */
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogSiteName: string;
  };
  /** 연락처 및 스튜디오 정보 */
  contact: {
    phone: string;
    email: string;
    seoulOffice: string;
    yiwuOffice: string;
    businessHours: string;
  };
  /** 소셜 미디어 연동 링크 */
  social: {
    instagram: string;
    youtube: string;
    naverBlog: string;
    kakaoChannel: string;
    wechatId: string;
  };
}

/** 포트폴리오 작업물 카테고리 */
export type PortfolioCategory = '물류' | '식당' | '스포츠' | '공장' | '생활' | '기타';

/** 9:16 세로형 포트폴리오 갤러리 항목 */
export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: PortfolioCategory;
  issueOrYear: string;
  imageUrl: string;
  summary: string;
  deliverables: string;
  /** 커스텀 SVG/타이포그래피 커버 스타일 (이미지 미지정 또는 폴백 시 사용) */
  fallbackTone?: 'orange' | 'plum' | 'slate' | 'amber';
}

/** 매거진 및 편한 이우생활 게시글 카테고리 */
export type ArticleCategory = '매거진' | '편한 이우생활' | '공지사항';

/** 게시글(매거진 칼럼 · 이우생활 정보 · 공지사항) 항목 */
export interface MagazineArticle {
  id: string;
  title: string;
  category: ArticleCategory;
  issueNumber: string;
  publishedAt: string;
  author: string;
  readTime: string;
  summary: string;
  content: string;
  coverImageUrl?: string;
  featured: boolean;
  status: '게시됨' | '임시저장';
}

/** 디자인 & 인쇄 서비스 패키지 항목 */
export interface ServicePackage {
  id: string;
  numberLabel: string;
  iconName: 'PenTool' | 'Globe' | 'BookOpen' | 'Compass';
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  startingPrice: string;
  duration: string;
}

/** 문의하기 폼 접수 내역 */
export interface InquiryItem {
  id: string;
  companyOrName: string;
  contactInfo: string;
  email: string;
  serviceInterest: string;
  budgetRange: string;
  message: string;
  createdAt: string;
  status: '답변 대기' | '상담 완료';
}
