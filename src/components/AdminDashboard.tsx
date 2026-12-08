import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Globe,
  Sliders,
  Trash2,
  Edit3,
  Upload,
  Save,
} from 'lucide-react';
import { FONT_PRESETS } from '../data/initialData';
import {
  ArticleCategory,
  FontPresetId,
  InquiryItem,
  MagazineArticle,
  PortfolioCategory,
  PortfolioItem,
  ServicePackage,
  SiteConfig,
} from '../types/cms';
import { compressImageFile, DEFAULT_LOGO_URL } from '../utils/imageUtils';

interface AdminDashboardProps {
  config: SiteConfig;
  articles: MagazineArticle[];
  portfolio: PortfolioItem[];
  services: ServicePackage[];
  inquiries: InquiryItem[];
  hasRemoteConfig: boolean;
  isSyncing: boolean;
  syncError: string | null;
  onUpdateConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
  onUpdateServices: React.Dispatch<React.SetStateAction<ServicePackage[]>>;
  onSaveAllToServer: () => Promise<void>;
  onSaveArticle: (article: MagazineArticle) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onToggleArticleStatus: (id: string) => Promise<void>;
  onUpdateArticleCover: (id: string, nextUrl: string | undefined) => Promise<void>;
  onSavePortfolio: (item: PortfolioItem) => Promise<void>;
  onDeletePortfolio: (id: string) => Promise<void>;
  onUpdatePortfolioImage: (id: string, nextUrl: string) => Promise<void>;
  onToggleInquiryStatus: (id: string) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onResetDefaults: () => Promise<void>;
  onExitToSite: () => void;
  onLogout: () => void;
}

type AdminTab = 'design' | 'articles' | 'portfolio' | 'services' | 'seo' | 'inquiries';

/** 내장 에셋 빠른 선택 목록 (이미지 업로드 없이도 바로 선택 가능) */
const BUILTIN_IMAGES = [
  { label: '메인 스튜디오 매거진 화보 (16:9)', url: '/src/assets/images/hero_magazine_spread_1796434711418.jpg' },
  { label: '럭셔리 타임피스 광고 (9:16)', url: '/src/assets/images/portfolio_luxury_watch_1796434710649.jpg' },
  { label: '이우 아키텍처 화보 (9:16)', url: '/src/assets/images/portfolio_yiwu_architecture_1796434711960.jpg' },
  { label: '스킨케어 브랜드 화보 (9:16)', url: '/src/assets/images/portfolio_cosmetic_brand_1796434711765.jpg' },
  { label: '코퍼 포일 인쇄물 (9:16)', url: '/src/assets/images/portfolio_typography_print_1796434712798.jpg' },
  { label: '하비타트 매거진 표지 (3:4)', url: '/src/assets/images/magazine_issue_cover_1796434713959.jpg' },
  { label: '타이포그래피 포스터 (커스텀 SVG)', url: 'editorial-poster-web' },
];

const ACCENT_PRESETS = [
  { name: '시그니처 오렌지', hex: '#f97316' },
  { name: '탠저린 브라이트', hex: '#ff6b00' },
  { name: '앰버 골드', hex: '#f59e0b' },
  { name: '크림슨 레드', hex: '#ef4444' },
  { name: '로열 바이올렛', hex: '#8b5cf6' },
];

const BACKGROUND_PRESETS = [
  { name: '딥 블랙 (#050505)', hex: '#050505' },
  { name: '옵시디언 (#0a0a0d)', hex: '#0a0a0d' },
  { name: '차콜 슬레이트 (#111116)', hex: '#111116' },
];

/**
 * ============================================================================
 * 관리자용 공용 이미지 썸네일 미리보기 컴포넌트
 * - 실제 이미지, 커스텀 타이포그래피 포스터(editorial-poster-*), 미등록 상태를 깔끔하게 렌더링합니다.
 * ============================================================================
 */
