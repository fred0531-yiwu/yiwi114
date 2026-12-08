import React, { useEffect, useState } from 'react';
import { Lock, Menu, SlidersHorizontal, X } from 'lucide-react';
import { DEFAULT_LOGO_URL } from '../utils/imageUtils';

interface NavbarProps {
  /** 브랜드 로고 텍스트 (실시간 편집 반영) */
  brandName: string;
  /** 브랜드 로고 이미지 경로 */
  logoImageUrl?: string;
  /** 포인트 강조 색상 */
  accentColor: string;
  /** 관리자 로그인 여부 */
  isAdminAuthenticated: boolean;
  /** 관리자 로그인 모달 열기 또는 대시보드 진입 콜백 */
  onAdminAction: () => void;
}

/**
 * ============================================================================
 * 상단 내비게이션 바 (3-Zone Top Bar)
 * - 좌측: 브랜드 로고 마크 + 워드마크
 * - 중앙: 5개 핵심 내비게이션 링크 (홈, 매거진, 편한 이우생활, 디자인 & 인쇄, 문의하기)
 * - 우측: 관리자 로그인 / 대시보드 진입 단일 CTA 버튼
 * ============================================================================
 */
export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  logoImageUrl,
  accentColor,
  isAdminAuthenticated,
  onAdminAction,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoSrc, setLogoSrc] = useState(logoImageUrl || DEFAULT_LOGO_URL);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoSrc(logoImageUrl || DEFAULT_LOGO_URL);
    setLogoFailed(false);
  }, [logoImageUrl]);

  const navLinks = [
    { label: '홈', href: '#home' },
    { label: '매거진', href: '#magazine' },
    { label: '편한 이우생활', href: '#yiwu-life' },
    { label: '디자인 & 인쇄', href: '#services' },
    { label: '문의하기', href: '#contact' },
  ];

  const handleLinkClick = (href: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        {/* Zone 1: 브랜드 로고 마크 + 워드마크 */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#home');
          }}
          className="font-display-editorial inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xl font-bold tracking-tight text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {logoSrc && !logoFailed && (
            <img
              src={logoSrc}
              alt={`${brandName} 로고`}
              referrerPolicy="no-referrer"
              onError={() => {
                if (logoSrc !== DEFAULT_LOGO_URL) {
                  setLogoSrc(DEFAULT_LOGO_URL);
                } else {
                  setLogoFailed(true);
                }
              }}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          )}
          <span>{brandName}</span>
        </a>

        {/* Zone 2: 데스크톱 내비게이션 링크 (5개 단일 라인) */}
        <nav
          aria-label="주요 메뉴"
          className="hidden items-center gap-7 text-sm font-medium text-neutral-300 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.href);
              }}
              className="group relative shrink-0 whitespace-nowrap py-1 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span>{link.label}</span>
              <span
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: 주요 액션 버튼 (관리자 로그인 / 대시보드) + 모바일 메뉴 토글 */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onAdminAction}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-neutral-950 transition-all duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: accentColor }}
          >
            {isAdminAuthenticated ? (
              <>
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>관리자 대시보드</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>관리자 로그인</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-neutral-200 transition-colors hover:bg-white/10 lg:hidden"
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* 모바일 및 태블릿 드롭다운 내비게이션 */}
      {mobileMenuOpen && (
        <nav
          aria-label="모바일 메뉴"
          className="border-t border-white/10 bg-[#0a0a0d] px-5 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.href);
                  }}
                  className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};
