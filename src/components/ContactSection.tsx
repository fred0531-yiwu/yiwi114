import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Youtube,
  BookMarked,
} from 'lucide-react';
import { InquiryItem, ServicePackage, SiteConfig } from '../types/cms';

interface ContactSectionProps {
  config: SiteConfig;
  services: ServicePackage[];
  preselectedService: string;
  onSubmitInquiry: (inquiry: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>) => Promise<void>;
}

/**
 * ============================================================================
 * 문의하기 & 소셜 미디어 연동 섹션
 * - 유효성 검사가 포함된 광고·디자인·웹 제작 문의 폼을 제공합니다.
 * - 제출된 문의는 실시간으로 관리자 대시보드 문의함에 저장됩니다.
 * ============================================================================
 */
export const ContactSection: React.FC<ContactSectionProps> = ({
  config,
  services,
  preselectedService,
  onSubmitInquiry,
}) => {
  const [companyOrName, setCompanyOrName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [email, setEmail] = useState('');
  const [serviceInterest, setServiceInterest] = useState(
    preselectedService || services[0]?.title || '월간지 지면 광고 & 고급 인쇄 제작'
  );
  const [budgetRange, setBudgetRange] = useState('100만 원 ~ 300만 원');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // 서비스 섹션에서 특정 패키지를 클릭해 넘어온 경우 선택값 동기화
  useEffect(() => {
    if (preselectedService) {
      setServiceInterest(preselectedService);
    }
  }, [preselectedService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittedSuccess(false);

    if (!companyOrName.trim() || !contactInfo.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('기업명/담당자명, 연락처, 이메일, 문의 내용을 모두 입력해 주세요.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('올바른 이메일 주소 형식을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitInquiry({
        companyOrName: companyOrName.trim(),
        contactInfo: contactInfo.trim(),
        email: email.trim(),
        serviceInterest,
        budgetRange,
        message: message.trim(),
      });

      setCompanyOrName('');
      setContactInfo('');
      setEmail('');
      setMessage('');
      setSubmittedSuccess(true);
    } catch {
      setErrorMsg('문의 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-b border-white/10 py-20 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* 좌측: 스튜디오 안내 & 소셜 미디어 채널 */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p
                className="text-xs font-medium tracking-wider"
                style={{ color: config.accentColor }}
              >
                CONTACT &amp; PARTNERSHIP
              </p>
              <h2 className="font-display-editorial mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                광고 · 제작 파트너십 문의
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                {config.brandName} 지면 광고 게재, 브랜드 로고 및 인쇄 제작, 웹사이트 구축에 관한 견적과 일정을 안내해 드립니다.
              </p>

              <dl className="mt-8 space-y-5 border-t border-white/10 pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: config.accentColor }}
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-neutral-500">대표 전화 (한국 · 중국)</dt>
                    <dd className="tabular-nums-strict mt-0.5 font-medium text-white">
                      {config.contact.phone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: config.accentColor }}
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs text-neutral-500">광고·편집국 이메일</dt>
                    <dd className="mt-0.5 font-medium text-white">{config.contact.email}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: config.accentColor }}
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <div>
                      <dt className="text-xs text-neutral-500">서울 크리에이티브 스튜디오</dt>
                      <dd className="mt-0.5 text-neutral-200">{config.contact.seoulOffice}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-neutral-500">중국 이우 현지 편집 지국</dt>
                      <dd className="mt-0.5 text-neutral-200">{config.contact.yiwuOffice}</dd>
                    </div>
                  </div>
                </div>
              </dl>
            </div>

            {/* 소셜 미디어 공식 채널 링크 */}
            <div className="mt-10 border-t border-white/10 pt-6">
              <p className="text-xs font-medium text-neutral-400">
                공식 소셜 미디어 &amp; 메신저 채널
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={config.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>Instagram</span>
                </a>
                <a
                  href={config.social.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <Youtube className="h-4 w-4" aria-hidden="true" />
                  <span>YouTube</span>
                </a>
                <a
                  href={config.social.naverBlog}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <BookMarked className="h-4 w-4" aria-hidden="true" />
                  <span>네이버 블로그</span>
                </a>
                <a
                  href={config.social.kakaoChannel}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>카카오톡 상담</span>
                </a>
              </div>
              <p className="mt-3 text-xs text-neutral-500">
                WeChat 공식 ID: <span className="text-neutral-300">{config.social.wechatId}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{config.contact.businessHours}</span>
              </p>
            </div>
          </div>

          {/* 우측: 견적 및 광고 집행 문의 폼 */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-white/10 bg-[#0a0a0d] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-company"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    기업명 / 담당자 성함
                  </label>
                  <input
                    id="inquiry-company"
                    type="text"
                    value={companyOrName}
                    onChange={(e) => setCompanyOrName(e.target.value)}
                    placeholder="예: (주)니하오무역 / 홍길동 팀장"
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-white/40 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-phone"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    연락처 (휴대전화 또는 위챗)
                  </label>
                  <input
                    id="inquiry-phone"
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="예: 010-1234-5678"
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-white/40 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    회신받으실 이메일
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-white/40 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-service"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    희망 서비스 분야
                  </label>
                  <select
                    id="inquiry-service"
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.title}>
                        {srv.title}
                      </option>
                    ))}
                    <option value="연간 통합 광고 · 브랜딩 패키지">
                      연간 통합 광고 · 브랜딩 패키지
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="inquiry-budget"
                  className="block text-xs font-medium text-neutral-300"
                >
                  예상 예산 범위
                </label>
                <select
                  id="inquiry-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                >
                  <option value="100만 원 미만">100만 원 미만 (단발성 지면/인쇄)</option>
                  <option value="100만 원 ~ 300만 원">100만 원 ~ 300만 원</option>
                  <option value="300만 원 ~ 500만 원">300만 원 ~ 500만 원</option>
                  <option value="500만 원 이상 (연간 파트너십)">
                    500만 원 이상 (연간 통합 파트너십)
                  </option>
                </select>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="inquiry-message"
                  className="block text-xs font-medium text-neutral-300"
                >
                  프로젝트 및 광고 집행 상세 내용
                </label>
                <textarea
                  id="inquiry-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="희망 발행 호수, 인쇄 부수, 웹사이트 레퍼런스 등 궁금하신 내용을 자유롭게 적어주세요."
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-white/40 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="mt-4 text-xs font-medium text-rose-400">
                  {errorMsg}
                </p>
              )}

              {submittedSuccess && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    문의가 정상적으로 접수되었습니다. 담당 에디터가 영업일 기준 24시간 이내에 회신드리겠습니다.
                  </span>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-neutral-500">
                  접수된 문의는 관리자 대시보드 문의함에서도 즉시 확인할 수 있습니다.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-6 py-3 text-sm font-semibold text-neutral-950 transition-all duration-150 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: config.accentColor }}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmitting ? '접수 중...' : '문의 접수하기'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
