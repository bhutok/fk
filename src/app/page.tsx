'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import MovieRow from '@/components/MovieRow';
import { useProviderStore } from '@/store/providerStore';

interface CatalogItem {
  title: string;
  filter: string;
}

export default function HomePage() {
  const { activeProvider } = useProviderStore();
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [genres, setGenres] = useState<CatalogItem[]>([]);

  useEffect(() => {
    setCatalog([]);
    setGenres([]);
    fetch(`/api/catalog?provider=${encodeURIComponent(activeProvider)}`)
      .then((r) => r.json())
      .then((data) => {
        setCatalog(data.catalog || []);
        setGenres((data.genres || []).slice(0, 6));
      })
      .catch(() => {});
  }, [activeProvider]);

  const rows = [
    ...catalog.slice(0, 4),
    ...genres.slice(0, 3),
  ];

  return (
    <main className="min-h-screen bg-netflix-dark">
      <Navbar />

      {/* Hero */}
      <HeroBanner provider={activeProvider} />

      {/* Content rows */}
      <div className="relative z-10 -mt-6 pb-16">
        {rows.map((item) => (
          <MovieRow
            key={`${activeProvider}-${item.filter}`}
            title={item.title}
            provider={activeProvider}
            filter={item.filter}
          />
        ))}

        {rows.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-netflix-gray">
            <svg className="w-12 h-12 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.361a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
            </svg>
            <p className="text-sm">Loading catalog…</p>
          </div>
        )}
      </div>
    </main>
  );
}
