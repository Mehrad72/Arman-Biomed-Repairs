// Form handler for POST /api/request (called from worker/index.ts).
// Receives the repair form, verifies Turnstile, then notifies the technician
// via Telegram (message + photos) and email (Resend, photos attached).

import { categoryName, requesterTypes } from '../src/data/categories';

export interface Env {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  RESEND_API_KEY?: string;
  TECH_EMAIL?: string;
  EMAIL_FROM?: string; // optional; defaults to Resend's shared sender
  TURNSTILE_SECRET?: string;
}

const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 15 * 1024 * 1024;

const CONTACT_LABELS: Record<string, string> = { sms: '💬 پیامک', email: '✉️ ایمیل', whatsapp: 'واتس‌اپ', telegram: 'تلگرام' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const field = (fd: FormData, name: string, max: number) =>
  String(fd.get(name) ?? '').trim().slice(0, max);

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return json({ ok: false, error: 'bad_form' }, 400);
  }

  // Honeypot: pretend success for bots
  if (field(fd, 'website', 200)) return json({ ok: true });

  const lang = field(fd, 'lang', 5) === 'en' ? 'en' : 'fa';
  const data = {
    category: field(fd, 'category', 40),
    device: field(fd, 'device', 150),
    problem: field(fd, 'problem', 2000),
    since: field(fd, 'since', 200),
    name: field(fd, 'name', 100),
    phone: field(fd, 'phone', 25),
    email: field(fd, 'email', 150),
    city: field(fd, 'city', 100),
    address: field(fd, 'address', 200),
    contactMethod: field(fd, 'contactMethod', 20),
    requesterType: field(fd, 'requesterType', 20),
    org: field(fd, 'org', 150),
    time: field(fd, 'time', 100),
  };

  if (!data.category || !data.device || !data.problem || !data.name || !data.phone || !data.city) {
    return json({ ok: false, error: 'missing_fields' }, 400);
  }
  const digits = data.phone.replace(/[^\d۰-۹٠-٩]/g, '');
  if (digits.length < 7 || digits.length > 15) return json({ ok: false, error: 'bad_phone' }, 400);
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) data.email = '';
  if (data.contactMethod === 'email' && !data.email) return json({ ok: false, error: 'email_required' }, 400);

  // Photos
  const photos: File[] = [];
  let total = 0;
  for (const p of fd.getAll('photos')) {
    if (typeof p === 'string') continue;
    if (!p.type.startsWith('image/')) return json({ ok: false, error: 'bad_file_type' }, 400);
    if (p.size > MAX_PHOTO_BYTES) return json({ ok: false, error: 'file_too_large' }, 400);
    total += p.size;
    photos.push(p);
  }
  if (photos.length > MAX_PHOTOS || total > MAX_TOTAL_BYTES) return json({ ok: false, error: 'too_many_files' }, 400);

  // Turnstile
  const token = field(fd, 'cf-turnstile-response', 2048);
  if (env.TURNSTILE_SECRET) {
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    }).then((r) => r.json() as Promise<{ success: boolean }>).catch(() => ({ success: false }));
    if (!verify.success) return json({ ok: false, error: 'captcha_failed' }, 403);
  }

  // Reference number, e.g. R-261124-K7QX: shown to the customer and in every notification
  const ref = makeRef();
  const requester = (requesterTypes.fa as Record<string, string>)[data.requesterType] ?? data.requesterType;

  // Summary rows (always in Persian for the technician)
  const rows: [string, string][] = [
    ['شماره پیگیری', ref],
    ['دسته', categoryName(data.category, 'fa')],
    ['دستگاه', data.device],
    ['مشکل', data.problem],
    ['از کی / کد خطا', data.since],
    ['درخواست‌دهنده', requester],
    ['مرکز درمانی', data.org],
    ['نام', data.name],
    ['تلفن', data.phone],
    ['ایمیل', data.email],
    ['شهر / منطقه', data.city],
    ['آدرس / تقاطع', data.address],
    ['جواب از طریق', CONTACT_LABELS[data.contactMethod] ?? data.contactMethod],
    ['زمان پیگیری', data.time],
    ['زبان سایت', lang === 'fa' ? 'فارسی' : 'انگلیسی'],
    ['تعداد عکس', String(photos.length)],
  ].filter(([, v]) => v) as [string, string][];

  const jobs: Promise<void>[] = [];
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) jobs.push(sendTelegram(env, ref, rows, photos));
  if (env.RESEND_API_KEY && env.TECH_EMAIL) jobs.push(sendEmail(env, ref, data, rows, photos));

  if (!jobs.length) {
    console.error('No notification channel configured');
    return json({ ok: false, error: 'not_configured' }, 500);
  }

  const results = await Promise.allSettled(jobs);
  results.forEach((r) => r.status === 'rejected' && console.error('Notify failed:', r.reason));
  const anyOk = results.some((r) => r.status === 'fulfilled');
  return anyOk ? json({ ok: true, ref }) : json({ ok: false, error: 'delivery_failed' }, 502);
}

