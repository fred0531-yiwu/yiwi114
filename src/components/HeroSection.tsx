import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { SiteConfig } from '../types/cms';
import { DEFAULT_HERO_IMAGE_URL, isPosterArtworkUrl } from '../utils/imageUtils';

interface HeroSectionProps {
  config: SiteConfig;
  onExplorePortfolio: () => void;
  onJumpContact: () => void;
}

/**
 * ============================================================================
 * 히어로 섹션 (메인 배너)
 * - 시선을 사로잡는 한국어 타이포그래피와 깊이감 있는 보라색 그라데이션 효과 적용
 * - 우측 매거진 화보 비주얼과 하단 핵심 성과 지표 스트립을 제공합니다.
 * ============================================================================
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  config,
  onExplorePortfolio,
  onJumpContact,
}) => {
  const [heroSrc, setHeroSrc] = useState(config.heroImageUrl || DEFAULT_HERO_IMAGE_URL);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setHeroSrc(config.heroImageUrl || DEFAULT_HERO_IMAGE_URL);
    setImageError(false);
  }, [config.heroImageUrl]);

  // 보라색 그라데이션 투명도 계산 (관리자 대시보드에서 실시간 조절 가능)
  const purpleAlpha = Math.max(0, Math.min(100, config.heroPurpleGradientOpacity)) / 100;

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/10 pt-14 pb-16 sm:pt-20 sm:pb-24"
    >
      {/* 보라색 그라데이션 배너 효과 (깊은 흑색 배경과 자연스럽게 어우러지는 플럼-바이올렛 그라데이션) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 75% 60% at 20% 15%, rgba(109, 40, 217, ${0.42 * purpleAlpha}), transparent 65%),
            radial-gradient(ellipse 55% 50% at 85% 20%, rgba(147, 51, 234, ${0.28 * purpleAlpha}), transparent 60%),
            linear-gradient(135deg, rgba(76, 29, 149, ${0.24 * purpleAlpha}) 0%, rgba(17, 17, 22, 0.15) 50%, rgba(249, 115, 22, 0.08) 100%)
          `,
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* 상단 스플릿 레이아웃: 좌측 타이포그래피 + 우측 16:9 비주얼 */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* 좌측: 에디토리얼 타이틀 및 CTA */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-neutral-300">
                <span>{config.heroKicker}</span>
                <span className="mx-2 text-neutral-600" aria-hidden="true">
                  ·
                </span>
                <span style={{ color: config.accentColor }}>{config.latestIssueLabel}</span>
              </p>

              <h1
                className="font-display-editorial mt-5 text-[clamp(2.25rem,4vw,3.65rem)] font-bold leading-[1.15] tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                {config.heroTitle}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-[17px]">
                {config.heroSubtitle}
              </p>
            </div>

            {/* 주요 액션 버튼 그룹 */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJumpContact}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg px-6 py-3 text-sm font-semibold text-neutral-950 transition-all duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ backgroundColor: config.accentColor }}
              >
                <span>{config.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExplorePortfolio}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span>{config.heroSecondaryCta}</span>
                <ArrowUpRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 우측: 16:9 매거진 스튜디오 메인 비주얼 (높이 매칭) */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-white/15 bg-neutral-950">
              {!imageError && heroSrc && !isPosterArtworkUrl(heroSrc) ? (
                <img
                  src={heroSrc}
                  alt={`${config.brandName} 매거진 에디토리얼 화보`}
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (heroSrc !== DEFAULT_HERO_IMAGE_URL) {
                      setHeroSrc(DEFAULT_HERO_IMAGE_URL);
                    } else {
                      setImageError(true);
                    }
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-violet-950/60 via-neutral-950 to-orange-950/30 p-8 text-center">
                  <BookOpen
                    className="mb-4 h-10 w-10"
                    style={{ color: config.accentColor }}
                    aria-hidden="true"
                  />
                  <p className="font-display-editorial text-2xl font-bold text-white">
                    {config.brandName}
                  </p>
                  <p className="mt-2 text-xs text-neutral-400">{config.brandTagline}</p>
                </div>
              )}

              {/* 하단 측정된 대비 스크림 오버레이 */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-200">
                  <span className="font-medium">
                    {config.heroBannerCaptionLeft ?? config.brandTagline}
                  </span>
                  <span className="text-neutral-400">
                    {config.heroBannerCaptionRight ?? '서울 강남 · 중국 이우 동시 발행'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 전체 폭 4컬럼 핵심 신뢰 지표 스트립 (관리자 대시보드에서 실시간 수정 가능) */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 md:grid-cols-4">
          {config.heroMetrics.map((metric) => (
            <div key={metric.id}>
              <p
                className="tabular-nums-strict text-2xl font-bold tracking-tight text-white sm:text-3xl"
                style={metric.highlightAccent ? { color: config.accentColor } : undefined}
              >
                {metric.value}
              </p>
              <p className="mt-1.5 text-sm font-medium text-neutral-200">{metric.label}</p>
              <p className="mt-0.5 text-xs text-neutral-500">{metric.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
