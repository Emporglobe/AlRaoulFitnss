// Placeholder Strava API helper functions.
// You can use these to fetch activities after storing tokens in your database.

export async function fetchStravaActivities(accessToken: string, after?: number) {
  const url = new URL('https://www.strava.com/api/v3/athlete/activities');
  if (after) url.searchParams.set('after', String(after));
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) throw new Error('Strava fetch failed');
  return res.json();
}