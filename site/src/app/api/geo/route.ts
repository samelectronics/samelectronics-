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
  // R22 #18: the page may pass the public address its browser's own (WebRTC) route reports. A browser VPN or proxy extension only
  // moves page requests, so that address differs from the one this request came from. Only the yes/no answer is returned; neither
  // address is stored or sent anywhere.
  // An IPv4 and an IPv6 route of the same line are not compared (a dual-stack line is not a VPN): only addresses of the same kind count.
  const v6 = (a: string) => a.includes(':');
  const rtc = (new URL(req.url).searchParams.get('r') || '').split(',').map((a) => a.trim()).filter((a) => /^[0-9a-f.:]{3,45}$/i.test(a)).slice(0, 4);
  const same = ip ? rtc.filter((a) => v6(a) === v6(ip)) : [];
  // R23 #1 (owner: "Samsoom says VPN when I don't have it on"): carriers and IPv6 lines hand the browser's own route a neighbouring
  // address of the SAME network, so only the network part counts: the first two parts of an IPv4 address, the first two groups of IPv6.
  // Re-checked: mobile carriers' address pools differ even in the second part, so only the first part of an IPv4 address and
  // the first group of IPv6 count (a VPN exits through another provider, which differs there too).
  const netOf = (a: string) => (v6(a) ? a.toLowerCase().split(':')[0] : a.split('.')[0]);
  const split = same.length ? !same.some((a) => netOf(a) === netOf(ip)) : null;
  return NextResponse.json({ tz: h.get('x-vercel-ip-timezone') || null, cc: h.get('x-vercel-ip-country') || null, net, split }, { headers: { 'cache-control': 'no-store' } });
}
