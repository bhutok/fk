'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Post {
  title: string;
  link: string;
  image: string;
}

interface HeroBannerProps {
  provider: string;
}

export default function HeroBanner({ provider }: HeroBannerProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setPost(null);
    fetch(`/api/posts?provider=${encodeURIComponent(provider)}&filter=&page=1`)
      .then((r) => r.json())
      .then((data: Post[]) => {
        const list = Array.isArray(data) ? data : [];
        setPost(list[0] || null);
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [provider]);

  if (loading) {
    return (
      <div className="relative w-full h-[55vh] md:h-[70vh] skeleton">
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-netflix-dark to-transparent" />
      </div>
    );
  }

  if (!post) return null;

  const detailHref = `/film?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(post.link)}`;

  return (
    <div className="relative w-full h-[55vh] md:h-[70vh] overflow-hidden">
      {/* Background image */}
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.image}
          alt={post.title}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      )}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark via-transparent to-transparent" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 px-4 md:px-8 pb-16 md:pb-20 max-w-2xl">
        <h1 className="text-2xl md:text-5xl font-bold text-white leading-tight mb-4 drop-shadow-lg">
          {post.title}
        </h1>

        <div className="flex gap-3">
          <Link
            href={`/player?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(post.link)}&title=${encodeURIComponent(post.title)}`}
            className="flex items-center gap-2 bg-white text-black font-semibold px-5 py-2.5 rounded-md hover:bg-white/90 transition-colors text-sm md:text-base"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Play
          </Link>

          <Link
            href={detailHref}
            className="flex items-center gap-2 bg-white/20 text-white font-semibold px-5 py-2.5 rounded-md hover:bg-white/30 transition-colors text-sm md:text-base backdrop-blur-sm"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            More Info
          </Link>
        </div>
      </div>
    </div>
  );
}
