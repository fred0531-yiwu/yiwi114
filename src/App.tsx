import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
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
import { auth, verifyAdminUser } from './firebase';
import {
  createInquiryInFirestore,
  deleteArticleFromFirestore,
  deleteInquiryFromFirestore,
  deletePortfolioFromFirestore,
  fetchCmsFromFirestore,
  saveArticleToFirestore,
  savePortfolioToFirestore,
  saveServicesToFirestore,
  saveSiteConfigToFirestore,
  syncAllCmsToFirestore,
  toggleArticleStatusInFirestore,
  toggleInquiryStatusInFirestore,
  updateArticleCoverInFirestore,
  updatePortfolioImageInFirestore,
} from './services/cmsFirestore';
import {
  InquiryItem,
  MagazineArticle,
  PortfolioCategory,
  PortfolioItem,
  ServicePackage,
  SiteConfig,
} from './types/cms';
import {
  DEFAULT_HERO_IMAGE_URL,
  DEFAULT_LOGO_URL,
  sanitizeLoadedImageUrl,
} from './utils/imageUtils';

const INITIAL_ARTICLE_IMAGE_MAP = new Map(
  INITIAL_ARTICLES.map((a) => [a.id, a.coverImageUrl || ''])
);
const INITIAL_PORTFOLIO_IMAGE_MAP = new Map(
  INITIAL_PORTFOLIO.map((p) => [p.id, p.imageUrl || ''])
);

/** 로컬 스토리지 캐시 키 (최초 서버 등록 전 임시 보존 및 빠른 초기 렌더링용) */
const STORAGE_KEYS = {
  config: 'monthly_nihao_config_v1',
  articles: 'monthly_nihao_articles_v1',
  portfolio: 'monthly_nihao_portfolio_v1',
  services: 'monthly_nihao_services_v1',
  inquiries: 'monthly_nihao_inquiries_v1',
};

const BUILD_DATA_VERSION_KEY = 'monthly_nihao_build_ver';
const CURRENT_BUILD_DATA_VERSION = '2026-12-07-r3';

function loadSavedState<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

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

function normalizeConfig(saved: Partial<SiteConfig>): SiteConfig {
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
    logoImageUrl: sanitizeLoadedImageUrl(saved.logoImageUrl, DEFAULT_LOGO_URL),
    heroImageUrl: sanitizeLoadedImageUrl(
      saved.heroImageUrl,
      INITIAL_SITE_CONFIG.heroImageUrl || DEFAULT_HERO_IMAGE_URL
    ),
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
}

/**
 * ============================================================================
 * 월간니하오 (Monthly Nihao) 루트 애플리케이션
 * - Firebase Firestore + Firebase Google Auth가 연동되어 모든 관리자 편집과
 *   문의 내역이 배포 환경과 기기를 넘어 실시간 영구 저장됩니다.
 * ============================================================================
 */
