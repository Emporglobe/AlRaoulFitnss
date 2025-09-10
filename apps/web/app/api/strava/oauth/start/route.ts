import { NextResponse } from 'next/server'

export async function GET() {
  const cid = process.env.STRAVA_CLIENT_ID!
  const redirect = process.env.STRAVA_REDIRECT_URI!
  const scope = 'read,activity:read,activity:read_all'
  const url = new URL('https://www.strava.com/oauth/authorize')
  url.searchParams.set('client_id', cid)
  url.searchParams.set('redirect_uri', redirect)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('approval_prompt', 'auto')
  url.searchParams.set('scope', scope)
  return NextResponse.redirect(url.toString(), { status: 302 })
}
