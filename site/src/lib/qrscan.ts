// Reading a QR code with the camera or from a photo, in every browser. Where the browser has its own reader it is used (it also reads
// barcodes); Safari, iPhones and most laptops have none, so there a small reader is loaded the moment it is needed.
type Found = { rawValue: string }[];
type Reader = (src: HTMLVideoElement | ImageBitmap) => Promise<string | null>;

async function reader(formats: string[]): Promise<Reader> {
  const BD = (window as unknown as { BarcodeDetector?: { new (o: { formats: string[] }): { detect: (s: CanvasImageSource) => Promise<Found> }; getSupportedFormats?: () => Promise<string[]> } }).BarcodeDetector;
  if (BD) try { const can = (await BD.getSupportedFormats?.()) || []; if (can.includes('qr_code')) { const det = new BD({ formats: formats.filter((f) => can.includes(f)) }); return async (s) => (await det.detect(s))[0]?.rawValue || null; } } catch { /* use the small reader */ }
  const read = (await import('jsqr')).default, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!;
  return async (s) => { const w = 'videoWidth' in s ? s.videoWidth : s.width, h = 'videoHeight' in s ? s.videoHeight : s.height; if (!w || !h) return null;
    const k = Math.min(1, 720 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); g.drawImage(s, 0, 0, c.width, c.height); return read(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data || null; };
}

/** opens the camera into `video` and calls `found` once with what the code says; `fail` when there is no camera. Returns the stop function. */
export function scanCode(video: HTMLVideoElement, found: (text: string) => void, fail: () => void, formats = ['qr_code']): () => void {
  let stream: MediaStream | null = null, timer = 0, dead = false;
  (async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return fail();
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (dead) { s.getTracks().forEach((t) => t.stop()); return; }
      stream = s; video.srcObject = s; await video.play().catch(() => {}); const read = await reader(formats);
      const look = async () => { if (dead) return; const t = await read(video).catch(() => null); if (dead) return; if (t) { dead = true; found(t); return; } timer = window.setTimeout(look, 160); };
      look();
    } catch { if (!dead) fail(); }
  })();
  return () => { dead = true; window.clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
}

/** the code in a photo or a screenshot, or null */
export async function codeInPhoto(f: File): Promise<string | null> { try { const b = await createImageBitmap(f); return await (await reader(['qr_code']))(b); } catch { return null; } }
