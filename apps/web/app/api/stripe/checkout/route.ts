import { NextRequest, NextResponse } from 'next/server';

export async function POST(_req: NextRequest) {
  try {
    const secret = process.env.STRIPE_SECRET_KEY;
    const price = process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO;
    const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    if (!secret || !price) {
      return NextResponse.json({ error: 'Stripe envs missing' }, { status: 500 });
    }

    // lazy import to avoid bundling
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(secret, { apiVersion: '2024-06-20' });

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      success_url: `${site}/settings?stripe=success`,
      cancel_url: `${site}/settings?stripe=cancel`,
    });

    return NextResponse.json({ url: session.url });
  } catch (e: any) {
    return new NextResponse(String(e?.message || 'Stripe error'), { status: 500 });
  }
}
