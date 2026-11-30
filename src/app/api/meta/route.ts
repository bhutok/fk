import { NextRequest, NextResponse } from 'next/server';
import { getMeta } from '@/lib/providerLoader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const provider = searchParams.get('provider') || 'valorafilm';
  const link = searchParams.get('link') || '';

  if (!link) {
    return NextResponse.json({ error: 'link is required' }, { status: 400 });
  }

  try {
    const meta = await getMeta({ providerValue: provider, link });
    return NextResponse.json(meta);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load meta' }, { status: 500 });
  }
}
