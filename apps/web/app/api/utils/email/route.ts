// apps/web/app/api/utils/email/route.ts
import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    const { to, subject, text, html } = await req.json();

    if (!process.env.SMTP_HOST) {
      return NextResponse.json({ ok:false, error:'SMTP env not set (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM)' }, { status: 500 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST!,
      port: Number(process.env.SMTP_PORT || 587),
      secure: !!(process.env.SMTP_SECURE === 'true'),
      auth: {
        user: process.env.SMTP_USER!,
        pass: process.env.SMTP_PASS!,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: subject || 'PhD Coach',
      text: text || '',
      html: html || `<pre>${(text || '').replace(/[<>&]/g, s => ({'<':'&lt;','>':'&gt;','&':'&amp;'} as any)[s])}</pre>`,
    });

    return NextResponse.json({ ok:true, id: info.messageId });
  } catch (e:any) {
    return NextResponse.json({ ok:false, error: e?.message || 'send failed' }, { status: 500 });
  }
}
