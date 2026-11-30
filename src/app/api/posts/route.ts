import { NextRequest, NextResponse } from 'next/server';
import { getPosts, getSearchPosts } from '@/lib/providerLoader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const provider = searchParams.get('provider') || 'valorafilm';
  const search = searchParams.get('search');
  const filter = searchParams.get('filter') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  try {
    const posts = search
      ? await getSearchPosts({ providerValue: provider, searchQuery: search, page })
      : await getPosts({ providerValue: provider, filter, page });

    return NextResponse.json(posts);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load posts' }, { status: 500 });
  }
}
