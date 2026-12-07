import React from 'react';
import { BookOpen, Check, Compass, Globe, PenTool } from 'lucide-react';
import { ServicePackage } from '../types/cms';

interface ServicesSectionProps {
  services: ServicePackage[];
  accentColor: string;
}

/**
 * ============================================================================
 * 디자인 & 인쇄 서비스 섹션
 * - 로고 디자인, 웹 제작 패키지, 월간지 광고 및 고급 인쇄 서비스를 소개합니다.
 * ============================================================================
 */
export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  accentColor,
}) => {
  const renderIcon = (iconName: ServicePackage['iconName']) => {
    const props = { className: 'h-5 w-5', style: { color: accentColor }, 'aria-hidden': true as const };
    switch (iconName) {
      case 'PenTool':
        return <PenTool {...props} />;
      case 'Globe':
        return <Globe {...props} />;
      case 'BookOpen':
        return <BookOpen {...props} />;
      case 'Compass':
        return <Compass {...props} />;
      default:
        return <PenTool {...props} />;
    }
  };

  return (
    <section id="services" className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider" style={{ color: accentColor }}>
              DESIGN &amp; PRINT PACKAGES
            </p>
            <h2 className="font-display-editorial mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              디자인 &amp; 인쇄 솔루션
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
              브랜드 아이덴티티 정립부터 웹사이트 구축, 고품격 인쇄 브로슈어와 월간잡지 광고 집행까지 비즈니스 성장에 필요한 모든 크리에이티브를 제공합니다.
            </p>
          </div>
          <p className="text-xs text-neutral-400">
            맞춤형 패키지 견적 및 연간 광고 계약 시 15% 우대 적용
          </p>
        </div>

        {/* 2x2 비대칭 감각의 에디토리얼 서비스 그리드 */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col rounded-xl border border-white/10 bg-[#0a0a0d] p-7 transition-colors duration-150 hover:border-white/25 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                      {renderIcon(service.iconName)}
                    </div>
                    <div>
                      <span
                        className="tabular-nums-strict text-xs font-semibold"
                        style={{ color: accentColor }}
                      >
                        {service.numberLabel} {service.subtitle}
                      </span>
                      <h3 className="font-display-editorial mt-0.5 text-xl font-bold text-white">
                        {service.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-neutral-300">
                  {service.description}
                </p>

                <ul className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm text-neutral-300">
                  {service.deliverables
                    .filter((item) => item.trim().length > 0)
                    .map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        <Check
                          className="h-4 w-4 shrink-0"
                          style={{ color: accentColor }}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
