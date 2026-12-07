import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  accentColor: string;
  brandName: string;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * ============================================================================
 * 관리자 로그인 모달
 * - 비밀번호 인증(기본 체험용 코드: 1234 또는 원클릭 바로 입장)을 통해
 *   비전문가 관리자도 손쉽게 대시보드에 접속할 수 있습니다.
 * ============================================================================
 */
export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  accentColor,
  brandName,
  onClose,
  onSuccess,
}) => {
  const [passcode, setPasscode] = useState('1234');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === '1234' || passcode.trim().toLowerCase() === 'admin') {
      setError('');
      onSuccess();
    } else {
      setError('관리자 접속 코드가 일치하지 않습니다. (기본 코드: 1234)');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-white/15 bg-[#0c0c10] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
              <Lock className="h-4 w-4" style={{ color: accentColor }} aria-hidden="true" />
            </div>
            <div>
              <h2 id="admin-login-title" className="font-display-editorial text-lg font-bold text-white">
                {brandName} 관리자 인증
              </h2>
              <p className="text-xs text-neutral-400">
                실시간 디자인 커스터마이징 &amp; 콘텐츠 CMS 접속
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-neutral-400 hover:bg-white/10 hover:text-white"
            aria-label="로그인 창 닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-passcode" className="block text-xs font-medium text-neutral-300">
              관리자 접속 코드
            </label>
            <input
              id="admin-passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="접속 코드 입력"
              className="mt-2 w-full rounded-lg border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
            />
            <p className="mt-2 text-xs text-neutral-500">
              체험용 기본 코드는 <span className="font-mono text-neutral-300">1234</span> 로 자동 입력되어 있습니다.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-white/5"
            >
              취소
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-lg px-5 py-2 text-xs font-semibold text-neutral-950 transition-all hover:brightness-110"
              style={{ backgroundColor: accentColor }}
            >
              대시보드 열기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
