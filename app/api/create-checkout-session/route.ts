import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const allowedLocales = ['en', 'fa', 'ps'];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      scholarshipId,
      scholarshipTitle,
      scholarshipSlug,
      price,
      locale,
    } = body;

    if (!scholarshipSlug || scholarshipSlug.trim() === '') {
      return NextResponse.json(
        { error: 'Missing scholarship slug' },
        { status: 400 }
      );
    }

    const amount = Math.round(Number(price));
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid price' },
        { status: 400 }
      );
    }

    const cleanLocale =
      allowedLocales.includes(locale) ? locale : 'en';

    const cleanSlug = encodeURIComponent(scholarshipSlug.trim());

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const successUrl = `${baseUrl}/${cleanLocale}/scholarships/${cleanSlug}?payment=success`;
    const cancelUrl = `${baseUrl}/${cleanLocale}/scholarships/${cleanSlug}?payment=cancelled`;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: scholarshipTitle || 'Scholarship Access',
              description: scholarshipTitle
                ? `Unlock full details for ${scholarshipTitle}`
                : 'Unlock full scholarship details',
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        scholarshipId: scholarshipId || '',
        scholarshipSlug: scholarshipSlug || '',
        locale: cleanLocale,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Stripe error:', error?.message || error);

    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}