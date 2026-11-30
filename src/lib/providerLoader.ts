import path from 'path';
import axios from 'axios';
import * as cheerio from 'cheerio';

const PROVIDERS_DIR = path.join(process.cwd(), 'providers-dist');

export interface ProviderManifest {
  display_name: string;
  value: string;
  version: string;
  icon: string;
  type: string;
  disabled: boolean;
}

export interface Post {
  title: string;
  link: string;
  image: string;
}

export interface StreamItem {
  url: string;
  type: 'hls' | 'mp4' | 'embed' | 'iframe' | string;
  quality?: string;
  server?: string;
  headers?: Record<string, string>;
}

export interface Meta {
  title: string;
  image?: string;
  description?: string;
  rating?: string;
  tags?: string[];
  cast?: string[];
  type?: 'movie' | 'series' | string;
  imdbId?: string;
  year?: string;
}

export interface Episode {
  title: string;
  url: string;
  episode?: number;
  season?: number;
}

export interface CatalogItem {
  title: string;
  filter: string;
}

function makeProviderContext() {
  const commonHeaders = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
  };

  const axiosInstance = axios.create({
    timeout: 15000,
    headers: commonHeaders,
  });

  return {
    axios: axiosInstance,
    cheerio,
    commonHeaders,
    openWebView: async (_url: string) => null,
  };
}

function loadModule(providerValue: string, moduleName: string) {
  const modulePath = path.join(PROVIDERS_DIR, providerValue, `${moduleName}.js`);
  // Clear require cache to avoid stale modules
  delete require.cache[require.resolve(modulePath)];
  return require(modulePath);
}

export function getManifest(): ProviderManifest[] {
  const manifestPath = path.join(process.cwd(), 'manifest.json');
  const data = require(manifestPath);
  return data;
}

export function getActiveProviders(): ProviderManifest[] {
  return getManifest().filter((p) => !p.disabled);
}

export async function getCatalog(providerValue: string) {
  try {
    const mod = loadModule(providerValue, 'catalog');
    return {
      catalog: (mod.catalog || []) as CatalogItem[],
      genres: (mod.genres || []) as CatalogItem[],
    };
  } catch (e) {
    console.error(`getCatalog error for ${providerValue}:`, e);
    return { catalog: [], genres: [] };
  }
}

export async function getPosts(params: {
  providerValue: string;
  filter?: string;
  page?: number;
  signal?: AbortSignal;
}): Promise<Post[]> {
  const { providerValue, filter = '', page = 1, signal } = params;
  try {
    const mod = loadModule(providerValue, 'posts');
    const providerContext = makeProviderContext();
    return await mod.getPosts({ filter, page, providerValue, signal, providerContext });
  } catch (e) {
    console.error(`getPosts error for ${providerValue}:`, e);
    return [];
  }
}

export async function getSearchPosts(params: {
  providerValue: string;
  searchQuery: string;
  page?: number;
  signal?: AbortSignal;
}): Promise<Post[]> {
  const { providerValue, searchQuery, page = 1, signal } = params;
  try {
    const mod = loadModule(providerValue, 'posts');
    const providerContext = makeProviderContext();
    return await mod.getSearchPosts({ searchQuery, page, providerValue, signal, providerContext });
  } catch (e) {
    console.error(`getSearchPosts error for ${providerValue}:`, e);
    return [];
  }
}

export async function getMeta(params: {
  providerValue: string;
  link: string;
  signal?: AbortSignal;
}): Promise<Meta | null> {
  const { providerValue, link, signal } = params;
  try {
    const mod = loadModule(providerValue, 'meta');
    const providerContext = makeProviderContext();
    return await mod.getMeta({ link, providerContext, signal });
  } catch (e) {
    console.error(`getMeta error for ${providerValue}:`, e);
    return null;
  }
}

export async function getStream(params: {
  providerValue: string;
  link: string;
  type?: string;
  signal?: AbortSignal;
}): Promise<StreamItem[]> {
  const { providerValue, link, type = 'movie', signal } = params;
  try {
    const mod = loadModule(providerValue, 'stream');
    const providerContext = makeProviderContext();
    const result = await mod.getStream({ link, type, signal, providerContext });
    return Array.isArray(result) ? result : [];
  } catch (e) {
    console.error(`getStream error for ${providerValue}:`, e);
    return [];
  }
}

export async function getEpisodes(params: {
  providerValue: string;
  url: string;
  signal?: AbortSignal;
}): Promise<Episode[]> {
  const { providerValue, url, signal } = params;
  try {
    const mod = loadModule(providerValue, 'episodes');
    const providerContext = makeProviderContext();
    const result = await mod.getEpisodes({ url, providerContext, signal });
    return Array.isArray(result) ? result : [];
  } catch (e) {
    console.error(`getEpisodes error for ${providerValue}:`, e);
    return [];
  }
}
