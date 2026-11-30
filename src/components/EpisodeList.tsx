'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Episode {
  title: string;
  url: string;
  episode?: number;
  season?: number;
}

interface EpisodeListProps {
  provider: string;
  episodeUrl: string;
  filmTitle?: string;
}

export default function EpisodeList({ provider, episodeUrl, filmTitle }: EpisodeListProps) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [season, setSeason] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(
      `/api/episodes?provider=${encodeURIComponent(provider)}&url=${encodeURIComponent(episodeUrl)}`
    )
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setEpisodes(list);
        // detect seasons
        const seasons = [...new Set(list.map((e: Episode) => e.season).filter(Boolean))];
        if (seasons.length > 0) setSeason(seasons[0] as number);
      })
      .catch(() => setEpisodes([]))
      .finally(() => setLoading(false));
  }, [provider, episodeUrl]);

  const seasons = [...new Set(episodes.map((e) => e.season).filter(Boolean))] as number[];
  const filtered = season ? episodes.filter((e) => e.season === season) : episodes;

  if (loading) {
    return (
      <div className="mt-6">
        <div className="skeleton h-5 w-32 rounded mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-10 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!episodes.length) return null;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Episodes</h3>

        {seasons.length > 1 && (
          <select
            value={season ?? ''}
            onChange={(e) => setSeason(Number(e.target.value))}
            className="bg-netflix-card-bg border border-white/20 text-white text-sm rounded px-2 py-1 focus:outline-none"
          >
            {seasons.map((s) => (
              <option key={s} value={s}>
                Season {s}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {filtered.map((ep, i) => (
          <Link
            key={`${ep.url}-${i}`}
            href={`/player?provider=${encodeURIComponent(provider)}&link=${encodeURIComponent(ep.url)}&title=${encodeURIComponent(ep.title || filmTitle || '')}`}
            className="group bg-netflix-card-bg hover:bg-netflix-hover-bg rounded px-3 py-2.5 text-sm text-netflix-light-gray hover:text-white transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4 text-netflix-gray group-hover:text-netflix-red flex-shrink-0 transition-colors" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            <span className="truncate">{ep.title || `Episode ${ep.episode || i + 1}`}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