export default function App() {
  useState(() => {
    cleanupStaleSnapshotIfNeeded();
  });

  // 1. 사이트 전역 설정 및 CMS 데이터 상태 관리
  const [config, setConfig] = useState<SiteConfig>(() =>
    normalizeConfig(loadSavedState(STORAGE_KEYS.config, INITIAL_SITE_CONFIG))
  );
  const [articles, setArticles] = useState<MagazineArticle[]>(() =>
    loadSavedState(STORAGE_KEYS.articles, INITIAL_ARTICLES).map((item) => ({
      ...item,
      coverImageUrl:
        sanitizeLoadedImageUrl(
          item.coverImageUrl,
          INITIAL_ARTICLE_IMAGE_MAP.get(item.id) || ''
        ) || undefined,
    }))
  );
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => {
    const validCategories: PortfolioCategory[] = ['물류', '식당', '스포츠', '공장', '생활', '기타'];
    const loaded = loadSavedState(STORAGE_KEYS.portfolio, INITIAL_PORTFOLIO);
    return loaded.map((item) => ({
      ...item,
      category: validCategories.includes(item.category) ? item.category : '기타',
      imageUrl: sanitizeLoadedImageUrl(
        item.imageUrl,
        INITIAL_PORTFOLIO_IMAGE_MAP.get(item.id) || ''
      ),
    }));
  });
  const [services, setServices] = useState<ServicePackage[]>(() =>
    loadSavedState(STORAGE_KEYS.services, INITIAL_SERVICES)
  );
  const [inquiries, setInquiries] = useState<InquiryItem[]>(() =>
    loadSavedState(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES)
  );

  // 2. Firebase 인증 및 서버 동기화 상태
  const [authReady, setAuthReady] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [hasRemoteConfig, setHasRemoteConfig] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // 최신 상태 및 Firestore 문서 존재 여부 추적 Ref (디바운스 저장 및 불변 필드 보호용)
  const configRef = useRef(config);
  configRef.current = config;
  const articlesRef = useRef(articles);
  articlesRef.current = articles;
  const portfolioRef = useRef(portfolio);
  portfolioRef.current = portfolio;
  const servicesRef = useRef(services);
  servicesRef.current = services;

  const hasRemoteConfigRef = useRef(false);
  const persistedArticleIdsRef = useRef<Set<string>>(new Set());
  const persistedPortfolioIdsRef = useRef<Set<string>>(new Set());
  const persistedServiceIdsRef = useRef<Set<string>>(new Set());

  const dirtyConfigRef = useRef(false);
  const dirtyServicesRef = useRef(false);
  const configSaveTimerRef = useRef<number | null>(null);
  const servicesSaveTimerRef = useRef<number | null>(null);

  // 3. Firebase Auth 상태 구독
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const isAdmin = await verifyAdminUser(user);
        setIsAdminAuthenticated(isAdmin);
      } else {
        setIsAdminAuthenticated(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // 4. Firestore 데이터 1회 로드 (공개 데이터 -> 로그인 시 관리자 전체 데이터)
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    const loadRemote = async () => {
      try {
        const remote = await fetchCmsFromFirestore(isAdminAuthenticated);
        if (cancelled) return;

        hasRemoteConfigRef.current = remote.hasRemoteConfig;
        setHasRemoteConfig(remote.hasRemoteConfig);
        persistedArticleIdsRef.current = remote.persistedArticleIds;
        persistedPortfolioIdsRef.current = remote.persistedPortfolioIds;
        persistedServiceIdsRef.current = remote.persistedServiceIds;

        if (remote.hasRemoteConfig && remote.config) {
          const normalized = normalizeConfig(remote.config);
          setConfig(normalized);
          saveToStorage(STORAGE_KEYS.config, normalized);
        }
        if (remote.articles.length > 0 || remote.hasRemoteConfig) {
          setArticles(remote.articles);
          saveToStorage(STORAGE_KEYS.articles, remote.articles);
        }
        if (remote.portfolio.length > 0 || remote.hasRemoteConfig) {
          setPortfolio(remote.portfolio);
          saveToStorage(STORAGE_KEYS.portfolio, remote.portfolio);
        }
        if (remote.services.length > 0 || remote.hasRemoteConfig) {
          setServices(remote.services);
          saveToStorage(STORAGE_KEYS.services, remote.services);
        }
        if (isAdminAuthenticated) {
          setInquiries(remote.inquiries);
          saveToStorage(STORAGE_KEYS.inquiries, remote.inquiries);
        }
      } catch (err) {
        console.error('Firestore 데이터 불러오기 실패:', err);
      }
    };

    void loadRemote();
    return () => {
      cancelled = true;
    };
  }, [authReady, isAdminAuthenticated]);

  // 5. 전체 데이터 일괄 동기화 (최초 등록 또는 수동 저장 버튼용)
  const syncAllToServer = useCallback(async (deleteRemovedDocs = false) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      if (configSaveTimerRef.current !== null) {
        window.clearTimeout(configSaveTimerRef.current);
        configSaveTimerRef.current = null;
      }
      if (servicesSaveTimerRef.current !== null) {
        window.clearTimeout(servicesSaveTimerRef.current);
        servicesSaveTimerRef.current = null;
      }

      const result = await syncAllCmsToFirestore({
        config: configRef.current,
        articles: articlesRef.current,
        portfolio: portfolioRef.current,
        services: servicesRef.current,
        existingRemoteConfig: hasRemoteConfigRef.current,
        persistedArticleIds: persistedArticleIdsRef.current,
        persistedPortfolioIds: persistedPortfolioIdsRef.current,
        persistedServiceIds: persistedServiceIdsRef.current,
        deleteRemovedDocs,
      });

      hasRemoteConfigRef.current = true;
      setHasRemoteConfig(true);
      persistedArticleIdsRef.current = result.persistedArticleIds;
      persistedPortfolioIdsRef.current = result.persistedPortfolioIds;
      persistedServiceIdsRef.current = result.persistedServiceIds;
      dirtyConfigRef.current = false;
      dirtyServicesRef.current = false;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '알 수 없는 저장 오류';
      setSyncError(msg);
      throw err;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  /**
   * 최초 서버 등록 전이라면 먼저 전체 컬렉션을 초기화해 누락을 방지합니다.
   */
  const ensureRemoteInitialized = useCallback(async () => {
    if (!hasRemoteConfigRef.current) {
      await syncAllToServer(false);
      return true;
    }
    return false;
  }, [syncAllToServer]);

  // 6. 디바운스된 Config / Services 저장 (타이핑 시 과도한 쓰기 방지)
  const flushPendingEdits = useCallback(async () => {
    if (!isAdminAuthenticated) return;
    if (configSaveTimerRef.current !== null) {
      window.clearTimeout(configSaveTimerRef.current);
      configSaveTimerRef.current = null;
    }
    if (servicesSaveTimerRef.current !== null) {
      window.clearTimeout(servicesSaveTimerRef.current);
      servicesSaveTimerRef.current = null;
    }

    if (!dirtyConfigRef.current && !dirtyServicesRef.current) return;

    setIsSyncing(true);
    setSyncError(null);
    try {
      if (!hasRemoteConfigRef.current) {
        await syncAllToServer(false);
        return;
      }
      if (dirtyConfigRef.current) {
        await saveSiteConfigToFirestore(configRef.current, true);
        dirtyConfigRef.current = false;
      }
      if (dirtyServicesRef.current) {
        const nextIds = await saveServicesToFirestore(
          servicesRef.current,
          persistedServiceIdsRef.current
        );
        persistedServiceIdsRef.current = nextIds;
        dirtyServicesRef.current = false;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '자동 저장 오류';
      setSyncError(msg);
      throw err;
    } finally {
      setIsSyncing(false);
    }
  }, [isAdminAuthenticated, syncAllToServer]);

  const updateConfig: React.Dispatch<React.SetStateAction<SiteConfig>> = (updater) => {
    setConfig((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      configRef.current = next;
      saveToStorage(STORAGE_KEYS.config, next);
      return next;
    });

    if (isAdminAuthenticated) {
      dirtyConfigRef.current = true;
      if (configSaveTimerRef.current !== null) {
        window.clearTimeout(configSaveTimerRef.current);
      }
      configSaveTimerRef.current = window.setTimeout(() => {
        configSaveTimerRef.current = null;
        void flushPendingEdits().catch((err) => {
          console.error('설정 자동 저장 실패:', err);
        });
      }, 500);
    }
  };

  const updateServices: React.Dispatch<React.SetStateAction<ServicePackage[]>> = (updater) => {
    setServices((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      servicesRef.current = next;
      saveToStorage(STORAGE_KEYS.services, next);
      return next;
    });

    if (isAdminAuthenticated) {
      dirtyServicesRef.current = true;
      if (servicesSaveTimerRef.current !== null) {
        window.clearTimeout(servicesSaveTimerRef.current);
      }
      servicesSaveTimerRef.current = window.setTimeout(() => {
        servicesSaveTimerRef.current = null;
        void flushPendingEdits().catch((err) => {
          console.error('서비스 자동 저장 실패:', err);
        });
      }, 500);
    }
  };

  // 7. 게시글 / 포트폴리오 / 문의 개별 Firestore CRUD 핸들러
  const handleSaveArticle = async (target: MagazineArticle) => {
    setIsSyncing(true);
    try {
      const nextList = articlesRef.current.some((a) => a.id === target.id)
        ? articlesRef.current.map((a) => (a.id === target.id ? target : a))
        : [target, ...articlesRef.current];
      articlesRef.current = nextList;
      setArticles(nextList);
      saveToStorage(STORAGE_KEYS.articles, nextList);

      const initializedNow = await ensureRemoteInitialized();
      if (!initializedNow) {
        const exists = persistedArticleIdsRef.current.has(target.id);
        const sortOrder = Math.max(0, nextList.findIndex((a) => a.id === target.id));
        const savedId = await saveArticleToFirestore(target, sortOrder, exists);
        persistedArticleIdsRef.current.add(savedId);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setIsSyncing(true);
    try {
      const nextList = articlesRef.current.filter((a) => a.id !== id);
      articlesRef.current = nextList;
      setArticles(nextList);
      saveToStorage(STORAGE_KEYS.articles, nextList);

      const initializedNow = await ensureRemoteInitialized();
      if (!initializedNow && persistedArticleIdsRef.current.has(id)) {
        await deleteArticleFromFirestore(id);
        persistedArticleIdsRef.current.delete(id);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleArticleStatus = async (id: string) => {
    const target = articlesRef.current.find((a) => a.id === id);
    if (!target) return;
    const nextStatus: MagazineArticle['status'] =
      target.status === '게시됨' ? '임시저장' : '게시됨';
    const nextList: MagazineArticle[] = articlesRef.current.map((a) =>
      a.id === id ? { ...a, status: nextStatus } : a
    );
    articlesRef.current = nextList;
    setArticles(nextList);
    saveToStorage(STORAGE_KEYS.articles, nextList);

    const initializedNow = await ensureRemoteInitialized();
    if (!initializedNow) {
      if (persistedArticleIdsRef.current.has(id)) {
        await toggleArticleStatusInFirestore(id, nextStatus);
      } else {
        const updated = nextList.find((a) => a.id === id);
        if (updated) {
          const savedId = await saveArticleToFirestore(updated, 0, false);
          persistedArticleIdsRef.current.add(savedId);
        }
      }
    }
  };

  const handleUpdateArticleCover = async (id: string, nextUrl: string | undefined) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const nextList = articlesRef.current.map((a) =>
        a.id === id ? { ...a, coverImageUrl: nextUrl } : a
      );
      articlesRef.current = nextList;
      setArticles(nextList);
      saveToStorage(STORAGE_KEYS.articles, nextList);

      const initializedNow = await ensureRemoteInitialized();
      if (!initializedNow) {
        if (persistedArticleIdsRef.current.has(id)) {
          await updateArticleCoverInFirestore(id, nextUrl);
        } else {
          const target = nextList.find((a) => a.id === id);
          if (target) {
            const sortOrder = Math.max(0, nextList.findIndex((a) => a.id === id));
            const savedId = await saveArticleToFirestore(target, sortOrder, false);
            persistedArticleIdsRef.current.add(savedId);
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '이미지 저장 오류';
      setSyncError(msg);
      throw err;
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSavePortfolio = async (target: PortfolioItem) => {
    setIsSyncing(true);
    try {
      const nextList = portfolioRef.current.some((p) => p.id === target.id)
        ? portfolioRef.current.map((p) => (p.id === target.id ? target : p))
        : [target, ...portfolioRef.current];
      portfolioRef.current = nextList;
      setPortfolio(nextList);
      saveToStorage(STORAGE_KEYS.portfolio, nextList);

      const initializedNow = await ensureRemoteInitialized();
      if (!initializedNow) {
        const exists = persistedPortfolioIdsRef.current.has(target.id);
        const sortOrder = Math.max(0, nextList.findIndex((p) => p.id === target.id));
        const savedId = await savePortfolioToFirestore(target, sortOrder, exists);
        persistedPortfolioIdsRef.current.add(savedId);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    setIsSyncing(true);
    try {
      const nextList = portfolioRef.current.filter((p) => p.id !== id);
      portfolioRef.current = nextList;
      setPortfolio(nextList);
      saveToStorage(STORAGE_KEYS.portfolio, nextList);

      const initializedNow = await ensureRemoteInitialized();
      if (!initializedNow && persistedPortfolioIdsRef.current.has(id)) {
        await deletePortfolioFromFirestore(id);
        persistedPortfolioIdsRef.current.delete(id);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdatePortfolioImage = async (id: string, nextUrl: string) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const nextList = portfolioRef.current.map((p) =>
        p.id === id ? { ...p, imageUrl: nextUrl } : p
      );
      portfolioRef.current = nextList;
      setPortfolio(nextList);
      saveToStorage(STORAGE_KEYS.portfolio, nextList);

      const initializedNow = await ensureRemoteInitialized();
      if (!initializedNow) {
        if (persistedPortfolioIdsRef.current.has(id)) {
          await updatePortfolioImageInFirestore(id, nextUrl);
        } else {
          const target = nextList.find((p) => p.id === id);
          if (target) {
            const sortOrder = Math.max(0, nextList.findIndex((p) => p.id === id));
            const savedId = await savePortfolioToFirestore(target, sortOrder, false);
            persistedPortfolioIdsRef.current.add(savedId);
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '이미지 저장 오류';
      setSyncError(msg);
      throw err;
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleInquiryStatus = async (id: string) => {
    const target = inquiries.find((i) => i.id === id);
    if (!target) return;
    const nextStatus: InquiryItem['status'] =
      target.status === '답변 대기' ? '상담 완료' : '답변 대기';
    setInquiries((prev) => {
      const next = prev.map((inq) => (inq.id === id ? { ...inq, status: nextStatus } : inq));
      saveToStorage(STORAGE_KEYS.inquiries, next);
      return next;
    });
    await toggleInquiryStatusInFirestore(id, nextStatus);
  };

  const handleDeleteInquiry = async (id: string) => {
    setInquiries((prev) => {
      const next = prev.filter((inq) => inq.id !== id);
      saveToStorage(STORAGE_KEYS.inquiries, next);
      return next;
    });
    await deleteInquiryFromFirestore(id);
  };

  // 8. 테마 색상(배경·주황 포인트 컬러) 및 서체 CSS 변수 실시간 반영
  useEffect(() => {
    const root = document.documentElement;
    const preset = FONT_PRESETS[config.fontPreset] || FONT_PRESETS['editorial-sans'];

    root.style.setProperty('--site-bg', config.backgroundColor);
    root.style.setProperty('--site-accent', config.accentColor);
    root.style.setProperty('--site-font-display', preset.displayFont);
    root.style.setProperty('--site-font-body', preset.bodyFont);
  }, [config.backgroundColor, config.accentColor, config.fontPreset]);

  // 9. SEO 메타 태그(title, description, keywords, og:*) 실시간 DOM 업데이트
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

  // 새 문의 접수 처리 (공개 사용자 포함 누구나 Firestore에 생성 가능)
  const handleSubmitInquiry = async (
    payload: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>
  ) => {
    const created = await createInquiryInFirestore(payload);
    setInquiries((prev) => {
      const next = [created, ...prev];
      saveToStorage(STORAGE_KEYS.inquiries, next);
      return next;
    });
  };

  // 초기 샘플 데이터 전체 복원 (Firestore 동기화 포함)
  const handleResetDefaults = async () => {
    configRef.current = INITIAL_SITE_CONFIG;
    articlesRef.current = INITIAL_ARTICLES;
    portfolioRef.current = INITIAL_PORTFOLIO;
    servicesRef.current = INITIAL_SERVICES;

    setConfig(INITIAL_SITE_CONFIG);
    setArticles(INITIAL_ARTICLES);
    setPortfolio(INITIAL_PORTFOLIO);
    setServices(INITIAL_SERVICES);
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));

    if (isAdminAuthenticated) {
      await syncAllToServer(true);
    }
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
        hasRemoteConfig={hasRemoteConfig}
        isSyncing={isSyncing}
        syncError={syncError}
        onUpdateConfig={updateConfig}
        onUpdateServices={updateServices}
        onSaveAllToServer={() => syncAllToServer(false)}
        onSaveArticle={handleSaveArticle}
        onDeleteArticle={handleDeleteArticle}
        onToggleArticleStatus={handleToggleArticleStatus}
        onUpdateArticleCover={handleUpdateArticleCover}
        onSavePortfolio={handleSavePortfolio}
        onDeletePortfolio={handleDeletePortfolio}
        onUpdatePortfolioImage={handleUpdatePortfolioImage}
        onToggleInquiryStatus={handleToggleInquiryStatus}
        onDeleteInquiry={handleDeleteInquiry}
        onResetDefaults={handleResetDefaults}
        onExitToSite={() => {
          void flushPendingEdits();
          setViewMode('public');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={() => {
          void flushPendingEdits().finally(() => {
            void signOut(auth);
            setIsAdminAuthenticated(false);
            setViewMode('public');
          });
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

        {/* 3. 아카이브 & 9:16 쇼케이스 */}
        <PortfolioSection portfolio={portfolio} accentColor={config.accentColor} />

        {/* 4. 편한 이우생활 가이드 */}
        <YiwuLifeSection articles={articles} accentColor={config.accentColor} />

        {/* 5. 디자인 & 인쇄 서비스 패키지 */}
        <ServicesSection services={services} accentColor={config.accentColor} />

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

      {/* 관리자 로그인 모달 (Firebase Google Auth) */}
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
