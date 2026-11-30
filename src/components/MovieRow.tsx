'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import MovieCard, { MovieCardSkeleton } from './MovieCard';

interface Post {
  title: string;
  link: string;
  image: string;
}

interface MovieRowProps {
  title: string;
  provider: string;
  filter: string;
}

export default function MovieRow({ title, provider, filter }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchPosts = useCallback(async () => {
    if (loaded || loading) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/posts?provider=${encodeURIComponent(provider)}&filter=${encodeURIComponent(filter)}&page=1`
      );
      const data = await res.json();
      setPosts(Array.isArray(data) ? data.slice(0, 20) : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, [provider, filter, loaded, loading]);

  // IntersectionObserver for lazy loading
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) fetchPosts(); },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchPosts]);

  const scroll = (dir: 'left' | 'right') => {
    if (!rowRef.current) return;
    const amount = rowRef.current.clientWidth * 0.75;
    rowRef.current.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' });
  };

  if (loaded && posts.length === 0) return null;

  return (
    <div ref={containerRef} className="mb-8">
      <h2 className="text-base md:text-lg font-semibold text-white mb-3 px-4 md:px-8">{title}</h2>

      <div className="relative group/row">
        {/* Left arrow */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-10 w-10 md:w-14 flex items-center justify-center bg-gradient-to-r from-black/80 to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity"
          aria-label="Scroll left"
        >
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Right arrow */}
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-10 w-10 md:w-14 flex items-center justify-center bg-gradient-to-l from-black/80 to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity"
          aria-label="Scroll right"
        >
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Scroll container */}
        <div
          ref={rowRef}
          className="scroll-row px-4 md:px-8"
        >
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <MovieCardSkeleton key={i} />)
            : posts.map((post, i) => (
                <MovieCard
                  key={`${post.link}-${i}`}
                  title={post.title}
                  link={post.link}
                  image={post.image}
                  provider={provider}
                />
              ))}
        </div>
      </div>
    </div>
  );
}
