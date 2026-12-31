// The picture of a part by its code, as a plain JPEG on a soft tile, for places that cannot show WebP or run the shop's
// scripts: order e-mails first of all (Outlook). /api/part-picture/SE-IP14-SCR-AQ
import sharp from 'sharp';
import { catalog } from '@/lib/seo';

export const runtime = 'nodejs';
const TILE = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E9ECEF"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/></svg>');

// the picture is fetched from the site itself, never read from disk: a path on disk would pack every picture into this function
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, p = catalog().parts.find((x) => x.id === id), src = p?.imgBig || p?.img || '';
  const head = { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400, s-maxage=604800' };
  const m = src.match(/^\/assets\/pose\/([\w.-]+\.webp)$/);
  try {
    const r = await fetch(new URL(m ? src : '/assets/se-logo-email.png', req.url)); if (!r.ok) throw new Error(String(r.status)); const file = Buffer.from(await r.arrayBuffer());
    const pic = await sharp(file).trim({ threshold: 90 }).resize(m ? 208 : 130, m ? 208 : 130, { fit: 'inside' }).toBuffer();
    return new Response(new Uint8Array(await sharp(TILE).composite([{ input: pic, gravity: 'centre' }]).jpeg({ quality: 86 }).toBuffer()), { headers: head });
  } catch { return new Response(null, { status: 404 }); }
}
