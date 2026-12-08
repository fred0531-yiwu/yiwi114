import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  INITIAL_ARTICLES,
  INITIAL_PORTFOLIO,
  INITIAL_SITE_CONFIG,
} from '../data/initialData';
import {
  InquiryItem,
  MagazineArticle,
  PortfolioCategory,
  PortfolioItem,
  ServicePackage,
  SiteConfig,
} from '../types/cms';
import {
  ensureValidImageForFirestore,
  MAX_IMAGE_DATA_CHARS,
  MAX_LOGO_DATA_CHARS,
  sanitizeLoadedImageUrl,
} from '../utils/imageUtils';

const INITIAL_ARTICLE_IMAGE_MAP = new Map(
  INITIAL_ARTICLES.map((a) => [a.id, a.coverImageUrl || ''])
);
const INITIAL_PORTFOLIO_IMAGE_MAP = new Map(
  INITIAL_PORTFOLIO.map((p) => [p.id, p.imageUrl || ''])
);

const VALID_PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  '물류',
  '식당',
  '스포츠',
  '공장',
  '생활',
  '기타',
];

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeId(id: string, fallbackPrefix: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  if (cleaned && ID_REGEX.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val : fallback;
  return s.slice(0, maxLen);
}

/** SiteConfig 직렬화 및 firebase-blueprint.json 경계 준수 */
async function buildSiteConfigPayload(config: SiteConfig, uid: string, isCreate: boolean) {
  const safeMetrics = (config.heroMetrics || []).slice(0, 8).map((m, idx) => ({
    id: clampStr(m.id || `hm-${idx + 1}`, 64, `hm-${idx + 1}`),
    value: clampStr(m.value, 60, '-'),
    label: clampStr(m.label, 120, '지표'),
    description: clampStr(m.description, 200, ''),
    highlightAccent: Boolean(m.highlightAccent),
  }));

  if (safeMetrics.length === 0) {
    safeMetrics.push({
      id: 'hm-1',
      value: '140+',
      label: '누적 광고 · 브랜딩 파트너',
      description: '서울·이우 B2B 및 소비재 기업',
      highlightAccent: true,
    });
  }

  const [safeLogoImageUrl, safeHeroImageUrl] = await Promise.all([
    ensureValidImageForFirestore(config.logoImageUrl, MAX_LOGO_DATA_CHARS, true),
    ensureValidImageForFirestore(config.heroImageUrl, MAX_IMAGE_DATA_CHARS, false),
  ]);

  const base: Record<string, unknown> = {
    brandName: clampStr(config.brandName.trim() || '월간니하오', 100, '월간니하오'),
    logoImageUrl: safeLogoImageUrl,
    brandTagline: clampStr(config.brandTagline, 200),
    heroKicker: clampStr(config.heroKicker, 200),
    heroTitle: clampStr(config.heroTitle.trim() || '월간니하오', 300, '월간니하오'),
    heroSubtitle: clampStr(config.heroSubtitle, 1000),
    heroPrimaryCta: clampStr(config.heroPrimaryCta.trim() || '문의하기', 80, '문의하기'),
    heroSecondaryCta: clampStr(config.heroSecondaryCta.trim() || '포트폴리오', 80, '포트폴리오'),
    heroImageUrl: safeHeroImageUrl,
    heroBannerCaptionLeft: clampStr(config.heroBannerCaptionLeft ?? '', 200),
    heroBannerCaptionRight: clampStr(config.heroBannerCaptionRight ?? '', 200),
    heroPurpleGradientOpacity: Math.min(100, Math.max(0, Number(config.heroPurpleGradientOpacity) || 0)),
    backgroundColor: clampStr(config.backgroundColor || '#050505', 30, '#050505'),
    accentColor: clampStr(config.accentColor || '#f97316', 30, '#f97316'),
    fontPreset: ['editorial-sans', 'luxury-serif', 'modern-grotesk', 'clean-ibm'].includes(
      config.fontPreset
    )
      ? config.fontPreset
      : 'editorial-sans',
    latestIssueLabel: clampStr(config.latestIssueLabel, 120),
    heroMetrics: safeMetrics,
    seo: {
      title: clampStr(config.seo?.title, 200),
      description: clampStr(config.seo?.description, 600),
      keywords: clampStr(config.seo?.keywords, 400),
      ogSiteName: clampStr(config.seo?.ogSiteName, 100),
    },
    contact: {
      phone: clampStr(config.contact?.phone, 100),
      email: clampStr(config.contact?.email, 200),
      seoulOffice: clampStr(config.contact?.seoulOffice, 250),
      yiwuOffice: clampStr(config.contact?.yiwuOffice, 250),
      businessHours: clampStr(config.contact?.businessHours, 200),
    },
    social: {
      instagram: clampStr(config.social?.instagram, 300),
      youtube: clampStr(config.social?.youtube, 300),
      naverBlog: clampStr(config.social?.naverBlog, 300),
      kakaoChannel: clampStr(config.social?.kakaoChannel, 300),
      wechatId: clampStr(config.social?.wechatId, 100),
    },
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    base.createdAt = serverTimestamp();
  }
  return base;
}

async function buildArticlePayload(
  article: MagazineArticle,
  sortOrder: number,
  uid: string,
  isCreate: boolean
) {
  const safeId = sanitizeId(article.id, 'art');
  const base: Record<string, unknown> = {
    title: clampStr(article.title.trim() || '제목 없음', 300, '제목 없음'),
    category: article.category,
    issueNumber: clampStr(article.issueNumber, 100),
    publishedAt: clampStr(article.publishedAt, 60),
    author: clampStr(article.author, 100),
    readTime: clampStr(article.readTime, 40),
    summary: clampStr(article.summary, 1000),
    content: clampStr(article.content, 20000),
    featured: Boolean(article.featured),
    status: article.status,
    sortOrder,
    updatedAt: serverTimestamp(),
  };

  if (article.coverImageUrl) {
    base.coverImageUrl = await ensureValidImageForFirestore(
      article.coverImageUrl,
      MAX_IMAGE_DATA_CHARS,
      false
    );
  } else if (!isCreate) {
    base.coverImageUrl = deleteField();
  }

  if (isCreate) {
    base.id = safeId;
    base.authorUid = uid;
    base.createdAt = serverTimestamp();
  }
  return { safeId, payload: base };
}

async function buildPortfolioPayload(
  item: PortfolioItem,
  sortOrder: number,
  uid: string,
  isCreate: boolean
) {
  const safeId = sanitizeId(item.id, 'pf');
  const safeCategory: PortfolioCategory = VALID_PORTFOLIO_CATEGORIES.includes(item.category)
    ? item.category
    : '기타';

  const safeImageUrl = await ensureValidImageForFirestore(
    item.imageUrl,
    MAX_IMAGE_DATA_CHARS,
    false
  );

  const base: Record<string, unknown> = {
    title: clampStr(item.title.trim() || '프로젝트', 200, '프로젝트'),
    client: clampStr(item.client.trim() || '클라이언트', 150, '클라이언트'),
    category: safeCategory,
    issueOrYear: clampStr(item.issueOrYear, 100),
    imageUrl: safeImageUrl,
    summary: clampStr(item.summary, 2000),
    deliverables: clampStr(item.deliverables, 300),
    sortOrder,
    updatedAt: serverTimestamp(),
  };

  if (item.fallbackTone) {
    base.fallbackTone = item.fallbackTone;
  }

  if (isCreate) {
    base.id = safeId;
    base.authorUid = uid;
    base.createdAt = serverTimestamp();
  }
  return { safeId, payload: base };
}

function buildServicePayload(srv: ServicePackage, sortOrder: number, isCreate: boolean) {
  const safeId = sanitizeId(srv.id, 'srv');
  const deliverables = (srv.deliverables || [])
    .map((d) => clampStr(d, 200))
    .slice(0, 12);
  if (deliverables.length === 0) {
    deliverables.push('기본 제공 항목');
  }

  const base: Record<string, unknown> = {
    numberLabel: clampStr(srv.numberLabel || '01.', 20, '01.'),
    iconName: srv.iconName,
    title: clampStr(srv.title.trim() || '서비스 패키지', 200, '서비스 패키지'),
    subtitle: clampStr(srv.subtitle, 200),
    description: clampStr(srv.description, 1000),
    deliverables,
    startingPrice: clampStr(srv.startingPrice, 80),
    duration: clampStr(srv.duration, 80),
    sortOrder,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    base.id = safeId;
    base.createdAt = serverTimestamp();
  }
  return { safeId, payload: base };
}

export interface RemoteCmsSnapshot {
  hasRemoteConfig: boolean;
  config: SiteConfig | null;
  articles: MagazineArticle[];
  portfolio: PortfolioItem[];
  services: ServicePackage[];
  inquiries: InquiryItem[];
  persistedArticleIds: Set<string>;
  persistedPortfolioIds: Set<string>;
  persistedServiceIds: Set<string>;
}

/**
 * 공개 방문자 또는 관리자를 위해 Firestore 데이터를 1회 조회합니다.
 */
export async function fetchCmsFromFirestore(isAdmin: boolean): Promise<RemoteCmsSnapshot> {
  let hasRemoteConfig = false;
  let config: SiteConfig | null = null;

  try {
    const configSnap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (configSnap.exists()) {
      hasRemoteConfig = true;
      const data = configSnap.data();
      config = {
        brandName: data.brandName,
        logoImageUrl: sanitizeLoadedImageUrl(
          data.logoImageUrl,
          INITIAL_SITE_CONFIG.logoImageUrl
        ),
        brandTagline: data.brandTagline,
        heroKicker: data.heroKicker,
        heroTitle: data.heroTitle,
        heroSubtitle: data.heroSubtitle,
        heroPrimaryCta: data.heroPrimaryCta,
        heroSecondaryCta: data.heroSecondaryCta,
        heroImageUrl: sanitizeLoadedImageUrl(
          data.heroImageUrl,
          INITIAL_SITE_CONFIG.heroImageUrl
        ),
        heroBannerCaptionLeft: data.heroBannerCaptionLeft,
        heroBannerCaptionRight: data.heroBannerCaptionRight,
        heroPurpleGradientOpacity: data.heroPurpleGradientOpacity,
        backgroundColor: data.backgroundColor,
        accentColor: data.accentColor,
        fontPreset: data.fontPreset,
        latestIssueLabel: data.latestIssueLabel,
        heroMetrics: data.heroMetrics,
        seo: data.seo,
        contact: data.contact,
        social: data.social,
      } as SiteConfig;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteConfig/main');
  }

  let articles: MagazineArticle[] = [];
  const persistedArticleIds = new Set<string>();
  try {
    const articlesQuery = isAdmin
      ? query(collection(db, 'articles'), limit(50))
      : query(collection(db, 'articles'), where('status', '==', '게시됨'), limit(50));
    const snap = await getDocs(articlesQuery);
    const docsWithOrder = snap.docs.map((d) => {
      persistedArticleIds.add(d.id);
      const data = d.data();
      const itemId = data.id || d.id;
      return {
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
        item: {
          id: itemId,
          title: data.title,
          category: data.category,
          issueNumber: data.issueNumber,
          publishedAt: data.publishedAt,
          author: data.author,
          readTime: data.readTime,
          summary: data.summary,
          content: data.content,
          coverImageUrl: sanitizeLoadedImageUrl(
            data.coverImageUrl,
            INITIAL_ARTICLE_IMAGE_MAP.get(itemId) || ''
          ) || undefined,
          featured: Boolean(data.featured),
          status: data.status,
        } as MagazineArticle,
      };
    });
    docsWithOrder.sort((a, b) => a.sortOrder - b.sortOrder);
    articles = docsWithOrder.map((x) => x.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'articles');
  }

  let portfolio: PortfolioItem[] = [];
  const persistedPortfolioIds = new Set<string>();
  try {
    const portfolioQuery = isAdmin
      ? query(collection(db, 'portfolio'), limit(50))
      : query(
          collection(db, 'portfolio'),
          where('sortOrder', '>=', 0),
          limit(50)
        );
    const snap = await getDocs(portfolioQuery);
    const docsWithOrder = snap.docs.map((d) => {
      persistedPortfolioIds.add(d.id);
      const data = d.data();
      const itemId = data.id || d.id;
      return {
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
        item: {
          id: itemId,
          title: data.title,
          client: data.client,
          category: VALID_PORTFOLIO_CATEGORIES.includes(data.category) ? data.category : '기타',
          issueOrYear: data.issueOrYear,
          imageUrl: sanitizeLoadedImageUrl(
            data.imageUrl,
            INITIAL_PORTFOLIO_IMAGE_MAP.get(itemId) || ''
          ),
          summary: data.summary,
          deliverables: data.deliverables,
          fallbackTone: data.fallbackTone,
        } as PortfolioItem,
      };
    });
    docsWithOrder.sort((a, b) => a.sortOrder - b.sortOrder);
    portfolio = docsWithOrder.map((x) => x.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'portfolio');
  }

  let services: ServicePackage[] = [];
  const persistedServiceIds = new Set<string>();
  try {
    const servicesQuery = isAdmin
      ? query(collection(db, 'services'), limit(20))
      : query(
          collection(db, 'services'),
          where('sortOrder', '>=', 0),
          limit(20)
        );
    const snap = await getDocs(servicesQuery);
    const docsWithOrder = snap.docs.map((d) => {
      persistedServiceIds.add(d.id);
      const data = d.data();
      return {
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 999,
        item: {
          id: data.id || d.id,
          numberLabel: data.numberLabel,
          iconName: data.iconName,
          title: data.title,
          subtitle: data.subtitle,
          description: data.description,
          deliverables: Array.isArray(data.deliverables) ? data.deliverables : [],
          startingPrice: data.startingPrice || '',
          duration: data.duration || '',
        } as ServicePackage,
      };
    });
    docsWithOrder.sort((a, b) => a.sortOrder - b.sortOrder);
    services = docsWithOrder.map((x) => x.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }

  let inquiries: InquiryItem[] = [];
  if (isAdmin) {
    try {
      const snap = await getDocs(query(collection(db, 'inquiries'), limit(50)));
      const docsWithTime = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
        return {
          ts,
          item: {
            id: data.id || d.id,
            companyOrName: data.companyOrName,
            contactInfo: data.contactInfo,
            email: data.email,
            serviceInterest: data.serviceInterest,
            budgetRange: data.budgetRange,
            message: data.message,
            createdAt: data.createdAtLabel || '',
            status: data.status,
          } as InquiryItem,
        };
      });
      docsWithTime.sort((a, b) => b.ts - a.ts);
      inquiries = docsWithTime.map((x) => x.item);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'inquiries');
    }
  }

  return {
    hasRemoteConfig,
    config,
    articles,
    portfolio,
    services,
    inquiries,
    persistedArticleIds,
    persistedPortfolioIds,
    persistedServiceIds,
  };
}

