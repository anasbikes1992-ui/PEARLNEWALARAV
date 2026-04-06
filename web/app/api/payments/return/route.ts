import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());

  const apiUrl = new URL(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api/v1'}/payments/return`);
  Object.entries(params).forEach(([key, value]) => apiUrl.searchParams.set(key, value));

  const response = await fetch(apiUrl, { cache: 'no-store' });
  const data = response.ok ? await response.json() : { verified: false, status: 'failed' };

  return NextResponse.json(data, { status: response.ok ? 200 : 400 });
}
