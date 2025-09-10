import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { supabase } from '@/lib/supabase';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get('stripe-signature')!;
  let event: Stripe.Event;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });
  try {
    event = stripe.webhooks.constructEvent(raw, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  await supabase.from('stripe_events').insert({ idempotency_key: event.id, type: event.type, payload: event });

  switch (event.type) {
    case 'checkout.session.completed': {
      const s = event.data.object as Stripe.Checkout.Session;
      const subId = s.subscription as string;
      const customerId = s.customer as string;
      const email = s.customer_details?.email || '';
      await supabase.from('subscriptions').upsert({
        email,
        stripe_customer_id: customerId,
        stripe_subscription_id: subId,
        status: 'active'
      }, { onConflict: 'stripe_subscription_id' });
      break;
    }
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      await supabase.from('subscriptions').upsert({
        stripe_subscription_id: sub.id,
        stripe_customer_id: sub.customer as string,
        status: sub.status
      }, { onConflict: 'stripe_subscription_id' });
      break;
    }
  }
  return NextResponse.json({ received: true });
}
