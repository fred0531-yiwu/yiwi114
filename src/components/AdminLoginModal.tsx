import React, { useState } from 'react';
import { Lock, LogIn, X } from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider, verifyAdminUser } from '../firebase';

interface AdminLoginModalProps {
  isOpen: boolean;
  accentColor: string;
  brandName: string;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * ============================================================================
 * 관리자 로그인 모달 (Firebase Google Auth 연동)
 * - Firebase Authentication Google 로그인 팝업으로 관리자 권한을 검증합니다.
 * ============================================================================
 */
export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  accentColor,
  brandName,
  onClose,
  onSuccess,
}) => {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const isAuthorized = await verifyAdminUser(result.user);
      if (!isAuthorized) {
        await signOut(auth);
        setError(
          `관리자 권한이 없는 계정(${result.user.email || '알 수 없음'})입니다. 관리자 계정(${ADMIN_EMAIL})으로 로그인해 주세요.`
        );
        return;
      }
      onSuccess();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('로그인이 취소되었습니다. 다시 시도해 주세요.');
      } else if (code === 'auth/popup-blocked') {
        setError('브라우저에서 로그인 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.');
      } else {
        setError('Google 로그인 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setIsLoading(false);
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
                Firebase 클라우드 동기화 &amp; 실시간 콘텐츠 CMS 접속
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

        <div className="mt-5 space-y-4">
          <p className="text-xs leading-relaxed text-neutral-300">
            관리자 Google 계정으로 인증하면 수정한 로고, 문구, 게시글, 포트폴리오가{' '}
            <strong className="text-white">Firebase 서버</strong>에 실시간 저장되어 배포된 모든 환경에 그대로 반영됩니다.
          </p>

          <div className="rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-xs text-neutral-400">
            허용된 관리자 계정: <span className="font-mono text-neutral-200">{ADMIN_EMAIL}</span>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium leading-relaxed text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="min-h-[42px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-white/5 disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold text-neutral-950 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: accentColor }}
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLoading ? '인증 확인 중...' : 'Google 계정으로 로그인'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
