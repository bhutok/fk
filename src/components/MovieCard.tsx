'use client';

import Link from 'next/link';

interface MovieCardProps {
  title: string;
  link: string;
  image: string;
  provider: string;
}

export default function MovieCard({ title, link, image, provider }: MovieCardProps) {
  const href = `/film?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(link)}`;

  return (
    <Link href={href} className="group flex-shrink-0 w-36 md:w-44">
      <div className="relative overflow-hidden rounded-md bg-netflix-card-bg aspect-[2/3]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-netflix-card-bg">
            <svg className="w-12 h-12 text-netflix-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          </div>
        )}

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2">
          <span className="text-xs font-medium text-white line-clamp-2">{title}</span>
        </div>

        {/* Play icon */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      <p className="mt-1.5 text-xs text-netflix-light-gray line-clamp-2 leading-tight group-hover:text-white transition-colors">
        {title}
      </p>
    </Link>
  );
}

export function MovieCardSkeleton() {
  return (
    <div className="flex-shrink-0 w-36 md:w-44">
      <div className="skeleton rounded-md aspect-[2/3]" />
      <div className="mt-1.5 skeleton h-3 rounded w-3/4" />
    </div>
  );
}
