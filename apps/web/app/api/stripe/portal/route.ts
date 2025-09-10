import Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });
export async function POST(req: NextRequest) {
  const { customerId } = await req.json();
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/billing`
  });
  return NextResponse.json({ url: session.url });
}
