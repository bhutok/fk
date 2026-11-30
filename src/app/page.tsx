'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const Navbar = dynamic(() => import('@/components/Navbar'), { ssr: false });
const HeroBanner = dynamic(() => import('@/components/HeroBanner'), { ssr: false });
const MovieRow = dynamic(() => import('@/components/MovieRow'), { ssr: false });

interface CatalogItem {
  title: string;
  filter: string;
}

export default function HomePage() {
  const [activeProvider, setActiveProvider] = useState('valorafilm');
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [genres, setGenres] = useState<CatalogItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('filmku-provider');
    if (stored) setActiveProvider(stored);
  }, []);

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

  const rows = [...catalog.slice(0, 4), ...genres.slice(0, 3)];

  return (
    <main className="min-h-screen bg-netflix-dark">
      <Navbar />
      <HeroBanner provider={activeProvider} />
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
            <p className="text-sm">Loading catalog…</p>
          </div>
        )}
      </div>
    </main>
  );
}
