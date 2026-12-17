import { Component } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-red-900">Đã xảy ra lỗi hiển thị</h2>
          <p className="mt-2 break-words text-sm text-red-700">
            {this.state.error?.message || 'Lỗi không xác định khi tải trang.'}
          </p>
          {this.state.error?.stack && (
            <pre className="mt-3 max-h-40 overflow-auto rounded-xl bg-stone-100 p-3 text-left text-xs text-stone-700">
              {this.state.error.stack}
            </pre>
          )}
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#92400E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#78350F]"
            >
              <RefreshCw className="h-4 w-4" />
              Tải lại trang
            </button>
            <a
              href="/"
              className="inline-flex min-h-[40px] items-center rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              Về trang chủ
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
