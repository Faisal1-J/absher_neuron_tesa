'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl border border-red-100 p-10 text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
            <span className="text-4xl">⚠️</span>
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-red-700 mb-2">حدث خطأ</p>
          <p className="text-gray-600 mb-4">{error.message || 'Internal Server Error'}</p>
          {error.digest && (
            <p className="text-xs text-gray-500">Error ID: {error.digest}</p>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            onClick={reset}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark"
          >
            إعادة المحاولة
          </button>
          <a
            href="/"
            className="flex-1 inline-flex items-center justify-center px-5 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold"
          >
            الصفحة الرئيسية
          </a>
        </div>
      </div>
    </div>
  )
}


