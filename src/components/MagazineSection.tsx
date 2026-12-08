import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Compass, Expand, X } from 'lucide-react';
import { MagazineArticle } from '../types/cms';

interface MagazineSectionProps {
  articles: MagazineArticle[];
  accentColor: string;
  latestIssueLabel: string;
}

/**
 * ============================================================================
 * 게시글 상세 읽기 모달 (커버스토리용)
 * ============================================================================
 */
const ArticleReaderModal: React.FC<{
  article: MagazineArticle | null;
  accentColor: string;
  onClose: () => void;
}> = ({ article, accentColor, onClose }) => {
  const [imgError, setImgError] = useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [article?.id, article?.coverImageUrl]);

  if (!article) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/15 bg-[#0c0c10] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              <span className="font-semibold" style={{ color: accentColor }}>
                {article.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.issueNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums-strict">{article.publishedAt}</span>
            </div>
            <h3
              id="article-modal-title"
              className="font-display-editorial mt-2.5 text-xl font-bold leading-snug text-white sm:text-2xl"
            >
              {article.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="기사 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {article.coverImageUrl && !imgError && (
          <div className="mt-6 overflow-hidden rounded-lg border border-white/10">
            <img
              src={article.coverImageUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="max-h-[320px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-6 space-y-4 text-sm leading-7 text-neutral-200 sm:text-base">
          {article.content.split('\n\n').map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-neutral-400">
          <span>
            작성자: {article.author} · {article.readTime}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-xs font-semibold text-neutral-950"
            style={{ backgroundColor: accentColor }}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 1. 월간 매거진 & 에디토리얼 커버스토리 섹션 (#magazine)
 * ============================================================================
 */
export const MagazineSection: React.FC<MagazineSectionProps> = ({
  articles,
  accentColor,
  latestIssueLabel,
}) => {
  const [selectedArticle, setSelectedArticle] = useState<MagazineArticle | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // 게시됨 상태인 글만 사용자 페이지에 노출
  const publishedArticles = useMemo(
    () => articles.filter((item) => item.status === '게시됨'),
    [articles]
  );

  // 대표 커버스토리 선정 (featured 우선, 없으면 첫 번째 게시글)
  const featuredArticle = useMemo(
    () => publishedArticles.find((a) => a.featured) || publishedArticles[0] || null,
    [publishedArticles]
  );

  return (
    <>
      <section id="magazine" className="border-b border-white/10 py-20 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          {/* 섹션 헤더 */}
          <div className="border-b border-white/10 pb-8">
            <p className="text-xs font-medium tracking-wider text-neutral-400">
              <span>MAGAZINE ARCHIVE</span>
              <span className="mx-2 text-neutral-600" aria-hidden="true">
                /
              </span>
              <span style={{ color: accentColor }}>{latestIssueLabel}</span>
            </p>
            <h2 className="font-display-editorial mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              월간 매거진 &amp; 에디토리얼
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              한중 무역 트렌드부터 프리미엄 지면 광고 인사이트, 현지 생활 리포트까지 매달 엄선된 콘텐츠를 발행합니다.
            </p>
          </div>

          {/* 커버스토리 스포트라이트 */}
          {featuredArticle && (
            <article className="mt-10 grid grid-cols-1 items-stretch gap-8 overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0f] lg:grid-cols-12">
              <div className="lg:col-span-5">
                {featuredArticle.coverImageUrl &&
                !failedImages[`${featuredArticle.id}::${featuredArticle.coverImageUrl}`] ? (
                  <img
                    src={featuredArticle.coverImageUrl}
                    alt={featuredArticle.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [`${featuredArticle.id}::${featuredArticle.coverImageUrl}`]: true,
                      }))
                    }
                    className="h-full min-h-[280px] w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-neutral-900 p-8 text-center">
                    <BookOpen className="mb-3 h-8 w-8 text-neutral-500" aria-hidden="true" />
                    <span className="text-xs text-neutral-400">{featuredArticle.issueNumber}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                    <span className="font-semibold" style={{ color: accentColor }}>
                      {featuredArticle.issueNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums-strict">{featuredArticle.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.readTime}</span>
                  </div>

                  <h3 className="font-display-editorial mt-4 text-2xl font-bold leading-snug text-white sm:text-3xl">
                    {featuredArticle.title}
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                    {featuredArticle.summary}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                  <span className="text-xs text-neutral-400">작성 · {featuredArticle.author}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(featuredArticle)}
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-80"
                    style={{ color: accentColor }}
                  >
                    <span>커버스토리 전문 읽기</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>

      <ArticleReaderModal
        article={selectedArticle}
        accentColor={accentColor}
        onClose={() => setSelectedArticle(null)}
      />
    </>
  );
};

/**
 * ============================================================================
 * 2. 편한 이우생활 가이드 — 16:9 포트폴리오 쇼케이스 형식 (#yiwu-life)
 * - 16:9 와이드스크린 포트폴리오 그리드와 클릭 시 16:9 라이트박스 상세 뷰어를 제공합니다.
 * ============================================================================
 */
export const YiwuLifeSection: React.FC<{
  articles: MagazineArticle[];
  accentColor: string;
}> = ({ articles, accentColor }) => {
  const [activeArticle, setActiveArticle] = useState<MagazineArticle | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [selectedIssueFilter, setSelectedIssueFilter] = useState<string>('전체');

  const yiwuArticles = useMemo(
    () =>
      articles.filter(
        (item) => item.status === '게시됨' && item.category === '편한 이우생활'
      ),
    [articles]
  );

  // 호수/말머리 기반 필터 탭 생성
  const filterOptions = useMemo(() => {
    const labels = Array.from(new Set(yiwuArticles.map((a) => a.issueNumber))).filter(Boolean);
    return ['전체', ...labels];
  }, [yiwuArticles]);

  const filteredYiwu = useMemo(() => {
    if (selectedIssueFilter === '전체') return yiwuArticles;
    return yiwuArticles.filter((a) => a.issueNumber === selectedIssueFilter);
  }, [yiwuArticles, selectedIssueFilter]);

  /** 커버 이미지가 없거나 로드 실패 시 보여주는 16:9 에디토리얼 포스터 폴백 */
  const renderYiwuPosterFallback = (item: MagazineArticle) => (
    <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#2e1065]/75 via-[#0d0d14] to-[#050505] p-5">
      <svg
        aria-hidden="true"
        viewBox="0 0 480 270"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
      >
        <line x1="24" y1="42" x2="456" y2="42" stroke="white" strokeWidth="0.6" />
        <line x1="24" y1="228" x2="456" y2="228" stroke="white" strokeWidth="0.6" />
        <circle cx="240" cy="135" r="56" fill="none" stroke={accentColor} strokeWidth="1.2" />
        <rect
          x="160"
          y="75"
          width="160"
          height="120"
          fill="none"
          stroke="white"
          strokeOpacity="0.4"
          strokeWidth="0.7"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] tracking-widest text-neutral-300">
        <span>{item.issueNumber}</span>
        <span className="tabular-nums-strict">{item.publishedAt}</span>
      </div>

      <div className="relative z-10 my-auto text-center">
        <Compass
          className="mx-auto mb-2 h-6 w-6 opacity-85"
          style={{ color: accentColor }}
          aria-hidden="true"
        />
        <p className="font-display-editorial line-clamp-2 text-base font-bold leading-snug text-white sm:text-lg">
          {item.title}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11px] text-neutral-400">
        <span>{item.author}</span>
        <span>{item.readTime}</span>
      </div>
    </div>
  );

  const isFallbackVisual = (item: MagazineArticle) =>
    !item.coverImageUrl ||
    item.coverImageUrl.startsWith('editorial-poster-') ||
    Boolean(brokenImages[`${item.id}::${item.coverImageUrl}`]);

  return (
    <section id="yiwu-life" className="border-b border-white/10 bg-[#08080b] py-20 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* 섹션 상단 헤더 & 필터 (아카이브 & 9:16 쇼케이스와 동일 구조) */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider" style={{ color: accentColor }}>
              COMFORTABLE YIWU LIFE
            </p>
            <h2 className="font-display-editorial mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              편한 이우생활 가이드
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              중국 저장성 이우(义乌) 현지 바이어와 주재원을 위한 시장 동선, 물류 통관, 생활 인프라 리포트를 16:9 에디토리얼 쇼케이스로 만나보세요.
            </p>
          </div>

          {filterOptions.length > 1 && (
            <div
              role="tablist"
              aria-label="이우생활 가이드 필터"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1"
            >
              {filterOptions.map((opt) => {
                const isActive = selectedIssueFilter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedIssueFilter(opt)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
                      isActive ? 'text-neutral-950' : 'text-neutral-300 hover:text-white'
                    }`}
                    style={isActive ? { backgroundColor: accentColor } : undefined}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 16:9 와이드 포트폴리오 갤러리 그리드 */}
        {filteredYiwu.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#0d0d12] px-6 py-16 text-center">
            <p className="text-sm text-neutral-400">
              등록된 편한 이우생활 가이드가 없습니다. 관리자 대시보드에서 새 가이드를 작성해 보세요.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredYiwu.map((item) => {
              const showFallback = isFallbackVisual(item);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveArticle(item)}
                  className="group relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0f] text-left transition-all duration-200 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  {showFallback ? (
                    renderYiwuPosterFallback(item)
                  ) : (
                    <img
                      src={item.coverImageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [`${item.id}::${item.coverImageUrl}`]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}

                  {/* 우측 상단 확대 아이콘 어포던스 */}
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Expand className="h-4 w-4" />
                  </span>

                  {/* 하단 대비 스크림 (이미지 위 텍스트 가독성 확보) */}
                  {!showFallback && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-5 pt-12">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-300">
                        <span className="font-semibold" style={{ color: accentColor }}>
                          {item.issueNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums-strict">{item.publishedAt}</span>
                      </div>
                      <h3 className="font-display-editorial mt-1.5 line-clamp-2 text-base font-bold leading-snug text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-neutral-300">
                        {item.author} · {item.readTime}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 16:9 라이트박스 상세 가이드 모달 */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="yiwu-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/15 bg-[#0c0c10]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 상단 16:9 와이드 비주얼 영역 */}
            <div className="aspect-[16/9] w-full bg-black">
              {isFallbackVisual(activeArticle) ? (
                renderYiwuPosterFallback(activeArticle)
              ) : (
                <img
                  src={activeArticle.coverImageUrl}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenImages((prev) => ({
                      ...prev,
                      [`${activeArticle.id}::${activeArticle.coverImageUrl}`]: true,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {/* 하단 가이드 전문 및 메타 정보 */}
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                    <span className="font-semibold" style={{ color: accentColor }}>
                      {activeArticle.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeArticle.issueNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums-strict">{activeArticle.publishedAt}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label="가이드 창 닫기"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <h3
                  id="yiwu-lightbox-title"
                  className="font-display-editorial mt-4 text-2xl font-bold leading-snug text-white"
                >
                  {activeArticle.title}
                </h3>

                <p className="mt-2 text-xs font-medium text-neutral-400">
                  {activeArticle.author} · {activeArticle.readTime}
                </p>

                <div className="mt-6 space-y-4 text-sm leading-7 text-neutral-300 sm:text-base">
                  {activeArticle.content.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:bg-white/10"
                >
                  목록으로 돌아가기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
