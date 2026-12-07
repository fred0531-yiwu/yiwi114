import React, { useMemo, useState } from 'react';
import { Expand, Layers, X } from 'lucide-react';
import { PortfolioCategory, PortfolioItem } from '../types/cms';

interface PortfolioSectionProps {
  portfolio: PortfolioItem[];
  accentColor: string;
}

/**
 * ============================================================================
 * 9:16 세로형 포트폴리오 갤러리 섹션
 * - 잡지 광고, 브랜딩·로고, 인쇄·패키지, 웹 디자인 작업물을 세로형(9:16) 비율로 전시합니다.
 * - 카드 클릭 시 고해상도 라이트박스 모달이 열립니다.
 * ============================================================================
 */
export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  portfolio,
  accentColor,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'전체' | PortfolioCategory>('전체');
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const categories: Array<'전체' | PortfolioCategory> = [
    '전체',
    '물류',
    '식당',
    '스포츠',
    '공장',
    '생활',
    '기타',
  ];

  const filteredItems = useMemo(() => {
    if (selectedCategory === '전체') {
      return portfolio;
    }
    return portfolio.filter((item) => item.category === selectedCategory);
  }, [portfolio, selectedCategory]);

  /** 이미지 로드 실패 또는 커스텀 에디토리얼 포스터용 세로형 9:16 그래픽 렌더러 */
  const renderEditorialArtwork = (item: PortfolioItem) => {
    const toneClass =
      item.fallbackTone === 'plum'
        ? 'from-[#2e1065]/80 via-[#0d0d14] to-[#050505]'
        : item.fallbackTone === 'amber'
          ? 'from-[#451a03]/80 via-[#0c0c10] to-[#050505]'
          : item.fallbackTone === 'slate'
            ? 'from-[#18181b]/90 via-[#0a0a0d] to-[#050505]'
            : 'from-[#431407]/80 via-[#0c0c10] to-[#050505]';

    return (
      <div
        className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-b ${toneClass} p-6`}
      >
        {/* 미니멀 에디토리얼 그리드 SVG 배경 */}
        <svg
          aria-hidden="true"
          viewBox="0 0 270 480"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <line x1="24" y1="60" x2="246" y2="60" stroke="white" strokeWidth="0.6" />
          <line x1="24" y1="400" x2="246" y2="400" stroke="white" strokeWidth="0.6" />
          <circle
            cx="135"
            cy="225"
            r="68"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.2"
          />
          <rect
            x="67"
            y="157"
            width="136"
            height="136"
            fill="none"
            stroke="white"
            strokeOpacity="0.4"
            strokeWidth="0.7"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between text-[11px] tracking-widest text-neutral-300">
          <span>{item.category}</span>
          <span className="tabular-nums-strict">{item.issueOrYear}</span>
        </div>

        <div className="relative z-10 my-auto text-center">
          <Layers
            className="mx-auto mb-3 h-7 w-7 opacity-85"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
          <p className="font-display-editorial text-xl font-bold leading-snug text-white">
            {item.title}
          </p>
          <p className="mt-2 text-xs text-neutral-300">{item.client}</p>
        </div>

        <div className="relative z-10 border-t border-white/15 pt-3 text-[11px] text-neutral-400">
          {item.deliverables}
        </div>
      </div>
    );
  };

  const isCustomArtwork = (url: string) =>
    !url || url.startsWith('editorial-poster-');

  return (
    <section id="portfolio" className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* 섹션 상단 헤더 & 필터 */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider" style={{ color: accentColor }}>
              EDITORIAL PORTFOLIO
            </p>
            <h2 className="font-display-editorial mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              나의 광고 보기
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              매거진 지면과 모바일 풀스크린 포맷에 최적화된 9:16 세로형 크리에이티브 아트워크 갤러리입니다.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="포트폴리오 카테고리 필터"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1"
          >
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
                    isActive ? 'text-neutral-950' : 'text-neutral-300 hover:text-white'
                  }`}
                  style={isActive ? { backgroundColor: accentColor } : undefined}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 9:16 세로형 포트폴리오 그리드 */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#0b0b0f] px-6 py-16 text-center">
            <p className="text-sm text-neutral-400">
              선택한 카테고리에 등록된 포트폴리오 작업물이 없습니다.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const showFallback =
                isCustomArtwork(item.imageUrl) ||
                Boolean(brokenImages[`${item.id}::${item.imageUrl}`]);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="group relative aspect-[9/16] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0f] text-left transition-all duration-200 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  {showFallback ? (
                    renderEditorialArtwork(item)
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={`${item.title} — ${item.client}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [`${item.id}::${item.imageUrl}`]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}

                  {/* 우측 상단 확대 아이콘 어포던스 */}
                  <span
                    aria-hidden="true"
                    className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Expand className="h-4 w-4" />
                  </span>

                  {/* 하단 대비 스크림 (4.5:1 이상 텍스트 가독성 보장) */}
                  {!showFallback && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-6 pt-20">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
                        <span className="font-semibold" style={{ color: accentColor }}>
                          {item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums-strict">{item.issueOrYear}</span>
                      </div>
                      <h3 className="font-display-editorial mt-2 text-lg font-bold leading-snug text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-neutral-300">{item.client}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 포트폴리오 라이트박스 상세 모달 */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-xl border border-white/15 bg-[#0c0c10] md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 좌측 9:16 미디어 영역 */}
            <div className="aspect-[9/16] max-h-[75vh] w-full bg-black md:col-span-5 md:max-h-[85vh]">
              {isCustomArtwork(activeItem.imageUrl) ||
              brokenImages[`${activeItem.id}::${activeItem.imageUrl}`] ? (
                renderEditorialArtwork(activeItem)
              ) : (
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {/* 우측 프로젝트 정보 및 크레딧 */}
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                    <span className="font-semibold" style={{ color: accentColor }}>
                      {activeItem.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums-strict">{activeItem.issueOrYear}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label="라이트박스 닫기"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <h3
                  id="portfolio-lightbox-title"
                  className="font-display-editorial mt-4 text-2xl font-bold leading-snug text-white"
                >
                  {activeItem.title}
                </h3>

                <p className="mt-2 text-sm font-medium text-neutral-300">
                  클라이언트 · {activeItem.client}
                </p>

                <p className="mt-6 text-sm leading-7 text-neutral-300 sm:text-base">
                  {activeItem.summary}
                </p>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <p className="text-xs font-medium text-neutral-500">제공 크리에이티브 항목</p>
                  <p className="mt-1.5 text-sm text-neutral-200">{activeItem.deliverables}</p>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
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
