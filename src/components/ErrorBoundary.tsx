import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * ============================================================================
 * 전역 React ErrorBoundary
 * - Firestore 권한 오류 및 예상치 못한 렌더링 예외를 안전하게 포착합니다.
 * ============================================================================
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || '알 수 없는 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = '일시적인 데이터 처리 오류가 발생했습니다.';
      if (
        this.state.errorMessage.includes('Missing or insufficient permissions') ||
        this.state.errorMessage.includes('permission-denied')
      ) {
        friendlyMessage =
          '데이터 접근 권한이 없거나 보안 규칙에 의해 요청이 차단되었습니다. 관리자 계정 로그인 상태를 확인해 주세요.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050505] p-6 text-neutral-100">
          <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#0c0c10] p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-white">화면을 불러오는 중 문제가 발생했습니다</h1>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#f97316] px-5 py-2.5 text-xs font-semibold text-neutral-950 transition-all hover:brightness-110"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>페이지 새로고침</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
