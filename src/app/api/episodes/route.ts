import { NextRequest, NextResponse } from 'next/server';
import { getEpisodes } from '@/lib/providerLoader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const provider = searchParams.get('provider') || 'valorafilm';
  const url = searchParams.get('url') || '';

  if (!url) {
    return NextResponse.json({ error: 'url is required' }, { status: 400 });
  }

  try {
    const episodes = await getEpisodes({ providerValue: provider, url });
    return NextResponse.json(episodes);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load episodes' }, { status: 500 });
  }
}
