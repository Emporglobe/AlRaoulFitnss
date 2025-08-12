import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  if (!code) {
    return NextResponse.json({ error: 'No code provided' }, { status: 400 });
  }
  // In a real implementation you would exchange the code for an access token
  // and associate it with the authenticated client in your database.
  // Here we simply return the code in a JSON response.
  return NextResponse.json({ code });
}