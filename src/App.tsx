import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MagazineSection, YiwuLifeSection } from './components/MagazineSection';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ServicesSection } from './components/ServicesSection';
import {
  FONT_PRESETS,
  INITIAL_ARTICLES,
  INITIAL_INQUIRIES,
  INITIAL_PORTFOLIO,
  INITIAL_SERVICES,
  INITIAL_SITE_CONFIG,
} from './data/initialData';
import {
  InquiryItem,
  MagazineArticle,
  PortfolioCategory,
  PortfolioItem,
  ServicePackage,
  SiteConfig,
} from './types/cms';

/** 로컬 스토리지 저장 키 (새로고침 후에도 관리자 편집 내용 유지) */
const STORAGE_KEYS = {
  config: 'monthly_nihao_config_v1',
  articles: 'monthly_nihao_articles_v1',
  portfolio: 'monthly_nihao_portfolio_v1',
  services: 'monthly_nihao_services_v1',
  inquiries: 'monthly_nihao_inquiries_v1',
};

const BUILD_DATA_VERSION_KEY = 'monthly_nihao_build_ver';
const CURRENT_BUILD_DATA_VERSION = '2026-12-07-r3';

/** 안전하게 JSON을 파싱하여 초기 상태를 불러오는 유틸리티 */
function loadSavedState<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * 이전 배포 시 자동 저장된 구버전 기본 데이터(미편집 스냅샷)가
 * 최신 배포 버전의 화면과 데이터를 덮어쓰지 않도록 정리합니다.
 * 단, 사용자가 직접 업로드한 이미지나 수정한 콘텐츠는 보존합니다.
 */
function cleanupStaleSnapshotIfNeeded() {
  try {
    if (window.localStorage.getItem(BUILD_DATA_VERSION_KEY) === CURRENT_BUILD_DATA_VERSION) {
      return;
    }

    const savedPortfolio = loadSavedState<PortfolioItem[] | null>(STORAGE_KEYS.portfolio, null);
    if (Array.isArray(savedPortfolio)) {
      const hasCustomUpload = savedPortfolio.some(
        (p) => typeof p.imageUrl === 'string' && p.imageUrl.startsWith('data:')
      );
      const validCategories: PortfolioCategory[] = ['물류', '식당', '스포츠', '공장', '생활', '기타'];
      const hasLegacyCategory = savedPortfolio.some((p) => !validCategories.includes(p.category));
      if (!hasCustomUpload && (hasLegacyCategory || savedPortfolio.length === INITIAL_PORTFOLIO.length)) {
        window.localStorage.removeItem(STORAGE_KEYS.portfolio);
      }
    }

    const savedArticles = loadSavedState<MagazineArticle[] | null>(STORAGE_KEYS.articles, null);
    if (Array.isArray(savedArticles)) {
      const hasCustomUpload = savedArticles.some(
        (a) => typeof a.coverImageUrl === 'string' && a.coverImageUrl.startsWith('data:')
      );
      const defaultIds = new Set(INITIAL_ARTICLES.map((a) => a.id));
      const hasCustomArticle = savedArticles.some((a) => !defaultIds.has(a.id));
      if (!hasCustomUpload && !hasCustomArticle) {
        window.localStorage.removeItem(STORAGE_KEYS.articles);
      }
    }

    const savedConfig = loadSavedState<Partial<SiteConfig> | null>(STORAGE_KEYS.config, null);
    if (savedConfig) {
      const hasCustomMedia =
        Boolean(savedConfig.logoImageUrl?.startsWith('data:')) ||
        Boolean(savedConfig.heroImageUrl?.startsWith('data:'));
      const hasCustomHeadline =
        Boolean(savedConfig.heroTitle && savedConfig.heroTitle !== INITIAL_SITE_CONFIG.heroTitle) ||
        Boolean(savedConfig.brandName && savedConfig.brandName !== INITIAL_SITE_CONFIG.brandName);
      if (!hasCustomMedia && !hasCustomHeadline && savedConfig.heroBannerCaptionRight === undefined) {
        window.localStorage.removeItem(STORAGE_KEYS.config);
      }
    }

    const savedServices = loadSavedState<ServicePackage[] | null>(STORAGE_KEYS.services, null);
    if (Array.isArray(savedServices)) {
      const defaultTitles = new Set(INITIAL_SERVICES.map((s) => s.title));
      const allDefaultTitles = savedServices.every((s) => defaultTitles.has(s.title));
      if (allDefaultTitles) {
        window.localStorage.removeItem(STORAGE_KEYS.services);
      }
    }

    window.localStorage.setItem(BUILD_DATA_VERSION_KEY, CURRENT_BUILD_DATA_VERSION);
  } catch {
    // 스토리지 접근 불가 환경 무시
  }
}

function saveToStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(BUILD_DATA_VERSION_KEY, CURRENT_BUILD_DATA_VERSION);
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 용량 초과 시 무시
  }
}

/**
 * ============================================================================
 * 월간니하오 (Monthly Nihao) 루트 애플리케이션
 * - 프론트엔드 브랜드 웹사이트와 실시간 관리자 대시보드(CMS)가 통합된 구조입니다.
 * - useState 및 useEffect를 사용하여 테마 색상, 서체, SEO 메타 태그,
 *   게시글 및 9:16 포트폴리오 데이터를 실시간으로 동기화합니다.
 * ============================================================================
 */
export default function App() {
  useState(() => {
    cleanupStaleSnapshotIfNeeded();
  });

  // 1. 사이트 전역 설정 및 CMS 데이터 상태 관리
  const [config, setConfig] = useState<SiteConfig>(() => {
    const saved = loadSavedState(STORAGE_KEYS.config, INITIAL_SITE_CONFIG);
    return {
      ...INITIAL_SITE_CONFIG,
      ...saved,
      seo: {
        ...INITIAL_SITE_CONFIG.seo,
        ...(saved.seo || {}),
      },
      contact: {
        ...INITIAL_SITE_CONFIG.contact,
        ...(saved.contact || {}),
      },
      social: {
        ...INITIAL_SITE_CONFIG.social,
        ...(saved.social || {}),
      },
      logoImageUrl: saved.logoImageUrl || INITIAL_SITE_CONFIG.logoImageUrl,
      heroBannerCaptionLeft:
        saved.heroBannerCaptionLeft !== undefined
          ? saved.heroBannerCaptionLeft
          : saved.brandTagline || INITIAL_SITE_CONFIG.heroBannerCaptionLeft,
      heroBannerCaptionRight:
        saved.heroBannerCaptionRight !== undefined
          ? saved.heroBannerCaptionRight
          : INITIAL_SITE_CONFIG.heroBannerCaptionRight,
      heroMetrics:
        Array.isArray(saved.heroMetrics) && saved.heroMetrics.length > 0
          ? saved.heroMetrics
          : INITIAL_SITE_CONFIG.heroMetrics,
    };
  });
  const [articles, setArticles] = useState<MagazineArticle[]>(() =>
    loadSavedState(STORAGE_KEYS.articles, INITIAL_ARTICLES)
  );
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => {
    const validCategories: PortfolioCategory[] = ['물류', '식당', '스포츠', '공장', '생활', '기타'];
    const loaded = loadSavedState(STORAGE_KEYS.portfolio, INITIAL_PORTFOLIO);
    return loaded.map((item) => ({
      ...item,
      category: validCategories.includes(item.category) ? item.category : '기타',
    }));
  });
  const [services, setServices] = useState<ServicePackage[]>(() =>
    loadSavedState(STORAGE_KEYS.services, INITIAL_SERVICES)
  );
  const [inquiries, setInquiries] = useState<InquiryItem[]>(() =>
    loadSavedState(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES)
  );

  // 2. 화면 모드 및 관리자 인증 상태
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // 3. 실제 수정 시에만 로컬 스토리지에 저장 (초기 로드 시 기본값 고착 방지)
  const updateConfig: React.Dispatch<React.SetStateAction<SiteConfig>> = (updater) => {
    setConfig((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.config, next);
      return next;
    });
  };

  const updateArticles: React.Dispatch<React.SetStateAction<MagazineArticle[]>> = (updater) => {
    setArticles((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.articles, next);
      return next;
    });
  };

  const updatePortfolio: React.Dispatch<React.SetStateAction<PortfolioItem[]>> = (updater) => {
    setPortfolio((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.portfolio, next);
      return next;
    });
  };

  const updateServices: React.Dispatch<React.SetStateAction<ServicePackage[]>> = (updater) => {
    setServices((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.services, next);
      return next;
    });
  };

  const updateInquiries: React.Dispatch<React.SetStateAction<InquiryItem[]>> = (updater) => {
    setInquiries((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveToStorage(STORAGE_KEYS.inquiries, next);
      return next;
    });
  };

  // 4. 테마 색상(배경·주황 포인트 컬러) 및 서체 CSS 변수 실시간 반영
  useEffect(() => {
    const root = document.documentElement;
    const preset = FONT_PRESETS[config.fontPreset] || FONT_PRESETS['editorial-sans'];

    root.style.setProperty('--site-bg', config.backgroundColor);
    root.style.setProperty('--site-accent', config.accentColor);
    root.style.setProperty('--site-font-display', preset.displayFont);
    root.style.setProperty('--site-font-body', preset.bodyFont);
  }, [config.backgroundColor, config.accentColor, config.fontPreset]);

  // 5. SEO 메타 태그(title, description, keywords, og:*) 실시간 DOM 업데이트
  useEffect(() => {
    document.title = config.seo.title || config.brandName;

    const updateMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    updateMeta('meta[name="description"]', 'name', 'description', config.seo.description);
    updateMeta('meta[name="keywords"]', 'name', 'keywords', config.seo.keywords);
    updateMeta('meta[property="og:title"]', 'property', 'og:title', config.seo.title);
    updateMeta('meta[property="og:description"]', 'property', 'og:description', config.seo.description);
    updateMeta('meta[property="og:site_name"]', 'property', 'og:site_name', config.seo.ogSiteName);
    updateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', config.seo.title);
    updateMeta(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      config.seo.description
    );
  }, [config.seo, config.brandName]);

  // 관리자 버튼 클릭 핸들러 (로그인 여부에 따라 모달 또는 대시보드 전환)
  const handleAdminAction = () => {
    if (isAdminAuthenticated) {
      setViewMode('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setIsLoginModalOpen(true);
    }
  };

  // 새 문의 접수 처리
  const handleSubmitInquiry = (
    payload: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>
  ) => {
    const now = new Date();
    const formattedDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newItem: InquiryItem = {
      ...payload,
      id: `inq-${Date.now()}`,
      createdAt: formattedDate,
      status: '답변 대기',
    };
    updateInquiries((prev) => [newItem, ...prev]);
  };

  // 초기 샘플 데이터 전체 복원
  const handleResetDefaults = () => {
    setConfig(INITIAL_SITE_CONFIG);
    setArticles(INITIAL_ARTICLES);
    setPortfolio(INITIAL_PORTFOLIO);
    setServices(INITIAL_SERVICES);
    setInquiries(INITIAL_INQUIRIES);
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
  };

  // 관리자 대시보드 모드 렌더링
  if (viewMode === 'admin' && isAdminAuthenticated) {
    return (
      <AdminDashboard
        config={config}
        articles={articles}
        portfolio={portfolio}
        services={services}
        inquiries={inquiries}
        onUpdateConfig={updateConfig}
        onUpdateArticles={updateArticles}
        onUpdatePortfolio={updatePortfolio}
        onUpdateServices={updateServices}
        onUpdateInquiries={updateInquiries}
        onResetDefaults={handleResetDefaults}
        onExitToSite={() => {
          setViewMode('public');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={() => {
          setIsAdminAuthenticated(false);
          setViewMode('public');
        }}
      />
    );
  }

  // 사용자 프론트엔드 페이지 렌더링
  return (
    <div
      className="min-h-screen text-neutral-100 transition-colors duration-200"
      style={{ backgroundColor: config.backgroundColor }}
    >
      {/* 상단 내비게이션 헤더 */}
      <Navbar
        brandName={config.brandName}
        logoImageUrl={config.logoImageUrl}
        accentColor={config.accentColor}
        isAdminAuthenticated={isAdminAuthenticated}
        onAdminAction={handleAdminAction}
      />

      {/* 메인 시맨틱 콘텐츠 영역 */}
      <main>
        {/* 1. 히어로 배너 (보라색 그라데이션 & 에디토리얼 타이포그래피) */}
        <HeroSection
          config={config}
          onExplorePortfolio={() => {
            document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onJumpContact={() => {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 2. 월간 매거진 커버스토리 */}
        <MagazineSection
          articles={articles}
          accentColor={config.accentColor}
          latestIssueLabel={config.latestIssueLabel}
        />

        {/* 3. 아카이브 & 9:16 쇼케이스 (기존 게시글 그리드 자리로 이동 배치) */}
        <PortfolioSection portfolio={portfolio} accentColor={config.accentColor} />

        {/* 4. 편한 이우생활 가이드 */}
        <YiwuLifeSection articles={articles} accentColor={config.accentColor} />

        {/* 5. 디자인 & 인쇄 서비스 패키지 */}
        <ServicesSection
          services={services}
          accentColor={config.accentColor}
        />

        {/* 6. 문의하기 & 소셜 미디어 채널 */}
        <ContactSection
          config={config}
          services={services}
          preselectedService=""
          onSubmitInquiry={handleSubmitInquiry}
        />
      </main>

      {/* 푸터 */}
      <Footer config={config} onAdminAction={handleAdminAction} />

      {/* 관리자 로그인 모달 */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        accentColor={config.accentColor}
        brandName={config.brandName}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => {
          setIsAdminAuthenticated(true);
          setIsLoginModalOpen(false);
          setViewMode('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
