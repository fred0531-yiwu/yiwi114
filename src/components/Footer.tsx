import React from 'react';
import { SiteConfig } from '../types/cms';

interface FooterProps {
  config: SiteConfig;
  onAdminAction: () => void;
}

/**
 * ============================================================================
 * 푸터 섹션
 * - 조용하고 정제된 에디토리얼 푸터로 브랜드 워드마크, 사이트 링크, 저작권을 표기합니다.
 * ============================================================================
 */
export const Footer: React.FC<FooterProps> = ({ config, onAdminAction }) => {
  return (
    <footer className="bg-[#050505] py-12">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div className="flex items-center gap-3.5">
            {config.logoImageUrl && (
              <img
                src={config.logoImageUrl}
                alt={`${config.brandName} 로고`}
                referrerPolicy="no-referrer"
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
            )}
            <div>
              <p className="font-display-editorial text-lg font-bold text-white">
                {config.brandName}
              </p>
              <p className="mt-1 text-xs text-neutral-400">{config.brandTagline}</p>
            </div>
          </div>

          <nav aria-label="푸터 내비게이션" className="flex flex-wrap items-center gap-6 text-xs text-neutral-400">
            <a href="#home" className="transition-colors hover:text-white">
              홈
            </a>
            <a href="#magazine" className="transition-colors hover:text-white">
              매거진
            </a>
            <a href="#yiwu-life" className="transition-colors hover:text-white">
              편한 이우생활
            </a>
            <a href="#services" className="transition-colors hover:text-white">
              디자인 &amp; 인쇄
            </a>
            <a href="#portfolio" className="transition-colors hover:text-white">
              포트폴리오
            </a>
            <a href="#contact" className="transition-colors hover:text-white">
              문의하기
            </a>
            <button
              type="button"
              onClick={onAdminAction}
              className="font-medium transition-colors hover:text-white"
              style={{ color: config.accentColor }}
            >
              관리자 모드
            </button>
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {config.brandName}. All rights reserved.
          </p>
          <p>
            SEO 최적화 · 반응형 웹 아키텍처 · 문의 {config.contact.email}
          </p>
        </div>
      </div>
    </footer>
  );
};
