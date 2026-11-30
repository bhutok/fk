import { NextRequest, NextResponse } from 'next/server';
import { getCatalog } from '@/lib/providerLoader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const provider = req.nextUrl.searchParams.get('provider') || 'valorafilm';
  try {
    const data = await getCatalog(provider);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load catalog' }, { status: 500 });
  }
}
