'use client';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

export function LoadingSpinner({ size = 'md', message }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className={`${sizeClasses[size]} animate-spin`}>
        <svg className="text-blue-600" fill="none" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
      {message && (
        <p className="mt-3 text-sm text-gray-600 animate-pulse">{message}</p>
      )}
    </div>
  );
}

export function AIAnalysisLoader() {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8 text-center">
      <div className="mx-auto w-16 h-16 relative mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-ping opacity-75" />
        <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin" />
        <svg
          className="absolute inset-0 m-auto h-8 w-8 text-blue-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Analyzing Your Document with AI
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Our AI is carefully reviewing your document to provide personalized feedback...
      </p>
      <div className="flex items-center justify-center gap-1">
        <span className="inline-block w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="inline-block w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="inline-block w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <p className="text-xs text-gray-500 mt-4">
        This usually takes 5-10 seconds
      </p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="bg-gray-200 h-4 rounded w-3/4 mb-4" />
      <div className="bg-gray-200 h-3 rounded w-full mb-2" />
      <div className="bg-gray-200 h-3 rounded w-5/6" />
    </div>
  );
}
