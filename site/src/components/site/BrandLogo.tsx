// Final round (owner, 14 Dec): "I want the real ones, not outlines". Every contact channel shows its real, full-colour
// mark: WhatsApp / WeChat / Instagram / Facebook / TikTok as app tiles in their own colours with the white glyph,
// the store phone as a green call tile, the website chat as our own yellow tile, and e-mail as the providers'
// logos overlapping (Gmail, Outlook, Yahoo — owner CC p.42), used everywhere e-mail appears.
export type BrandKey = 'wa' | 'wc' | 'call' | 'mail' | 'web' | 'instagram' | 'tiktok' | 'facebook';

export default function BrandLogo({ k, className = '' }: { k: BrandKey | string; className?: string }) {
  if (k === 'mail') {
    return (
      <span className={'blg-stack ' + className} aria-hidden="true">
        {['gmail', 'outlook', 'yahoo', 'mail-app'].map((n, i) => <i key={n} className={'blg-app a-' + n} style={{ zIndex: 4 - i }}><img src={'/assets/mail/' + n + '.webp'} alt="" /></i>)}
      </span>
    );
  }
  return <i className={'blg ' + k + ' ' + className} aria-hidden="true" />;
}
