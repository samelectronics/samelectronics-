'use client';
// When even the site frame fails: its own document, with the same card (styles inline, since global CSS is not loaded).
import ErrorScreen from '@/components/site/ErrorScreen';

const CSS = `body{margin:0;background:radial-gradient(900px 520px at 50% 8%,rgba(247,192,50,.10),rgba(247,192,50,0) 62%),linear-gradient(180deg,#2C2E31,#26282B 55%,#1A1B1D);font-family:Inter,system-ui,sans-serif;color:#26282B}
.ers{min-height:100vh;display:grid;place-items:center;padding:24px 16px;box-sizing:border-box}
.ers-card{position:relative;width:min(560px,100%);box-sizing:border-box;padding:32px 28px;border-radius:26px;background:#fff;box-shadow:0 30px 60px -30px rgba(38,40,43,.45)}
.ers-ic{display:grid;place-items:center;width:64px;height:64px;border-radius:18px;background:#F7C032;color:#26282B}
.ers-k{display:block;margin-top:18px;font:600 11px monospace;letter-spacing:.16em;color:#8A8E94}
.ers-h{margin:8px 0 10px;font:700 30px/1.1 system-ui,sans-serif}
.ers-why{margin:0;padding:12px 14px;border-radius:12px;background:#F6F6F7;font-size:15px;line-height:1.5}
.ers-p{color:#5D6166;font-size:15px;line-height:1.55}
.ers-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.ers-b{display:inline-flex;align-items:center;height:46px;padding:0 18px;border:0;border-radius:12px;background:#F2F3F4;color:#26282B;font:600 15px system-ui,sans-serif;text-decoration:none;cursor:pointer}
.ers-b.y{background:#F7C032}.ers-b.ghost{background:none;box-shadow:inset 0 0 0 1.5px rgba(38,40,43,.2)}
.ers-more{margin-top:16px;padding:0;border:0;background:none;color:#5D6166;font-size:13px;cursor:pointer}
.ers-card::after{content:'';position:absolute;left:24px;right:24px;bottom:0;height:3px;border-radius:3px;background:#F7C032;box-shadow:0 0 12px rgba(247,192,50,.7)}
@media (prefers-color-scheme:dark){.ers-card{background:#2B2D31;color:#F2F3F5}.ers-why{background:#34373C}.ers-p,.ers-more{color:#B4B8BE}.ers-b{background:#3A3D42;color:#F2F3F5}.ers-b.ghost{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22)}.ers-k{color:#9EA2A8}}
.ers-tech{white-space:pre-wrap;word-break:break-word;padding:12px;border-radius:10px;background:#26282B;color:#F2F3F4;font-size:12px}`;

export default function GlobalError({ error, retry, reset }: { error: unknown; retry?: () => void; reset?: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong · Sam Electronics</title>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        <ErrorScreen error={error} retry={retry || reset} bare />
      </body>
    </html>
  );
}
