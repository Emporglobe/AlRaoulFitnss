import Stripe from 'stripe';
import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });
export async function GET() {
  const prices = await stripe.prices.list({ active: true, expand: ['data.product'] });
  return NextResponse.json({ prices: prices.data });
}