const AdminThumbnail: React.FC<{
  src?: string;
  alt: string;
  accentColor: string;
  className?: string;
  label?: string;
}> = ({ src, alt, accentColor, className = 'h-12 w-16', label }) => {
  const [imgError, setImgError] = useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [src]);

  const isPoster = src?.startsWith('editorial-poster-');

  if (!src || imgError) {
    return (
      <div
        className={`flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#050505] text-neutral-500 ${className}`}
      >
        <ImageIcon className="h-4 w-4 opacity-70" aria-hidden="true" />
        {label && <span className="mt-1 px-1 text-center text-[10px]">{label}</span>}
      </div>
    );
  }

  if (isPoster) {
    return (
      <div
        className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-gradient-to-b from-[#2e1065]/80 via-[#0d0d14] to-[#050505] p-1.5 text-center ${className}`}
      >
        <span
          className="h-2.5 w-2.5 rounded-full border"
          style={{ borderColor: accentColor }}
          aria-hidden="true"
        />
        <span className="mt-1 text-[9px] font-medium text-neutral-300">SVG 포스터</span>
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#050505] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
};

/**
 * ============================================================================
 * 관리자 대시보드 (Admin Dashboard CMS)
 * - 비전문가 관리자도 직관적으로 웹사이트의 로고, 문구, 색상, 서체, 게시글,
 *   9:16 포트폴리오, SEO 메타태그, 문의 내역을 실시간으로 관리할 수 있습니다.
 * ============================================================================
 */
export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config,
  articles,
  portfolio,
  services,
  inquiries,
  hasRemoteConfig,
  isSyncing,
  syncError,
  onUpdateConfig,
  onUpdateServices,
  onSaveAllToServer,
  onSaveArticle,
  onDeleteArticle,
  onToggleArticleStatus,
  onUpdateArticleCover,
  onSavePortfolio,
  onDeletePortfolio,
  onUpdatePortfolioImage,
  onToggleInquiryStatus,
  onDeleteInquiry,
  onResetDefaults,
  onExitToSite,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('design');
  const [toastMessage, setToastMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // 게시글 CMS 상태
  const [articleSearch, setArticleSearch] = useState('');
  const [articleCategoryFilter, setArticleCategoryFilter] = useState<'전체' | ArticleCategory>('전체');
  const [editingArticle, setEditingArticle] = useState<MagazineArticle | null>(null);
  const [isArticleFormOpen, setIsArticleFormOpen] = useState(false);

  // 포트폴리오 CMS 상태
  const [editingPortfolio, setEditingPortfolio] = useState<PortfolioItem | null>(null);
  const [isPortfolioFormOpen, setIsPortfolioFormOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
      toastTimerRef.current = null;
    }, 2800);
  };

  /**
   * 로컬 이미지 파일을 Firestore 문서 크기 한도(1 MiB 미만)에 맞게
   * 잘림 없이 리사이즈·압축한 Data URL로 변환하는 헬퍼
   */
  const handleImageFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    onLoadUrl: (dataUrl: string) => void,
    options?: { preserveAlpha?: boolean; customToast?: string }
  ) => {
    const file = event.target.files?.[0];
    // 같은 파일을 연속으로 다시 선택할 수 있도록 input 값 초기화
    event.target.value = '';
    if (!file) return;

    void compressImageFile(file, { preserveAlpha: options?.preserveAlpha })
      .then((dataUrl) => {
        onLoadUrl(dataUrl);
        showToast(options?.customToast || '이미지가 업로드되어 서버에 반영됩니다.');
      })
      .catch((err) => {
        showToast(
          err instanceof Error
            ? err.message
            : '이미지 업로드 처리 중 오류가 발생했습니다.'
        );
      });
  };

  /** 게시글 커버 이미지 변경 시 편집 폼과 실제 게시글 목록·서버를 동시에 즉시 반영 */
  const applyArticleCoverImage = (articleId: string, nextUrl: string | undefined) => {
    setEditingArticle((prev) =>
      prev && prev.id === articleId ? { ...prev, coverImageUrl: nextUrl } : prev
    );
    if (articles.some((a) => a.id === articleId)) {
      void onUpdateArticleCover(articleId, nextUrl).catch(() => {
        showToast('서버 저장 중 오류가 발생했습니다.');
      });
    }
  };

  /** 포트폴리오 이미지 변경 시 편집 폼과 실제 포트폴리오 목록·서버를 동시에 즉시 반영 */
  const applyPortfolioImage = (portfolioId: string, nextUrl: string) => {
    setEditingPortfolio((prev) =>
      prev && prev.id === portfolioId ? { ...prev, imageUrl: nextUrl } : prev
    );
    if (portfolio.some((p) => p.id === portfolioId)) {
      void onUpdatePortfolioImage(portfolioId, nextUrl).catch(() => {
        showToast('서버 저장 중 오류가 발생했습니다.');
      });
    }
  };

  // 필터링된 게시글 목록
  const filteredArticles = useMemo(() => {
    return articles.filter((item) => {
      const matchCat =
        articleCategoryFilter === '전체' || item.category === articleCategoryFilter;
      const q = articleSearch.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articles, articleCategoryFilter, articleSearch]);

  const pendingInquiryCount = useMemo(
    () => inquiries.filter((i) => i.status === '답변 대기').length,
    [inquiries]
  );

  // =========================================================================
  // 게시글 CRUD 핸들러
  // =========================================================================
  const openNewArticleForm = () => {
    setEditingArticle({
      id: `art-${Date.now()}`,
      title: '',
      category: '매거진',
      issueNumber: 'VOL.49 신간',
      publishedAt: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
      author: '월간니하오 편집부',
      readTime: '4분 읽기',
      summary: '',
      content: '',
      coverImageUrl: BUILTIN_IMAGES[5].url,
      featured: false,
      status: '게시됨',
    });
    setIsArticleFormOpen(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title.trim()) return;

    const target = editingArticle;
    const exists = articles.some((a) => a.id === target.id);
    try {
      await onSaveArticle(target);
      setIsArticleFormOpen(false);
      setEditingArticle(null);
      showToast(exists ? '게시글이 서버에 저장되었습니다.' : '새 게시글이 서버에 등록되었습니다.');
    } catch {
      showToast('게시글 저장 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await onDeleteArticle(id);
      showToast('게시글이 삭제되었습니다.');
    } catch {
      showToast('게시글 삭제 중 오류가 발생했습니다.');
    }
  };

  const handleToggleArticleStatus = async (id: string) => {
    try {
      await onToggleArticleStatus(id);
    } catch {
      showToast('상태 변경 중 오류가 발생했습니다.');
    }
  };

  // =========================================================================
  // 포트폴리오 CRUD 핸들러
  // =========================================================================
  const openNewPortfolioForm = () => {
    setEditingPortfolio({
      id: `pf-${Date.now()}`,
      title: '',
      client: '',
      category: '물류',
      issueOrYear: '2026 · VOL.49',
      imageUrl: BUILTIN_IMAGES[1].url,
      summary: '',
      deliverables: '지면 광고 디자인 · 인쇄 감리',
      fallbackTone: 'orange',
    });
    setIsPortfolioFormOpen(true);
  };

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPortfolio || !editingPortfolio.title.trim()) return;

    const target = editingPortfolio;
    const exists = portfolio.some((p) => p.id === target.id);
    try {
      await onSavePortfolio(target);
      setIsPortfolioFormOpen(false);
      setEditingPortfolio(null);
      showToast(
        exists
          ? '포트폴리오가 서버에 저장되었습니다.'
          : '새 9:16 포트폴리오가 서버에 추가되었습니다.'
      );
    } catch {
      showToast('포트폴리오 저장 중 오류가 발생했습니다.');
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    try {
      await onDeletePortfolio(id);
      showToast('포트폴리오 항목이 삭제되었습니다.');
    } catch {
      showToast('포트폴리오 삭제 중 오류가 발생했습니다.');
    }
  };

  // =========================================================================
  // 서비스 및 문의 핸들러
  // =========================================================================
  const handleServiceFieldChange = (
    id: string,
    field: keyof ServicePackage,
    value: string | string[]
  ) => {
    onUpdateServices((prev) =>
      prev.map((srv) => (srv.id === id ? { ...srv, [field]: value } : srv))
    );
  };

  const handleToggleInquiryStatus = async (id: string) => {
    try {
      await onToggleInquiryStatus(id);
    } catch {
      showToast('문의 상태 변경 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await onDeleteInquiry(id);
      showToast('문의 내역이 삭제되었습니다.');
    } catch {
      showToast('문의 삭제 중 오류가 발생했습니다.');
    }
  };

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'design', label: '브랜드 · 디자인 편집', icon: <Palette className="h-4 w-4" /> },
    { id: 'articles', label: '게시글 관리 (CMS)', icon: <FileText className="h-4 w-4" />, badge: articles.length },
    { id: 'portfolio', label: '9:16 포트폴리오', icon: <ImageIcon className="h-4 w-4" />, badge: portfolio.length },
    { id: 'services', label: '서비스 · 연락처 · SNS', icon: <Sliders className="h-4 w-4" /> },
    { id: 'seo', label: 'SEO · 소셜 최적화', icon: <Globe className="h-4 w-4" /> },
    { id: 'inquiries', label: '문의 접수함', icon: <Inbox className="h-4 w-4" />, badge: pendingInquiryCount },
  ];

  const currentTabTitle = sidebarItems.find((item) => item.id === activeTab)?.label || '';

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-100">
      {/* 상단 관리자 툴바 */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08080c]/95 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-display-editorial font-bold text-white">{config.brandName}</span>
            <span className="text-neutral-600" aria-hidden="true">
              /
            </span>
            <span className="text-neutral-400">관리자 CMS</span>
            <span className="text-neutral-600" aria-hidden="true">
              /
            </span>
            <span className="font-medium" style={{ color: config.accentColor }}>
              {currentTabTitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isSyncing}
              onClick={async () => {
                try {
                  await onSaveAllToServer();
                  showToast('모든 변경 사항이 Firebase 서버에 저장되었습니다.');
                } catch {
                  showToast('서버 저장 중 오류가 발생했습니다.');
                }
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-neutral-100 transition-colors hover:bg-white/10 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSyncing ? '저장 중...' : '서버에 저장'}</span>
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs">
                <span className="text-rose-200">초기 샘플로 복원할까요?</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await onResetDefaults();
                      setConfirmReset(false);
                      showToast('모든 설정과 콘텐츠가 초기 샘플 데이터로 복원되었습니다.');
                    } catch {
                      showToast('초기화 중 오류가 발생했습니다.');
                    }
                  }}
                  className="font-semibold text-rose-300 underline"
                >
                  확인
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-neutral-400 hover:text-white"
                >
                  취소
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>초기화</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-neutral-950 transition-all hover:brightness-110"
              style={{ backgroundColor: config.accentColor }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>사용자 화면 보기</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/10"
              title="관리자 로그아웃"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>

        {/* 모바일/태블릿 탭 내비게이션 */}
        <div className="flex gap-1 overflow-x-auto border-t border-white/10 px-4 py-2 lg:hidden">
          {sidebarItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium ${
                  active ? 'text-neutral-950' : 'text-neutral-300 hover:bg-white/5'
                }`}
                style={active ? { backgroundColor: config.accentColor } : undefined}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* 저장 알림 토스트 */}
      {toastMessage && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-[#0d1612] px-4 py-3 text-xs font-medium text-emerald-200 shadow-lg"
        >
          <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 메인 대시보드 레이아웃 (좌측 사이드바 + 우측 작업 영역) */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* 데스크톱 사이드바 (256px) */}
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#08080b] p-5 lg:block">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-neutral-500">
            관리 메뉴
          </p>
          <nav aria-label="관리자 메뉴" className="mt-3 space-y-1">
            {sidebarItems.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white/10 text-white'
                      : 'text-neutral-400 hover:bg-white/5 hover:text-neutral-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span style={active ? { color: config.accentColor } : undefined}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </span>
                  {typeof tab.badge === 'number' && (
                    <span className="tabular-nums-strict text-xs text-neutral-500">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 border-t border-white/10 pt-5 text-xs leading-relaxed text-neutral-500">
            모든 변경 사항은 Firebase 클라우드 서버에 자동 동기화되며, 상단의{' '}
            <strong className="text-neutral-300">사용자 화면 보기</strong>를 누르면 실시간 반영된 사이트를 바로 확인할 수 있습니다.
          </div>
        </aside>

        {/* 우측 콘텐츠 영역 */}
        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
          {syncError && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-rose-200">
                  Firebase 서버 동기화 중 오류가 발생했습니다
                </p>
                <p className="mt-1 text-xs text-rose-100/80">{syncError}</p>
              </div>
              <button
                type="button"
                disabled={isSyncing}
                onClick={async () => {
                  try {
                    await onSaveAllToServer();
                    showToast('Firebase 서버에 다시 저장되었습니다.');
                  } catch {
                    showToast('서버 저장에 실패했습니다.');
                  }
                }}
                className="shrink-0 rounded-lg border border-rose-400/40 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-500/30 disabled:opacity-50"
              >
                다시 저장 시도
              </button>
            </div>
          )}

          {!hasRemoteConfig && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-amber-200">
                  아직 Firebase 서버에 사이트 데이터가 초기 등록되지 않았습니다
                </p>
                <p className="mt-1 text-xs text-neutral-300">
                  현재 작업 중인 내용을 서버에 한 번 업로드하면 재배포 후에도 모든 수정 내용이 그대로 유지됩니다.
                </p>
              </div>
              <button
                type="button"
                disabled={isSyncing}
                onClick={async () => {
                  try {
                    await onSaveAllToServer();
                    showToast('현재 데이터가 Firebase 서버에 업로드되었습니다.');
                  } catch {
                    showToast('서버 업로드 중 오류가 발생했습니다.');
                  }
                }}
                className="shrink-0 rounded-lg px-4 py-2 text-xs font-semibold text-neutral-950 transition-all hover:brightness-110 disabled:opacity-50"
                style={{ backgroundColor: config.accentColor }}
              >
                {isSyncing ? '업로드 중...' : '지금 서버에 초기 데이터 저장'}
              </button>
            </div>
          )}

          {/* ===============================================================
              TAB 1: 브랜드 · 디자인 실시간 편집
             =============================================================== */}
          {activeTab === 'design' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display-editorial text-2xl font-bold text-white">
                  브랜드 · 디자인 실시간 커스터마이징
                </h1>
                <p className="mt-1.5 text-sm text-neutral-400">
                  로고 텍스트, 히어로 메인 배너 문구, 포인트 색상, 배경 톤 및 서체를 즉시 변경합니다.
                </p>
              </div>

              {/* 실시간 미니 프리뷰 배너 */}
              <div
                className="relative overflow-hidden rounded-xl border border-white/15 p-6 sm:p-8"
                style={{ backgroundColor: config.backgroundColor }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(ellipse 65% 70% at 15% 20%, rgba(109, 40, 217, ${
                      0.4 * (config.heroPurpleGradientOpacity / 100)
                    }), transparent 65%)`,
                  }}
                />
                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="max-w-xl">
                    <p className="text-[11px] font-semibold tracking-widest text-neutral-400">
                      실시간 미리보기 · {config.brandName}
                    </p>
                    <h2
                      className="mt-2 text-2xl font-bold text-white"
                      style={{ fontFamily: FONT_PRESETS[config.fontPreset].displayFont }}
                    >
                      {config.heroTitle}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-xs text-neutral-300">
                      {config.heroSubtitle}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className="rounded-lg px-4 py-2.5 text-xs font-semibold text-neutral-950"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      {config.heroPrimaryCta}
                    </span>
                    <button
                      type="button"
                      onClick={onExitToSite}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3.5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
                    >
                      <span>전체 화면 확인</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
                {/* 좌측: 로고 및 히어로 문구 편집 */}
                <section className="space-y-5 rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                  <h2 className="text-base font-bold text-white">로고 &amp; 주요 문구 설정</h2>

                  {/* 브랜드 로고 이미지 미리보기 및 교체 */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#050505] p-4">
                    <div className="flex items-center gap-3.5">
                      <AdminThumbnail
                        src={config.logoImageUrl || DEFAULT_LOGO_URL}
                        alt={`${config.brandName} 현재 로고`}
                        accentColor={config.accentColor}
                        className="h-12 w-12 rounded-full"
                        label="없음"
                      />
                      <div>
                        <p className="text-xs font-medium text-white">브랜드 심볼 로고</p>
                        <p className="mt-0.5 text-[11px] text-neutral-500">
                          상단 헤더, 푸터 및 파비콘에 적용됩니다
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/10">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>로고 교체</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(
                              e,
                              (url) =>
                                onUpdateConfig((prev) => ({ ...prev, logoImageUrl: url })),
                              { preserveAlpha: true }
                            )
                          }
                        />
                      </label>
                      {config.logoImageUrl !== DEFAULT_LOGO_URL && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateConfig({
                              ...config,
                              logoImageUrl: DEFAULT_LOGO_URL,
                            })
                          }
                          className="rounded-lg border border-white/15 px-3 py-2 text-xs text-neutral-300 hover:bg-white/5"
                        >
                          기본 로고
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        브랜드 로고 텍스트
                      </label>
                      <input
                        type="text"
                        value={config.brandName}
                        onChange={(e) =>
                          onUpdateConfig({ ...config, brandName: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        최신 발행 호수 표기
                      </label>
                      <input
                        type="text"
                        value={config.latestIssueLabel}
                        onChange={(e) =>
                          onUpdateConfig({ ...config, latestIssueLabel: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      브랜드 태그라인
                    </label>
                    <input
                      type="text"
                      value={config.brandTagline}
                      onChange={(e) =>
                        onUpdateConfig({ ...config, brandTagline: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      히어로 상단 서브 레이블 (Kicker)
                    </label>
                    <input
                      type="text"
                      value={config.heroKicker}
                      onChange={(e) =>
                        onUpdateConfig({ ...config, heroKicker: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      히어로 메인 타이틀
                    </label>
                    <textarea
                      rows={2}
                      value={config.heroTitle}
                      onChange={(e) =>
                        onUpdateConfig({ ...config, heroTitle: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      히어로 상세 설명 문구
                    </label>
                    <textarea
                      rows={3}
                      value={config.heroSubtitle}
                      onChange={(e) =>
                        onUpdateConfig({ ...config, heroSubtitle: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        주 CTA 버튼 문구
                      </label>
                      <input
                        type="text"
                        value={config.heroPrimaryCta}
                        onChange={(e) =>
                          onUpdateConfig({ ...config, heroPrimaryCta: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        보조 CTA 버튼 문구
                      </label>
                      <input
                        type="text"
                        value={config.heroSecondaryCta}
                        onChange={(e) =>
                          onUpdateConfig({ ...config, heroSecondaryCta: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-white/40 focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* 우측: 컬러, 보라색 그라데이션, 서체, 배너 이미지 */}
                <section className="space-y-6 rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                  <h2 className="text-base font-bold text-white">테마 색상 · 서체 · 배너 이미지</h2>

                  {/* 포인트 컬러 선택 */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      포인트 강조 컬러 (기본 주황색)
                    </label>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      {ACCENT_PRESETS.map((preset) => (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() =>
                            onUpdateConfig({ ...config, accentColor: preset.hex })
                          }
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                            config.accentColor.toLowerCase() === preset.hex.toLowerCase()
                              ? 'border-white bg-white/10 text-white'
                              : 'border-white/10 bg-[#050505] text-neutral-300 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-sm"
                            style={{ backgroundColor: preset.hex }}
                            aria-hidden="true"
                          />
                          <span>{preset.name}</span>
                        </button>
                      ))}

                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#050505] px-3 py-1.5 text-xs text-neutral-300">
                        <input
                          type="color"
                          value={config.accentColor}
                          onChange={(e) =>
                            onUpdateConfig({ ...config, accentColor: e.target.value })
                          }
                          className="h-5 w-5 cursor-pointer bg-transparent"
                        />
                        <span className="font-mono">{config.accentColor}</span>
                      </label>
                    </div>
                  </div>

                  {/* 배경 캔버스 색상 선택 */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      메인 배경 색상
                    </label>
                    <div className="mt-2.5 flex flex-wrap gap-2.5">
                      {BACKGROUND_PRESETS.map((bg) => (
                        <button
                          key={bg.hex}
                          type="button"
                          onClick={() =>
                            onUpdateConfig({ ...config, backgroundColor: bg.hex })
                          }
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                            config.backgroundColor === bg.hex
                              ? 'border-white bg-white/10 text-white'
                              : 'border-white/10 bg-[#050505] text-neutral-300 hover:border-white/30'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-sm border border-white/25"
                            style={{ backgroundColor: bg.hex }}
                            aria-hidden="true"
                          />
                          <span>{bg.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 보라색 그라데이션 효과 강도 슬라이더 */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="purple-gradient-range" className="font-medium text-neutral-400">
                        히어로 배너 보라색 그라데이션 강도
                      </label>
                      <span className="tabular-nums-strict font-mono text-neutral-200">
                        {config.heroPurpleGradientOpacity}%
                      </span>
                    </div>
                    <input
                      id="purple-gradient-range"
                      type="range"
                      min={0}
                      max={100}
                      value={config.heroPurpleGradientOpacity}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          heroPurpleGradientOpacity: Number(e.target.value),
                        })
                      }
                      className="mt-2.5 w-full accent-orange-500"
                    />
                  </div>

                  {/* 서체(Font) 조합 선택 */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      웹사이트 서체(Font) 스타일
                    </label>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(Object.keys(FONT_PRESETS) as FontPresetId[]).map((presetKey) => {
                        const preset = FONT_PRESETS[presetKey];
                        const isSelected = config.fontPreset === presetKey;
                        return (
                          <button
                            key={presetKey}
                            type="button"
                            onClick={() =>
                              onUpdateConfig({ ...config, fontPreset: presetKey })
                            }
                            className={`rounded-lg border p-3 text-left transition-colors ${
                              isSelected
                                ? 'border-white bg-white/10'
                                : 'border-white/10 bg-[#050505] hover:border-white/25'
                            }`}
                          >
                            <p
                              className="text-sm font-bold text-white"
                              style={{ fontFamily: preset.displayFont }}
                            >
                              {preset.label}
                            </p>
                            <p className="mt-1 text-[11px] text-neutral-400">
                              {preset.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 히어로 메인 이미지 변경 + 썸네일 미리보기 */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      히어로 메인 배너 이미지
                    </label>
                    <div className="mt-2.5 flex flex-col gap-3 rounded-lg border border-white/10 bg-[#050505] p-3.5 sm:flex-row sm:items-center">
                      <AdminThumbnail
                        src={config.heroImageUrl}
                        alt="현재 히어로 배너 썸네일"
                        accentColor={config.accentColor}
                        className="aspect-video w-full sm:w-40"
                        label="배너 없음"
                      />

                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={
                              BUILTIN_IMAGES.some((i) => i.url === config.heroImageUrl)
                                ? config.heroImageUrl
                                : ''
                            }
                            onChange={(e) => {
                              if (e.target.value) {
                                onUpdateConfig({ ...config, heroImageUrl: e.target.value });
                              }
                            }}
                            className="min-w-[170px] flex-1 rounded-lg border border-white/15 bg-[#0a0a0d] px-3 py-2 text-xs text-white focus:outline-none"
                          >
                            <option value="">내장 스튜디오 화보 선택...</option>
                            {BUILTIN_IMAGES.filter((img) => !img.url.startsWith('editorial-')).map(
                              (img) => (
                                <option key={img.url} value={img.url}>
                                  {img.label}
                                </option>
                              )
                            )}
                          </select>

                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/10">
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>이미지 업로드</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleImageFileUpload(e, (url) =>
                                  onUpdateConfig((prev) => ({ ...prev, heroImageUrl: url }))
                                )
                              }
                            />
                          </label>
                        </div>

                        {/* 빠른 썸네일 선택 스트립 */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {BUILTIN_IMAGES.filter((img) => !img.url.startsWith('editorial-')).map(
                            (img) => {
                              const selected = config.heroImageUrl === img.url;
                              return (
                                <button
                                  key={img.url}
                                  type="button"
                                  onClick={() =>
                                    onUpdateConfig({ ...config, heroImageUrl: img.url })
                                  }
                                  title={img.label}
                                  className={`overflow-hidden rounded-md border transition-all ${
                                    selected
                                      ? 'ring-2 ring-white/80 border-white'
                                      : 'border-white/15 opacity-70 hover:opacity-100'
                                  }`}
                                >
                                  <img
                                    src={img.url}
                                    alt={img.label}
                                    referrerPolicy="no-referrer"
                                    className="h-9 w-12 object-cover"
                                  />
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 히어로 배너 이미지 하단 좌/우 캡션 문구 편집 */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-neutral-400">
                          배너 이미지 하단 좌측 문구
                        </label>
                        <input
                          type="text"
                          value={config.heroBannerCaptionLeft ?? config.brandTagline}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              heroBannerCaptionLeft: e.target.value,
                            })
                          }
                          placeholder="예: MONTHLY NIHAO · 한중 비즈니스 매거진"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-xs text-white focus:border-white/40 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-neutral-400">
                          배너 이미지 하단 우측 문구
                        </label>
                        <input
                          type="text"
                          value={config.heroBannerCaptionRight ?? '서울 강남 · 중국 이우 동시 발행'}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              heroBannerCaptionRight: e.target.value,
                            })
                          }
                          placeholder="예: 서울 강남 · 중국 이우 동시 발행"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-xs text-white focus:border-white/40 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* 히어로 하단 핵심 신뢰 지표 (4컬럼) 실시간 편집 */}
              <section className="space-y-4 rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      히어로 하단 핵심 지표 (4컬럼 스트립)
                    </h2>
                    <p className="mt-1 text-xs text-neutral-400">
                      메인 배너 하단에 노출되는 4가지 수치·발행 호수·설명을 실시간으로 수정합니다.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {config.heroMetrics.map((metric, idx) => (
                    <div
                      key={metric.id}
                      className="space-y-3 rounded-lg border border-white/10 bg-[#050505] p-4"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-neutral-400">지표 0{idx + 1}</span>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-neutral-300">
                          <input
                            type="checkbox"
                            checked={Boolean(metric.highlightAccent)}
                            onChange={(e) => {
                              const nextMetrics = config.heroMetrics.map((m) =>
                                m.id === metric.id
                                  ? { ...m, highlightAccent: e.target.checked }
                                  : m
                              );
                              onUpdateConfig({ ...config, heroMetrics: nextMetrics });
                            }}
                            className="accent-orange-500"
                          />
                          <span>포인트 컬러</span>
                        </label>
                      </div>

                      <div>
                        <label className="block text-[11px] text-neutral-500">강조 수치</label>
                        <input
                          type="text"
                          value={metric.value}
                          onChange={(e) => {
                            const nextMetrics = config.heroMetrics.map((m) =>
                              m.id === metric.id ? { ...m, value: e.target.value } : m
                            );
                            onUpdateConfig({ ...config, heroMetrics: nextMetrics });
                          }}
                          className="mt-1 w-full rounded-md border border-white/15 bg-[#0a0a0d] px-3 py-2 text-sm font-bold text-white focus:border-white/40 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-neutral-500">지표 제목</label>
                        <input
                          type="text"
                          value={metric.label}
                          onChange={(e) => {
                            const nextMetrics = config.heroMetrics.map((m) =>
                              m.id === metric.id ? { ...m, label: e.target.value } : m
                            );
                            onUpdateConfig({ ...config, heroMetrics: nextMetrics });
                          }}
                          className="mt-1 w-full rounded-md border border-white/15 bg-[#0a0a0d] px-3 py-2 text-xs text-white focus:border-white/40 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-neutral-500">보조 설명</label>
                        <input
                          type="text"
                          value={metric.description}
                          onChange={(e) => {
                            const nextMetrics = config.heroMetrics.map((m) =>
                              m.id === metric.id
                                ? { ...m, description: e.target.value }
                                : m
                            );
                            onUpdateConfig({ ...config, heroMetrics: nextMetrics });
                          }}
                          className="mt-1 w-full rounded-md border border-white/15 bg-[#0a0a0d] px-3 py-2 text-xs text-neutral-300 focus:border-white/40 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ===============================================================
              TAB 2: 게시글 관리 (매거진 · 편한 이우생활 · 공지사항 CRUD)
             =============================================================== */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="font-display-editorial text-2xl font-bold text-white">
                    게시글 관리 (매거진 · 이우생활 · 공지)
                  </h1>
                  <p className="mt-1 text-sm text-neutral-400">
                    새로운 매거진 칼럼, 편한 이우생활 정보, 공지사항을 작성·수정·삭제할 수 있습니다.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openNewArticleForm}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-neutral-950 transition-all hover:brightness-110"
                  style={{ backgroundColor: config.accentColor }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>새 게시글 작성</span>
                </button>
              </div>

              {/* 검색 & 카테고리 필터 */}
              <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0a0a0d] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={articleSearch}
                    onChange={(e) => setArticleSearch(e.target.value)}
                    placeholder="제목, 요약, 작성자로 게시글 검색..."
                    className="w-full rounded-lg border border-white/15 bg-[#050505] py-2 pr-4 pl-10 text-sm text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-[#050505] p-1">
                  {(['전체', '매거진', '편한 이우생활', '공지사항'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setArticleCategoryFilter(cat)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        articleCategoryFilter === cat
                          ? 'bg-white/15 text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* 게시글 작성/수정 폼 패널 */}
              {isArticleFormOpen && editingArticle && (
                <form
                  onSubmit={handleSaveArticle}
                  className="space-y-4 rounded-xl border border-white/20 bg-[#0d0d12] p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="text-base font-bold text-white">
                      {articles.some((a) => a.id === editingArticle.id)
                        ? '게시글 수정'
                        : '새 게시글 작성'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setIsArticleFormOpen(false);
                        setEditingArticle(null);
                      }}
                      className="text-xs text-neutral-400 hover:text-white"
                    >
                      닫기
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-neutral-400">
                        게시글 제목
                      </label>
                      <input
                        type="text"
                        required
                        value={editingArticle.title}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, title: e.target.value })
                        }
                        placeholder="제목을 입력하세요"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        카테고리
                      </label>
                      <select
                        value={editingArticle.category}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            category: e.target.value as ArticleCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      >
                        <option value="매거진">매거진</option>
                        <option value="편한 이우생활">편한 이우생활</option>
                        <option value="공지사항">공지사항</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        호수 / 말머리
                      </label>
                      <input
                        type="text"
                        value={editingArticle.issueNumber}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            issueNumber: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        작성자
                      </label>
                      <input
                        type="text"
                        value={editingArticle.author}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, author: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        발행일
                      </label>
                      <input
                        type="text"
                        value={editingArticle.publishedAt}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            publishedAt: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        읽기 시간
                      </label>
                      <input
                        type="text"
                        value={editingArticle.readTime}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, readTime: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      요약 문구 (목록 카드에 노출)
                    </label>
                    <input
                      type="text"
                      value={editingArticle.summary}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, summary: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      본문 내용 (문단 구분은 줄바꿈 2회)
                    </label>
                    <textarea
                      rows={6}
                      value={editingArticle.content}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, content: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  {/* 커버 이미지 썸네일 미리보기 및 선택 */}
                  <div className="rounded-lg border border-white/10 bg-[#050505] p-3.5">
                    <label className="block text-xs font-medium text-neutral-400">
                      게시글 커버 이미지 (선택 사항 · 업로드 즉시 반영)
                    </label>
                    <div className="mt-2.5 flex flex-wrap items-center gap-4">
                      <AdminThumbnail
                        src={editingArticle.coverImageUrl}
                        alt={editingArticle.title || '게시글 커버 썸네일'}
                        accentColor={config.accentColor}
                        className="h-16 w-28"
                        label="이미지 없음"
                      />
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <select
                          value={
                            BUILTIN_IMAGES.some((i) => i.url === editingArticle.coverImageUrl)
                              ? editingArticle.coverImageUrl
                              : ''
                          }
                          onChange={(e) => {
                            const nextUrl = e.target.value || undefined;
                            applyArticleCoverImage(editingArticle.id, nextUrl);
                          }}
                          className="min-w-[180px] flex-1 rounded-lg border border-white/15 bg-[#0a0a0d] px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="">커버 이미지 없음 / 선택...</option>
                          {BUILTIN_IMAGES.filter((img) => !img.url.startsWith('editorial-')).map(
                            (img) => (
                              <option key={img.url} value={img.url}>
                                {img.label}
                              </option>
                            )
                          )}
                        </select>

                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-neutral-200 hover:bg-white/10">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>이미지 업로드</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const targetId = editingArticle.id;
                              const isExisting = articles.some((a) => a.id === targetId);
                              handleImageFileUpload(
                                e,
                                (url) => applyArticleCoverImage(targetId, url),
                                {
                                  customToast: isExisting
                                    ? '커버 이미지가 업로드되어 즉시 반영되었습니다.'
                                    : '이미지 업로드 완료 · 아래 저장하기를 눌러 게시하세요.',
                                }
                              );
                            }}
                          />
                        </label>

                        {editingArticle.coverImageUrl && (
                          <button
                            type="button"
                            onClick={() => applyArticleCoverImage(editingArticle.id, undefined)}
                            className="rounded-lg border border-white/15 px-3 py-2 text-xs text-neutral-400 hover:text-white"
                          >
                            제거
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-300">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editingArticle.featured}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              featured: e.target.checked,
                            })
                          }
                          className="accent-orange-500"
                        />
                        <span>대표 커버스토리로 고정</span>
                      </label>

                      <select
                        value={editingArticle.status}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            status: e.target.value as '게시됨' | '임시저장',
                          })
                        }
                        className="rounded-md border border-white/15 bg-[#050505] px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="게시됨">게시됨</option>
                        <option value="임시저장">임시저장</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsArticleFormOpen(false);
                          setEditingArticle(null);
                        }}
                        className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-neutral-300"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg px-5 py-2 text-xs font-semibold text-neutral-950"
                        style={{ backgroundColor: config.accentColor }}
                      >
                        저장하기
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* 게시글 목록 테이블 */}
              <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0a0a0d]">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-white/10 text-xs text-neutral-400">
                    <tr>
                      <th className="px-5 py-3.5 font-medium">제목</th>
                      <th className="px-4 py-3.5 font-medium">카테고리</th>
                      <th className="px-4 py-3.5 font-medium">발행일</th>
                      <th className="px-4 py-3.5 font-medium">상태</th>
                      <th className="px-5 py-3.5 text-right font-medium">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredArticles.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-xs text-neutral-500">
                          조건에 맞는 게시글이 없습니다.
                        </td>
                      </tr>
                    ) : (
                      filteredArticles.map((article) => (
                        <tr key={article.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3.5">
                              <AdminThumbnail
                                src={article.coverImageUrl}
                                alt={article.title}
                                accentColor={config.accentColor}
                                className="h-11 w-16"
                              />
                              <div className="min-w-0">
                                <p className="font-medium text-white">{article.title}</p>
                                <p className="mt-0.5 text-xs text-neutral-500">
                                  {article.issueNumber} · {article.author}
                                  {article.featured ? ' · 대표 커버스토리' : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-neutral-300">
                            {article.category}
                          </td>
                          <td className="tabular-nums-strict px-4 py-3.5 text-xs text-neutral-400">
                            {article.publishedAt}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => handleToggleArticleStatus(article.id)}
                              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                                article.status === '게시됨'
                                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                              }`}
                            >
                              {article.status}
                            </button>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <label
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-white/15 px-2.5 text-[11px] text-neutral-300 hover:bg-white/10 hover:text-white"
                                title="커버 이미지 바로 교체"
                              >
                                <Upload className="h-3 w-3" aria-hidden="true" />
                                <span>이미지</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleImageFileUpload(e, (url) =>
                                      applyArticleCoverImage(article.id, url)
                                    )
                                  }
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingArticle(article);
                                  setIsArticleFormOpen(true);
                                }}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-neutral-300 hover:bg-white/10 hover:text-white"
                                aria-label="게시글 수정"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(article.id)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-neutral-400 hover:border-rose-500/40 hover:text-rose-400"
                                aria-label="게시글 삭제"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 3: 9:16 포트폴리오 갤러리 관리
             =============================================================== */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="font-display-editorial text-2xl font-bold text-white">
                    9:16 세로형 포트폴리오 관리
                  </h1>
                  <p className="mt-1 text-sm text-neutral-400">
                    갤러리 섹션에 노출되는 9:16 세로형 아트워크를 추가, 수정, 삭제할 수 있습니다.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openNewPortfolioForm}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-neutral-950"
                  style={{ backgroundColor: config.accentColor }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>새 포트폴리오 추가</span>
                </button>
              </div>

              {isPortfolioFormOpen && editingPortfolio && (
                <form
                  onSubmit={handleSavePortfolio}
                  className="space-y-4 rounded-xl border border-white/20 bg-[#0d0d12] p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="text-base font-bold text-white">
                      {portfolio.some((p) => p.id === editingPortfolio.id)
                        ? '포트폴리오 수정'
                        : '새 포트폴리오 등록'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPortfolioFormOpen(false);
                        setEditingPortfolio(null);
                      }}
                      className="text-xs text-neutral-400 hover:text-white"
                    >
                      닫기
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        프로젝트 제목
                      </label>
                      <input
                        type="text"
                        required
                        value={editingPortfolio.title}
                        onChange={(e) =>
                          setEditingPortfolio({
                            ...editingPortfolio,
                            title: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        클라이언트명
                      </label>
                      <input
                        type="text"
                        required
                        value={editingPortfolio.client}
                        onChange={(e) =>
                          setEditingPortfolio({
                            ...editingPortfolio,
                            client: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        카테고리
                      </label>
                      <select
                        value={editingPortfolio.category}
                        onChange={(e) =>
                          setEditingPortfolio({
                            ...editingPortfolio,
                            category: e.target.value as PortfolioCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      >
                        <option value="물류">물류</option>
                        <option value="식당">식당</option>
                        <option value="스포츠">스포츠</option>
                        <option value="공장">공장</option>
                        <option value="생활">생활</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-400">
                        발행 연도 / 호수
                      </label>
                      <input
                        type="text"
                        value={editingPortfolio.issueOrYear}
                        onChange={(e) =>
                          setEditingPortfolio({
                            ...editingPortfolio,
                            issueOrYear: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      9:16 이미지 선택 또는 직접 업로드
                    </label>
                    <div className="mt-2 flex flex-col gap-3 rounded-lg border border-white/10 bg-[#050505] p-3.5 sm:flex-row sm:items-center">
                      <AdminThumbnail
                        src={editingPortfolio.imageUrl}
                        alt={editingPortfolio.title || '포트폴리오 9:16 썸네일'}
                        accentColor={config.accentColor}
                        className="aspect-[9/16] w-16"
                        label="미지정"
                      />

                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={
                              BUILTIN_IMAGES.some((i) => i.url === editingPortfolio.imageUrl)
                                ? editingPortfolio.imageUrl
                                : ''
                            }
                            onChange={(e) => {
                              if (e.target.value) {
                                applyPortfolioImage(editingPortfolio.id, e.target.value);
                              }
                            }}
                            className="min-w-[180px] flex-1 rounded-lg border border-white/15 bg-[#0a0a0d] px-3 py-2 text-xs text-white"
                          >
                            <option value="">스튜디오 샘플 이미지 선택...</option>
                            {BUILTIN_IMAGES.map((img) => (
                              <option key={img.url} value={img.url}>
                                {img.label}
                              </option>
                            ))}
                          </select>

                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-neutral-200 hover:bg-white/10">
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>이미지 파일 업로드</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const targetId = editingPortfolio.id;
                                const isExisting = portfolio.some((p) => p.id === targetId);
                                handleImageFileUpload(
                                  e,
                                  (url) => applyPortfolioImage(targetId, url),
                                  {
                                    customToast: isExisting
                                      ? '포트폴리오 이미지가 업로드되어 즉시 반영되었습니다.'
                                      : '이미지 업로드 완료 · 아래 저장하기를 눌러 등록하세요.',
                                  }
                                );
                              }}
                            />
                          </label>
                        </div>

                        {/* 빠른 9:16 썸네일 선택 */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {BUILTIN_IMAGES.filter((img) => !img.url.startsWith('editorial-')).map(
                            (img) => {
                              const selected = editingPortfolio.imageUrl === img.url;
                              return (
                                <button
                                  key={img.url}
                                  type="button"
                                  onClick={() =>
                                    applyPortfolioImage(editingPortfolio.id, img.url)
                                  }
                                  title={img.label}
                                  className={`overflow-hidden rounded-md border transition-all ${
                                    selected
                                      ? 'ring-2 ring-white/80 border-white'
                                      : 'border-white/15 opacity-70 hover:opacity-100'
                                  }`}
                                >
                                  <img
                                    src={img.url}
                                    alt={img.label}
                                    referrerPolicy="no-referrer"
                                    className="aspect-[9/16] w-7 object-cover"
                                  />
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      제공 항목 (예: 로고 디자인 · 지면 광고)
                    </label>
                    <input
                      type="text"
                      value={editingPortfolio.deliverables}
                      onChange={(e) =>
                        setEditingPortfolio({
                          ...editingPortfolio,
                          deliverables: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-400">
                      작업 설명
                    </label>
                    <textarea
                      rows={3}
                      value={editingPortfolio.summary}
                      onChange={(e) =>
                        setEditingPortfolio({
                          ...editingPortfolio,
                          summary: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsPortfolioFormOpen(false);
                        setEditingPortfolio(null);
                      }}
                      className="rounded-lg border border-white/15 px-4 py-2 text-xs text-neutral-300"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg px-5 py-2 text-xs font-semibold text-neutral-950"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      저장하기
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0a0a0d] p-5"
                  >
                    <div className="flex items-start gap-4">
                      <AdminThumbnail
                        src={item.imageUrl}
                        alt={item.title}
                        accentColor={config.accentColor}
                        className="aspect-[9/16] w-20"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                          <span style={{ color: config.accentColor }}>{item.category}</span>
                          <span className="tabular-nums-strict truncate">{item.issueOrYear}</span>
                        </div>
                        <h3 className="mt-1.5 font-bold text-white">{item.title}</h3>
                        <p className="mt-1 text-xs text-neutral-400">{item.client}</p>
                        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-neutral-300">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                      <span className="truncate text-neutral-500">{item.deliverables}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPortfolio(item);
                            setIsPortfolioFormOpen(true);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-neutral-300 hover:bg-white/10"
                          aria-label="포트폴리오 수정"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePortfolio(item.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-neutral-400 hover:border-rose-500/40 hover:text-rose-400"
                          aria-label="포트폴리오 삭제"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 4: 서비스 패키지 · 연락처 · 소셜 미디어 편집
             =============================================================== */}
          {activeTab === 'services' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display-editorial text-2xl font-bold text-white">
                  서비스 패키지 &amp; 연락처 · 소셜 미디어 연동
                </h1>
                <p className="mt-1 text-sm text-neutral-400">
                  디자인 &amp; 인쇄 패키지 정보와 스튜디오 연락처, 공식 소셜 채널 링크를 수정합니다.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="space-y-3 rounded-xl border border-white/10 bg-[#0a0a0d] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="tabular-nums-strict text-xs font-bold"
                        style={{ color: config.accentColor }}
                      >
                        {srv.numberLabel} {srv.subtitle}
                      </span>
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400">패키지 제목</label>
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) =>
                          handleServiceFieldChange(srv.id, 'title', e.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400">설명</label>
                      <textarea
                        rows={2}
                        value={srv.description}
                        onChange={(e) =>
                          handleServiceFieldChange(srv.id, 'description', e.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    {/* 패키지 포함 항목 (체크리스트) 실시간 편집 */}
                    <div className="border-t border-white/10 pt-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs text-neutral-400">
                          포함 항목 (체크리스트)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            handleServiceFieldChange(srv.id, 'deliverables', [
                              ...srv.deliverables,
                              '새 포함 항목',
                            ])
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:bg-white/10"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>항목 추가</span>
                        </button>
                      </div>
                      <div className="mt-2 space-y-2">
                        {srv.deliverables.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Check
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: config.accentColor }}
                              aria-hidden="true"
                            />
                            <input
                              type="text"
                              value={item}
                              placeholder="포함 항목 내용을 입력하세요"
                              onChange={(e) => {
                                const next = srv.deliverables.map((d, i) =>
                                  i === idx ? e.target.value : d
                                );
                                handleServiceFieldChange(srv.id, 'deliverables', next);
                              }}
                              className="w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-1.5 text-xs text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = srv.deliverables.filter((_, i) => i !== idx);
                                handleServiceFieldChange(srv.id, 'deliverables', next);
                              }}
                              disabled={srv.deliverables.length <= 1}
                              title={
                                srv.deliverables.length <= 1
                                  ? '최소 1개 이상의 항목이 필요합니다'
                                  : '항목 삭제'
                              }
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 text-neutral-400 hover:border-rose-500/40 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label="포함 항목 삭제"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="space-y-4 rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                  <h2 className="text-base font-bold text-white">스튜디오 연락처 정보</h2>
                  <div>
                    <label className="block text-xs text-neutral-400">대표 전화번호</label>
                    <input
                      type="text"
                      value={config.contact.phone}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          contact: { ...config.contact, phone: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">대표 이메일</label>
                    <input
                      type="email"
                      value={config.contact.email}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          contact: { ...config.contact, email: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">서울 오피스 주소</label>
                    <input
                      type="text"
                      value={config.contact.seoulOffice}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          contact: { ...config.contact, seoulOffice: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">이우 지국 주소</label>
                    <input
                      type="text"
                      value={config.contact.yiwuOffice}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          contact: { ...config.contact, yiwuOffice: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                </section>

                <section className="space-y-4 rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                  <h2 className="text-base font-bold text-white">소셜 미디어 연동 링크</h2>
                  <div>
                    <label className="block text-xs text-neutral-400">Instagram URL</label>
                    <input
                      type="url"
                      value={config.social.instagram}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          social: { ...config.social, instagram: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">YouTube URL</label>
                    <input
                      type="url"
                      value={config.social.youtube}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          social: { ...config.social, youtube: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400">네이버 블로그 URL</label>
                    <input
                      type="url"
                      value={config.social.naverBlog}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          social: { ...config.social, naverBlog: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-neutral-400">카카오톡 채널 URL</label>
                      <input
                        type="url"
                        value={config.social.kakaoChannel}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...config,
                            social: { ...config.social, kakaoChannel: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400">WeChat 공식 ID</label>
                      <input
                        type="text"
                        value={config.social.wechatId}
                        onChange={(e) =>
                          onUpdateConfig({
                            ...config,
                            social: { ...config.social, wechatId: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#050505] px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 5: SEO & 소셜 공유 최적화 도구
             =============================================================== */}
          {activeTab === 'seo' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display-editorial text-2xl font-bold text-white">
                  SEO 검색엔진 &amp; 소셜 공유 메타데이터 관리
                </h1>
                <p className="mt-1 text-sm text-neutral-400">
                  구글·네이버 검색 결과와 카카오톡/SNS 링크 미리보기 카드에 노출되는 제목과 설명을 실시간으로 최적화합니다.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
                <div className="space-y-5 rounded-xl border border-white/10 bg-[#0a0a0d] p-6 xl:col-span-7">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-medium text-neutral-300">
                        페이지 제목 (&lt;title&gt; &amp; og:title)
                      </label>
                      <span className="tabular-nums-strict text-neutral-400">
                        {config.seo.title.length}자 (권장 30~60자)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={config.seo.title}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          seo: { ...config.seo, title: e.target.value },
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-medium text-neutral-300">
                        메타 설명 (Meta Description)
                      </label>
                      <span className="tabular-nums-strict text-neutral-400">
                        {config.seo.description.length}자 (권장 80~160자)
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={config.seo.description}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          seo: { ...config.seo, description: e.target.value },
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-300">
                      핵심 검색 키워드 (쉼표로 구분)
                    </label>
                    <input
                      type="text"
                      value={config.seo.keywords}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          seo: { ...config.seo, keywords: e.target.value },
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-300">
                      OpenGraph 사이트명 (og:site_name)
                    </label>
                    <input
                      type="text"
                      value={config.seo.ogSiteName}
                      onChange={(e) =>
                        onUpdateConfig({
                          ...config,
                          seo: { ...config.seo, ogSiteName: e.target.value },
                        })
                      }
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* 실시간 검색 결과 & 소셜 공유 카드 프리뷰 */}
                <div className="space-y-6 xl:col-span-5">
                  <div className="rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                    <p className="text-xs font-medium text-neutral-400">
                      구글 / 네이버 검색 스니펫 미리보기
                    </p>
                    <div className="mt-4 rounded-lg border border-white/10 bg-[#050505] p-4">
                      <p className="text-xs text-neutral-400">
                        {config.seo.ogSiteName} · https://monthlynihao.com
                      </p>
                      <p className="mt-1 text-base font-medium text-sky-400">
                        {config.seo.title || '제목을 입력하세요'}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                        {config.seo.description || '메타 설명을 입력하세요.'}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0a0a0d] p-6">
                    <p className="text-xs font-medium text-neutral-400">
                      카카오톡 / SNS 공유 카드 미리보기
                    </p>
                    <div className="mt-4 overflow-hidden rounded-lg border border-white/15 bg-[#050505]">
                      <div className="h-32 w-full overflow-hidden bg-neutral-900">
                        <AdminThumbnail
                          src={config.heroImageUrl}
                          alt="OG 공유 이미지 미리보기"
                          accentColor={config.accentColor}
                          className="h-full w-full rounded-none border-0"
                          label="공유 이미지 없음"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] text-neutral-500">{config.seo.ogSiteName}</p>
                        <p className="mt-1 text-sm font-bold text-white">
                          {config.seo.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                          {config.seo.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 6: 문의 접수함
             =============================================================== */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display-editorial text-2xl font-bold text-white">
                  광고 · 제작 문의 접수함
                </h1>
                <p className="mt-1 text-sm text-neutral-400">
                  사용자 페이지 문의하기 폼을 통해 접수된 리드 내역입니다.
                </p>
              </div>

              {inquiries.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#0a0a0d] p-12 text-center text-sm text-neutral-400">
                  아직 접수된 문의 내역이 없습니다.
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-white/10 bg-[#0a0a0d] p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                            <span style={{ color: config.accentColor }}>
                              {inq.serviceInterest}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{inq.budgetRange}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums-strict">{inq.createdAt}</span>
                          </div>
                          <h3 className="mt-1.5 text-base font-bold text-white">
                            {inq.companyOrName}
                          </h3>
                          <p className="mt-1 text-xs text-neutral-400">
                            연락처: {inq.contactInfo} · 이메일: {inq.email}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleInquiryStatus(inq.id)}
                            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                              inq.status === '상담 완료'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            }`}
                          >
                            {inq.status}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-neutral-400 hover:border-rose-500/40 hover:text-rose-400"
                            aria-label="문의 삭제"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-neutral-200">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
