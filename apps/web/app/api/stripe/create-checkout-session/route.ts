import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export async function POST() {
  try {
    const url = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [
        { price: process.env.STRIPE_PRICE_ID || 'price_xxx', quantity: 1 }
      ],
      success_url: `${url}/settings?status=success`,
      cancel_url: `${url}/settings?status=cancel`,
    })
    return NextResponse.json({ id: session.id, url: session.url })
  } catch (e:any) {
    return NextResponse.json({ error: e?.message ?? 'stripe error' }, { status: 400 })
  }
}
