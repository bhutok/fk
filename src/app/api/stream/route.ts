import { NextRequest, NextResponse } from 'next/server';
import { getStream } from '@/lib/providerLoader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const provider = searchParams.get('provider') || 'valorafilm';
  const link = searchParams.get('link') || '';
  const type = searchParams.get('type') || 'movie';

  if (!link) {
    return NextResponse.json({ error: 'link is required' }, { status: 400 });
  }

  try {
    const streams = await getStream({ providerValue: provider, link, type });
    return NextResponse.json(streams);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load streams' }, { status: 500 });
  }
}
