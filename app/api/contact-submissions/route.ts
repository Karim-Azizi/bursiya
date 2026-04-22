import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const resendApiKey = process.env.RESEND_API_KEY;
const contactFromEmail = process.env.CONTACT_FROM_EMAIL;

if (!supabaseUrl) {
  throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_URL');
}

if (!serviceRoleKey) {
  throw new Error('Missing environment variable: SUPABASE_SERVICE_ROLE_KEY');
}

const adminSupabase = createClient(supabaseUrl, serviceRoleKey);

function buildConfirmationSubject(locale: string) {
  if (locale === 'fa') return 'تأیید دریافت پیام شما از Bursiya';
  if (locale === 'ps') return 'د Bursiya له خوا ستاسو د پیغام د ترلاسه کېدو تایید';
  return 'Bursiya received your message';
}

function buildConfirmationHtml(locale: string, fullName: string) {
  const safeName = fullName || 'Student';

  if (locale === 'fa') {
    return `
      <div style="font-family: Arial, sans-serif; line-height: 1.7;">
        <h2>سلام ${safeName}</h2>
        <p>پیام شما با موفقیت دریافت شد.</p>
        <p>تیم Bursiya به زودی درخواست یا پیام شما را بررسی خواهد کرد.</p>
        <p>با احترام<br/>Bursiya</p>
      </div>
    `;
  }

  if (locale === 'ps') {
    return `
      <div style="font-family: Arial, sans-serif; line-height: 1.7;">
        <h2>سلام ${safeName}</h2>
        <p>ستاسو پیغام په بریالیتوب سره ترلاسه شو.</p>
        <p>د Bursiya ټیم به ژر ستاسو پیغام یا غوښتنه وڅېړي.</p>
        <p>په درنښت<br/>Bursiya</p>
      </div>
    `;
  }

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.7;">
      <h2>Hello ${safeName}</h2>
      <p>Your message has been received successfully.</p>
      <p>The Bursiya team will review your request soon.</p>
      <p>Best regards,<br/>Bursiya</p>
    </div>
  `;
}

async function sendConfirmationEmail(
  to: string,
  locale: string,
  fullName: string
) {
  if (!resendApiKey) {
    console.error('Missing RESEND_API_KEY');
    return {
      success: false,
      error: 'Missing RESEND_API_KEY',
    };
  }

  if (!contactFromEmail) {
    console.error('Missing CONTACT_FROM_EMAIL');
    return {
      success: false,
      error: 'Missing CONTACT_FROM_EMAIL',
    };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: contactFromEmail,
      to: [to],
      subject: buildConfirmationSubject(locale),
      html: buildConfirmationHtml(locale, fullName),
    }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    console.error('Resend email failed:', result || response.statusText);
    return {
      success: false,
      error: result || response.statusText,
    };
  }

  return {
    success: true,
    data: result,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const payload = {
      full_name: String(body.full_name || '').trim(),
      email: String(body.email || '').trim(),
      phone: String(body.phone || '').trim() || null,
      whatsapp: String(body.whatsapp || '').trim() || null,
      country: String(body.country || '').trim() || null,
      city: String(body.city || '').trim() || null,
      study_level: String(body.study_level || '').trim(),
      school_name: String(body.school_name || '').trim() || null,
      field_of_study: String(body.field_of_study || '').trim() || null,
      purpose: String(body.purpose || '').trim() || null,
      message: String(body.message || '').trim(),
      preferred_language: ['en', 'fa', 'ps'].includes(body.preferred_language)
        ? body.preferred_language
        : 'en',
      updated_at: new Date().toISOString(),
    };

    if (
      !payload.full_name ||
      !payload.email ||
      !payload.study_level ||
      !payload.message
    ) {
      return NextResponse.json(
        { error: 'Missing required fields.' },
        { status: 400 }
      );
    }

    const { error: insertError } = await adminSupabase
      .from('contact_submissions')
      .insert({
        ...payload,
        created_at: new Date().toISOString(),
      });

    if (insertError) {
      console.error('Supabase insert error:', insertError.message);
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    const emailResult = await sendConfirmationEmail(
      payload.email,
      payload.preferred_language,
      payload.full_name
    );

    if (!emailResult.success) {
      return NextResponse.json({
        success: true,
        warning: 'Form saved, but confirmation email failed.',
        emailError: emailResult.error,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Form submitted and confirmation email sent successfully.',
    });
  } catch (error) {
    console.error('Contact submission route error:', error);

    return NextResponse.json(
      { error: 'Failed to submit contact form.' },
      { status: 500 }
    );
  }
}