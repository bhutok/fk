'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProviderStore } from '@/store/providerStore';

interface Provider {
  display_name: string;
  value: string;
}

export default function Navbar() {
  const router = useRouter();
  const { activeProvider, setActiveProvider } = useProviderStore();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/providers')
      .then((r) => r.json())
      .then(setProviders)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-netflix-dark shadow-2xl' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0">
          <span className="text-netflix-red font-black text-2xl tracking-tight select-none">
            FILMKU
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6 ml-4">
          <Link href="/" className="text-sm text-netflix-light-gray hover:text-white transition-colors">
            Home
          </Link>
          <Link href="/search" className="text-sm text-netflix-light-gray hover:text-white transition-colors">
            Browse
          </Link>
        </div>

        <div className="flex-1" />

        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center">
          <div className="relative">
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films…"
              className="bg-black/60 border border-white/20 text-white placeholder-netflix-gray text-sm rounded-md px-3 py-1.5 w-52 focus:w-72 focus:outline-none focus:border-white/50 transition-all duration-300"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-netflix-gray hover:text-white">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
        </form>

        {/* Provider switcher */}
        <div className="relative">
          <select
            value={activeProvider}
            onChange={(e) => setActiveProvider(e.target.value)}
            className="bg-netflix-card-bg border border-white/20 text-white text-sm rounded-md px-3 py-1.5 cursor-pointer focus:outline-none focus:border-netflix-red appearance-none pr-7"
            style={{ maxWidth: '160px' }}
          >
            {providers.map((p) => (
              <option key={p.value} value={p.value}>
                {p.display_name}
              </option>
            ))}
          </select>
          <svg
            className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-netflix-gray pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-white"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-netflix-dark border-t border-white/10 px-4 py-4 space-y-3">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films…"
              className="w-full bg-netflix-card-bg border border-white/20 text-white placeholder-netflix-gray text-sm rounded-md px-3 py-2 focus:outline-none focus:border-white/50"
            />
          </form>
          <Link href="/" className="block text-sm text-netflix-light-gray" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link href="/search" className="block text-sm text-netflix-light-gray" onClick={() => setMenuOpen(false)}>
            Browse
          </Link>
        </div>
      )}
    </nav>
  );
}
