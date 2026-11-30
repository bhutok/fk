'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MovieCard, { MovieCardSkeleton } from '@/components/MovieCard';
import { useProviderStore } from '@/store/providerStore';

interface Post {
  title: string;
  link: string;
  image: string;
}

function SearchContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { activeProvider } = useProviderStore();

  const initialQuery = params.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const doSearch = (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    if (controllerRef.current) controllerRef.current.abort();
    controllerRef.current = new AbortController();

    setLoading(true);
    setSearched(true);

    fetch(
      `/api/posts?provider=${encodeURIComponent(activeProvider)}&search=${encodeURIComponent(q.trim())}&page=1`,
      { signal: controllerRef.current.signal }
    )
      .then((r) => r.json())
      .then((data) => {
        setResults(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setResults([]);
      })
      .finally(() => setLoading(false));
  };

  // Debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doSearch(query);
      if (query.trim()) {
        router.replace(`/search?q=${encodeURIComponent(query.trim())}`, { scroll: false });
      }
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeProvider]);

  // Initial search from URL param
  useEffect(() => {
    if (initialQuery) doSearch(initialQuery);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen bg-netflix-dark">
      <Navbar />

      <div className="pt-24 pb-16 px-4 md:px-8 max-w-screen-2xl mx-auto">
        {/* Search input */}
        <div className="mb-8 max-w-xl">
          <label className="block text-netflix-gray text-xs mb-2 uppercase tracking-widest">Search</label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-netflix-gray"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Movies, series, anime…"
              autoFocus
              className="w-full bg-netflix-card-bg border border-white/20 text-white placeholder-netflix-gray text-base rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-white/50 transition-colors"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-netflix-gray hover:text-white"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {loading && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-3">
            {Array.from({ length: 16 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="text-center py-16 text-netflix-gray">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">No results for &ldquo;{query}&rdquo;</p>
            <p className="text-xs mt-1 text-netflix-muted">Try a different keyword or provider</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <>
            <p className="text-netflix-gray text-sm mb-4">
              {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-3">
              {results.map((post, i) => (
                <MovieCard
                  key={`${post.link}-${i}`}
                  title={post.title}
                  link={post.link}
                  image={post.image}
                  provider={activeProvider}
                />
              ))}
            </div>
          </>
        )}

        {!searched && !query && (
          <div className="text-center py-16 text-netflix-gray">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-sm">Start typing to search</p>
          </div>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}
