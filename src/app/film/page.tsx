'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import EpisodeList from '@/components/EpisodeList';
import LoadingSpinner from '@/components/LoadingSpinner';

interface Meta {
  title?: string;
  image?: string;
  description?: string;
  rating?: string;
  tags?: string[];
  cast?: string[];
  type?: string;
  year?: string;
  episodeUrl?: string;
}

function FilmContent() {
  const params = useSearchParams();
  const router = useRouter();
  const provider = params.get('provider') || 'valorafilm';
  const link = params.get('link') || '';

  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!link) return;
    setLoading(true);
    setMeta(null);
    fetch(`/api/meta?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(link)}`)
      .then((r) => r.json())
      .then(setMeta)
      .catch(() => setMeta({}))
      .finally(() => setLoading(false));
  }, [provider, link]);

  const playerUrl = `/player?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(link)}&title=${encodeURIComponent(meta?.title || '')}`;

  return (
    <main className="min-h-screen bg-netflix-dark">
      <Navbar />

      {loading ? (
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="relative">
          {/* Backdrop image */}
          {meta?.image && (
            <div className="relative w-full h-[45vh] md:h-[60vh] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={meta.image}
                alt={meta.title}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark via-netflix-dark/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-netflix-dark/80 to-transparent" />
            </div>
          )}

          {/* Info section */}
          <div className={`relative z-10 ${meta?.image ? '-mt-32 md:-mt-48' : 'pt-20'} px-4 md:px-12 pb-12`}>
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
              {/* Poster */}
              {meta?.image && (
                <div className="flex-shrink-0 w-40 md:w-56 mx-auto md:mx-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={meta.image}
                    alt={meta.title}
                    className="w-full rounded-lg shadow-2xl aspect-[2/3] object-cover"
                  />
                </div>
              )}

              {/* Details */}
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl md:text-4xl font-bold text-white mb-3 leading-tight">
                  {meta?.title || 'Untitled'}
                </h1>

                {/* Meta badges */}
                <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
                  {meta?.year && (
                    <span className="text-netflix-light-gray">{meta.year}</span>
                  )}
                  {meta?.rating && (
                    <span className="border border-white/30 text-white px-1.5 py-0.5 rounded text-xs">
                      {meta.rating}
                    </span>
                  )}
                  {meta?.type && (
                    <span className="text-netflix-light-gray capitalize">{meta.type}</span>
                  )}
                </div>

                {/* Tags */}
                {meta?.tags && meta.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-white/10 text-netflix-light-gray text-xs px-2 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Description */}
                {meta?.description && (
                  <p className="text-netflix-light-gray text-sm md:text-base leading-relaxed mb-6 max-w-2xl line-clamp-5">
                    {meta.description}
                  </p>
                )}

                {/* Cast */}
                {meta?.cast && meta.cast.length > 0 && (
                  <p className="text-sm text-netflix-gray mb-6">
                    <span className="text-netflix-light-gray">Cast: </span>
                    {meta.cast.slice(0, 6).join(', ')}
                  </p>
                )}

                {/* CTA buttons */}
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={playerUrl}
                    className="flex items-center gap-2 bg-white text-black font-semibold px-6 py-2.5 rounded-md hover:bg-white/90 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    Play
                  </Link>

                  <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 bg-white/20 text-white font-semibold px-6 py-2.5 rounded-md hover:bg-white/30 transition-colors backdrop-blur-sm"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </button>
                </div>
              </div>
            </div>

            {/* Episodes (for series) */}
            {(meta?.type === 'series' || meta?.episodeUrl) && link && (
              <div className="max-w-5xl mx-auto mt-8">
                <EpisodeList
                  provider={provider}
                  episodeUrl={meta?.episodeUrl || link}
                  filmTitle={meta?.title}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function FilmPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-netflix-dark">
        <LoadingSpinner size="lg" />
      </div>
    }>
      <FilmContent />
    </Suspense>
  );
}
