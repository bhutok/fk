'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import VideoPlayer from '@/components/VideoPlayer';
import LoadingSpinner from '@/components/LoadingSpinner';

interface StreamItem {
  url: string;
  type: string;
  quality?: string;
  server?: string;
  headers?: Record<string, string>;
}

function PlayerContent() {
  const params = useSearchParams();
  const router = useRouter();
  const provider = params.get('provider') || 'valorafilm';
  const link = params.get('link') || '';
  const title = params.get('title') || '';
  const type = params.get('type') || 'movie';

  const [streams, setStreams] = useState<StreamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!link) {
      setError('No link provided');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    fetch(
      `/api/stream?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(link)}&type=${encodeURIComponent(type)}`
    )
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        if (!list.length) setError('No streams found for this content');
        setStreams(list);
      })
      .catch(() => setError('Failed to load streams'))
      .finally(() => setLoading(false));
  }, [provider, link, type]);

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Topbar */}
      <div className="flex items-center gap-4 px-4 md:px-8 py-3 bg-black/80 backdrop-blur-sm border-b border-white/5">
        <button
          onClick={() => router.back()}
          className="text-netflix-light-gray hover:text-white transition-colors flex items-center gap-2 text-sm"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <span className="text-netflix-red font-black text-lg select-none">FILMKU</span>

        {title && (
          <>
            <span className="text-white/20">|</span>
            <h1 className="text-white text-sm md:text-base font-medium truncate">{decodeURIComponent(title)}</h1>
          </>
        )}
      </div>

      {/* Player area */}
      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 max-w-5xl mx-auto w-full">
        {loading ? (
          <div className="w-full aspect-video bg-black/50 rounded-lg flex flex-col items-center justify-center gap-4">
            <LoadingSpinner size="lg" />
            <p className="text-netflix-gray text-sm">Loading stream…</p>
          </div>
        ) : error ? (
          <div className="w-full aspect-video bg-black/50 rounded-lg flex flex-col items-center justify-center gap-4">
            <svg className="w-12 h-12 text-netflix-red opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-netflix-light-gray text-sm text-center px-4">{error}</p>
            <button
              onClick={() => router.back()}
              className="text-netflix-red text-sm hover:underline"
            >
              Go back
            </button>
          </div>
        ) : (
          <VideoPlayer streams={streams} title={decodeURIComponent(title)} />
        )}
      </div>
    </div>
  );
}

export default function PlayerPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-black">
        <LoadingSpinner size="lg" />
      </div>
    }>
      <PlayerContent />
    </Suspense>
  );
}
