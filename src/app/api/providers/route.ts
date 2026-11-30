import { NextResponse } from 'next/server';
import { getActiveProviders } from '@/lib/providerLoader';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const providers = getActiveProviders();
    return NextResponse.json(providers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load providers' }, { status: 500 });
  }
}
