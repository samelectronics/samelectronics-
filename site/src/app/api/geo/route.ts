// Owner (17 Nov): where the visitor's connection comes from, as Vercel already knows it (no outside service).
// Only the time zone, the country code and a short one-way network tag are returned; the IP address itself is never
// sent back or stored. The tag (a salted hash, 8 characters) only lets the page notice that the network CHANGED
// mid-visit, which is what happens the moment a VPN is switched on (owner, 15 Dec: "it must work as soon as I turn on VPN").
import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
export const dynamic = 'force-dynamic';
export function GET(req: Request) {
  const h = req.headers;
  const ip = (h.get('x-forwarded-for') || h.get('x-real-ip') || '').split(',')[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  const net = ip ? createHash('sha256').update('se-net|' + day + '|' + ip).digest('hex').slice(0, 8) : null;
  return NextResponse.json({ tz: h.get('x-vercel-ip-timezone') || null, cc: h.get('x-vercel-ip-country') || null, net }, { headers: { 'cache-control': 'no-store' } });
}