async function sendTelegram(env: Env, ref: string, rows: [string, string][], photos: File[]) {
  const api = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
  const text =
    '🔧 <b>درخواست تعمیر جدید</b>\n\n' +
    rows.map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join('\n') +
    // Hashtags make every request searchable/tappable in the Telegram chat
    `\n\n#درخواست_تعمیر #${ref.replace(/-/g, '_')}`;

  const res = await fetch(`${api}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: text.slice(0, 4096), parse_mode: 'HTML' }),
  });
  if (!res.ok) throw new Error(`Telegram sendMessage ${res.status}: ${await res.text()}`);

  if (!photos.length) return;
  const body = new FormData();
  body.append('chat_id', env.TELEGRAM_CHAT_ID!);
  if (photos.length === 1) {
    body.append('photo', photos[0], photos[0].name || 'photo.jpg');
    body.append('caption', ref);
    const r = await fetch(`${api}/sendPhoto`, { method: 'POST', body });
    if (!r.ok) console.error('Telegram sendPhoto failed', await r.text());
  } else {
    const media = photos.map((_, i) => ({ type: 'photo', media: `attach://p${i}`, ...(i === 0 ? { caption: ref } : {}) }));
    body.append('media', JSON.stringify(media));
    photos.forEach((p, i) => body.append(`p${i}`, p, p.name || `photo-${i + 1}.jpg`));
    const r = await fetch(`${api}/sendMediaGroup`, { method: 'POST', body });
    if (!r.ok) console.error('Telegram sendMediaGroup failed', await r.text());
  }
}

async function sendEmail(
  env: Env,
  ref: string,
  data: { device: string; name: string; email: string },
  rows: [string, string][],
  photos: File[],
) {
  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.8">
<h2 style="margin:0 0 12px">🔧 درخواست تعمیر جدید</h2>
<table cellpadding="6" style="border-collapse:collapse">
${rows.map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`).join('\n')}
</table></div>`;

  const attachments = await Promise.all(
    photos.map(async (p, i) => ({ filename: p.name || `photo-${i + 1}.jpg`, content: toBase64(await p.arrayBuffer()) })),
  );

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      // A fixed sender + subject tag make it easy to auto-file these into their own folder/label
      from: env.EMAIL_FROM || 'Repair Requests <onboarding@resend.dev>',
      to: [env.TECH_EMAIL],
      subject: `[Repair Request] ${ref} · ${data.device} — ${data.name}`.slice(0, 200),
      html,
      ...(data.email ? { reply_to: data.email } : {}),
      ...(attachments.length ? { attachments } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function makeRef(): string {
  const ymd = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rnd = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => alphabet[b % alphabet.length]).join('');
  return `R-${ymd}-${rnd}`;
}