/**
 * 사이트 전역 설정(siteConfig/main)을 저장(생성 또는 업데이트)합니다.
 */
export async function saveSiteConfigToFirestore(
  config: SiteConfig,
  existsInFirestore: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 인증이 필요합니다.');
  const path = 'siteConfig/main';
  const ref = doc(db, 'siteConfig', 'main');
  try {
    const payload = await buildSiteConfigPayload(config, uid, !existsInFirestore);
    if (existsInFirestore) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

/**
 * 단일 게시글 저장 (생성 또는 업데이트)
 */
export async function saveArticleToFirestore(
  article: MagazineArticle,
  sortOrder: number,
  existsInFirestore: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 인증이 필요합니다.');
  const { safeId, payload } = await buildArticlePayload(
    article,
    sortOrder,
    uid,
    !existsInFirestore
  );
  const path = `articles/${safeId}`;
  try {
    if (existsInFirestore) {
      await updateDoc(doc(db, 'articles', safeId), payload);
    } else {
      await setDoc(doc(db, 'articles', safeId), payload);
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      existsInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function toggleArticleStatusInFirestore(
  articleId: string,
  status: '게시됨' | '임시저장'
): Promise<void> {
  const safeId = sanitizeId(articleId, 'art');
  const path = `articles/${safeId}`;
  try {
    await updateDoc(doc(db, 'articles', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateArticleCoverInFirestore(
  articleId: string,
  coverImageUrl: string | undefined
): Promise<void> {
  const safeId = sanitizeId(articleId, 'art');
  const path = `articles/${safeId}`;
  try {
    const safeCover = coverImageUrl
      ? await ensureValidImageForFirestore(coverImageUrl, MAX_IMAGE_DATA_CHARS, false)
      : undefined;
    await updateDoc(doc(db, 'articles', safeId), {
      coverImageUrl: safeCover || deleteField(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteArticleFromFirestore(articleId: string): Promise<void> {
  const safeId = sanitizeId(articleId, 'art');
  const path = `articles/${safeId}`;
  try {
    await deleteDoc(doc(db, 'articles', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * 단일 포트폴리오 저장 (생성 또는 업데이트)
 */
export async function savePortfolioToFirestore(
  item: PortfolioItem,
  sortOrder: number,
  existsInFirestore: boolean
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 인증이 필요합니다.');
  const { safeId, payload } = await buildPortfolioPayload(
    item,
    sortOrder,
    uid,
    !existsInFirestore
  );
  const path = `portfolio/${safeId}`;
  try {
    if (existsInFirestore) {
      await updateDoc(doc(db, 'portfolio', safeId), payload);
    } else {
      await setDoc(doc(db, 'portfolio', safeId), payload);
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(
      error,
      existsInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function updatePortfolioImageInFirestore(
  portfolioId: string,
  imageUrl: string
): Promise<void> {
  const safeId = sanitizeId(portfolioId, 'pf');
  const path = `portfolio/${safeId}`;
  try {
    const safeImage = await ensureValidImageForFirestore(imageUrl, MAX_IMAGE_DATA_CHARS, false);
    await updateDoc(doc(db, 'portfolio', safeId), {
      imageUrl: safeImage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePortfolioFromFirestore(portfolioId: string): Promise<void> {
  const safeId = sanitizeId(portfolioId, 'pf');
  const path = `portfolio/${safeId}`;
  try {
    await deleteDoc(doc(db, 'portfolio', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * 서비스 패키지 목록 일괄 저장
 */
export async function saveServicesToFirestore(
  services: ServicePackage[],
  persistedIds: Set<string>
): Promise<Set<string>> {
  const batch = writeBatch(db);
  const nextIds = new Set(persistedIds);
  services.forEach((srv, idx) => {
    const exists = persistedIds.has(srv.id);
    const { safeId, payload } = buildServicePayload(srv, idx, !exists);
    const ref = doc(db, 'services', safeId);
    if (exists) {
      batch.update(ref, payload);
    } else {
      batch.set(ref, payload);
      nextIds.add(safeId);
    }
  });

  try {
    await batch.commit();
    return nextIds;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'services');
  }
}

/**
 * 공개 문의 접수 (방문자 누구나 생성 가능)
 */
export async function createInquiryInFirestore(
  payload: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>
): Promise<InquiryItem> {
  const now = new Date();
  const formattedDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
    2,
    '0'
  )}:${String(now.getMinutes()).padStart(2, '0')}`;
  const safeId = `inq-${Date.now()}`;
  const emailTrimmed = clampStr(payload.email.trim(), 200);
  if (!EMAIL_REGEX.test(emailTrimmed)) {
    throw new Error('올바른 이메일 주소 형식이 아닙니다.');
  }

  const docData = {
    id: safeId,
    companyOrName: clampStr(payload.companyOrName.trim(), 150, '고객'),
    contactInfo: clampStr(payload.contactInfo.trim(), 100, '-'),
    email: emailTrimmed,
    serviceInterest: clampStr(payload.serviceInterest.trim(), 200, '기타'),
    budgetRange: clampStr(payload.budgetRange.trim(), 100, '협의'),
    message: clampStr(payload.message.trim(), 5000, '-'),
    createdAtLabel: formattedDate,
    status: '답변 대기' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', safeId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${safeId}`);
  }

  return {
    id: safeId,
    companyOrName: docData.companyOrName,
    contactInfo: docData.contactInfo,
    email: docData.email,
    serviceInterest: docData.serviceInterest,
    budgetRange: docData.budgetRange,
    message: docData.message,
    createdAt: formattedDate,
    status: '답변 대기',
  };
}

export async function toggleInquiryStatusInFirestore(
  inquiryId: string,
  status: '답변 대기' | '상담 완료'
): Promise<void> {
  const safeId = sanitizeId(inquiryId, 'inq');
  const path = `inquiries/${safeId}`;
  try {
    await updateDoc(doc(db, 'inquiries', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryFromFirestore(inquiryId: string): Promise<void> {
  const safeId = sanitizeId(inquiryId, 'inq');
  const path = `inquiries/${safeId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * 전체 CMS 데이터(설정, 게시글, 포트폴리오, 서비스)를 Firestore에 명시적으로 일괄 동기화/초기화합니다.
 * - 기존에 Firestore에 있었지만 대상 목록에 없는 항목은 삭제합니다(초기화 시).
 */
export async function syncAllCmsToFirestore(params: {
  config: SiteConfig;
  articles: MagazineArticle[];
  portfolio: PortfolioItem[];
  services: ServicePackage[];
  existingRemoteConfig: boolean;
  persistedArticleIds: Set<string>;
  persistedPortfolioIds: Set<string>;
  persistedServiceIds: Set<string>;
  deleteRemovedDocs?: boolean;
}): Promise<{
  persistedArticleIds: Set<string>;
  persistedPortfolioIds: Set<string>;
  persistedServiceIds: Set<string>;
}> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 인증이 필요합니다.');

  const batch = writeBatch(db);

  // 1. SiteConfig (이미지 재압축 포함)
  const configRef = doc(db, 'siteConfig', 'main');
  const configPayload = await buildSiteConfigPayload(
    params.config,
    uid,
    !params.existingRemoteConfig
  );
  if (params.existingRemoteConfig) {
    batch.update(configRef, configPayload);
  } else {
    batch.set(configRef, configPayload);
  }

  // 2. Articles
  const nextArticleIds = new Set<string>();
  const builtArticles = await Promise.all(
    params.articles.map(async (article, idx) => {
      const exists = params.persistedArticleIds.has(article.id);
      const built = await buildArticlePayload(article, idx, uid, !exists);
      return { exists, ...built };
    })
  );
  builtArticles.forEach(({ exists, safeId, payload }) => {
    const ref = doc(db, 'articles', safeId);
    if (exists) {
      batch.update(ref, payload);
    } else {
      batch.set(ref, payload);
    }
    nextArticleIds.add(safeId);
  });
  if (params.deleteRemovedDocs) {
    params.persistedArticleIds.forEach((oldId) => {
      if (!nextArticleIds.has(oldId)) {
        batch.delete(doc(db, 'articles', oldId));
      }
    });
  }

  // 3. Portfolio
  const nextPortfolioIds = new Set<string>();
  const builtPortfolio = await Promise.all(
    params.portfolio.map(async (item, idx) => {
      const exists = params.persistedPortfolioIds.has(item.id);
      const built = await buildPortfolioPayload(item, idx, uid, !exists);
      return { exists, ...built };
    })
  );
  builtPortfolio.forEach(({ exists, safeId, payload }) => {
    const ref = doc(db, 'portfolio', safeId);
    if (exists) {
      batch.update(ref, payload);
    } else {
      batch.set(ref, payload);
    }
    nextPortfolioIds.add(safeId);
  });
  if (params.deleteRemovedDocs) {
    params.persistedPortfolioIds.forEach((oldId) => {
      if (!nextPortfolioIds.has(oldId)) {
        batch.delete(doc(db, 'portfolio', oldId));
      }
    });
  }

  // 4. Services
  const nextServiceIds = new Set<string>();
  params.services.forEach((srv, idx) => {
    const exists = params.persistedServiceIds.has(srv.id);
    const { safeId, payload } = buildServicePayload(srv, idx, !exists);
    const ref = doc(db, 'services', safeId);
    if (exists) {
      batch.update(ref, payload);
    } else {
      batch.set(ref, payload);
    }
    nextServiceIds.add(safeId);
  });
  if (params.deleteRemovedDocs) {
    params.persistedServiceIds.forEach((oldId) => {
      if (!nextServiceIds.has(oldId)) {
        batch.delete(doc(db, 'services', oldId));
      }
    });
  }

  try {
    await batch.commit();
    return {
      persistedArticleIds: nextArticleIds,
      persistedPortfolioIds: nextPortfolioIds,
      persistedServiceIds: nextServiceIds,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_sync');
  }
}
