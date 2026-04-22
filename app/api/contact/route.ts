import { NextRequest, NextResponse } from 'next/server';
import { contactService } from '@/services/contact.service';

const allowedLocales = ['en', 'fa', 'ps'] as const;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim();
    const subject = String(body?.subject || '').trim();
    const message = String(body?.message || '').trim();
    const locale = allowedLocales.includes(body?.locale) ? body.locale : 'en';

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 }
      );
    }

    await contactService.create({
      name,
      email,
      subject,
      message,
      locale,
    });

    return NextResponse.json({
      success: true,
      message: 'Message sent successfully.',
    });
  } catch (error: any) {
    console.error('Contact API error:', error?.message || error);

    return NextResponse.json(
      { error: 'Failed to send message.' },
      { status: 500 }
    );
  }
}