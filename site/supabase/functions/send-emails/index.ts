// Sam Electronics · automated e-mails (Supabase Edge Function, Deno). Sends everything waiting in `email_queue` through
// Resend: orders and every status change, repairs, messages, applications, alerts. The designs are in templates.mjs.
// Deploy: supabase functions deploy send-emails
// Secrets: RESEND_API_KEY · MAIL_FROM ("Sam Electronics <orders@your-domain>") · TEAM_EMAIL (optional: the shop's own
// mailbox gets a copy of every new order)
// Run it every minute: Supabase → Database → Cron (pg_cron) → net.http_post to this function's URL.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { render } from './templates.mjs';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const FROM = Deno.env.get('MAIL_FROM') || 'Sam Electronics <onboarding@resend.dev>', TEAM = Deno.env.get('TEAM_EMAIL');
const mail = (to: string, [subject, html]: [string, string], key: string) => fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + Deno.env.get('RESEND_API_KEY'), 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify({ from: FROM, to, subject, html, reply_to: 'samelectronics.uae@gmail.com' }) });

Deno.serve(async () => {
  // only the last day: the first run after connecting must not send old test orders to anybody
  const since = new Date(Date.now() - 864e5).toISOString();
  const { data: jobs } = await sb.from('email_queue').select('*').is('sent_at', null).gte('created_at', since).order('created_at').limit(25);
  let sent = 0; const done = (id: string, error?: string) => sb.from('email_queue').update({ sent_at: new Date().toISOString(), error: error || null }).eq('id', id);
  for (const j of jobs || []) {
    const m = render(j.template, j.data) as [string, string] | null | undefined;
    if (!m) { await done(j.id, m === null ? 'no e-mail for this step' : 'unknown template'); continue; }
    const r = await mail(j.to_email, m, 'q-' + j.id);
    if (!r.ok) { await sb.from('email_queue').update({ error: (await r.text()).slice(0, 500) }).eq('id', j.id); continue; }
    sent++; await done(j.id);
    if (TEAM && j.template === 'order-received') await mail(TEAM, render('team-order', j.data) as [string, string], 't-' + j.id).catch(() => null);
  }
  return new Response(JSON.stringify({ sent }), { headers: { 'Content-Type': 'application/json' } });
});
