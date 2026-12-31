// R6 Part E7 · the product shot (box + LCD) for each brand + manufacturer, as rendered by scripts/productshot/render.mjs
// into public/assets/shots/<id>-<240|480|960>.(webp|avif). The box is chosen by Manufacturer (Excel) and brand, per the
// owner's box photos (design/reference/boxes). TEMP = no photo yet (OEM, YK, Taiwan, Refurbished, OLED makers, Nokia):
// a neutral white box with a small Sam Electronics label until the owner sends one.
(function () {
  const shots = {
    'apple-sp': { box: 'apple-sp', lcd: 'iphone' },
    'apple-gx': { box: 'gx', lcd: 'iphone', label: 'GX-iPhone' },
    'apple-zy': { box: 'zy', lcd: 'iphone', label: 'iPhone' },
    'apple-temp': { box: 'temp', lcd: 'iphone', temp: true },
    'samsung-sp': { box: 'samsung-sp', lcd: 'frame' },
    'samsung-gx': { box: 'gx', lcd: 'plain', label: 'GX-Galaxy' },
    'samsung-zy': { box: 'zy', lcd: 'plain', label: 'Galaxy' },
    'samsung-temp': { box: 'temp', lcd: 'plain', temp: true },
    'google-sp': { box: 'svc-yellow', lcd: 'frame' },
    'xiaomi-sp': { box: 'xiaomi-sp', lcd: 'plain' },
    'huawei-sp': { box: 'huawei-sp', lcd: 'tabs' },
    'bbk-sp': { box: 'bbk-sp', lcd: 'plain' },
    'generic-gx': { box: 'gx', lcd: 'plain', label: 'GX' },
    'generic-zy': { box: 'zy', lcd: 'plain', label: 'LCD' },
    'generic-temp': { box: 'temp', lcd: 'plain', temp: true },
  };
  const SP = { apple: 'apple-sp', samsung: 'samsung-sp', google: 'google-sp', infinix: 'google-sp', tecno: 'google-sp', xiaomi: 'xiaomi-sp', redmi: 'xiaomi-sp', poco: 'xiaomi-sp', huawei: 'huawei-sp', honor: 'huawei-sp', oppo: 'bbk-sp', realme: 'bbk-sp', oneplus: 'bbk-sp', vivo: 'bbk-sp' };
  const pick = (brand, maker) => {
    const own = brand === 'apple' || brand === 'samsung' ? brand : 'generic';
    if (maker === 'service-pack') return SP[brand] || 'generic-temp';
    // owner (CC p.52, A59/A60): the blue Incell carton is only for Apple Incell, the black GX carton only for GX, and GX is Apple only,
    // so every other brand's non-Service-Pack screen stands in the plain white carton
    if (brand === 'apple' && maker === 'gx') return 'apple-gx';
    if (brand === 'apple' && maker === 'zy') return 'apple-zy';
    return own + '-temp';
  };
  // srcset helper: `base` = /assets/shots/<id>
  // Urgent 1: THE product pose (scripts/productshot/pose.html → public/assets/pose): carton behind, product in front,
  // both 20° right. Screens keep their brand / manufacturer box; every other part stands on its white carton.
  const PART = { BAT: 'part-bat', BCV: 'part-bcv', FLX: 'part-flx', CAM: 'part-cam', SML: 'part-sml', FRM: 'part-frm', BOARD: 'part-board' };
  // R22 #44 (owner: "a unique back cover for each phone brand"): a back cover wears its own brand's back (colour, camera island, wordmark)
  const BCV_BR = { apple: 1, samsung: 1, xiaomi: 1, redmi: 1, poco: 1, huawei: 1, honor: 1, oppo: 1, oneplus: 1, vivo: 1, tecno: 1, infinix: 1, realme: 1, nokia: 1, google: 1 };
  // R25 #3 (owner: "a dedicated render per sub-part with its own carton title; only screen, back cover and camera differ per brand"):
  // a part shows its own sub-part on a carton printed with its name (sub-<pid>); back covers and the rear camera in their brand's version
  const SUBBR = { p04: 1, p05: 1, p06: 1, p10: 1 };
  // R53 (owner: "older phones"): a back cover shows ITS OWN phone's cover (camera, colour), rendered per model: cover-<model>; with the
  // middle frame: chassis-<model>. A model without its own picture falls back to its brand's.
  const OWN = new Set('apple-iphone-11 apple-iphone-12 apple-iphone-13 apple-iphone-13-pro apple-iphone-14 apple-iphone-14-pro apple-iphone-15 apple-iphone-15-pro apple-iphone-15-pro-max apple-iphone-16 apple-iphone-16-pro apple-iphone-16-pro-max google-google-pixel-7a google-google-pixel-8 google-google-pixel-8-pro honor-honor-magic-5-pro honor-honor-x9b huawei-huawei-nova-9e huawei-huawei-p30-lite nokia-nokia-g20 oneplus-oneplus-11 oppo-oppo-a78-4g oppo-reno-11-5g poco-poco-f6-pro poco-poco-x6-pro-5g realme-realme-12-pro realme-realme-c55 redmi-redmi-13c redmi-redmi-note-12-4g redmi-redmi-note-13-5g samsung-a145p-a145r-a14-4g-2023 samsung-a346-a34-5g samsung-a546-a54-5g samsung-s23-s911-5g samsung-s24-ultra xiaomi-xiaomi-13t xiaomi-xiaomi-14-5g'.split(' ')), OWNF = new Set('apple-iphone-13 apple-iphone-13-pro apple-iphone-14 apple-iphone-14-pro apple-iphone-15 apple-iphone-15-pro apple-iphone-15-pro-max apple-iphone-16 apple-iphone-16-pro apple-iphone-16-pro-max google-google-pixel-8 google-google-pixel-8-pro honor-honor-magic-5-pro oneplus-oneplus-11 oppo-reno-11-5g poco-poco-f6-pro poco-poco-x6-pro-5g realme-realme-12-pro samsung-a546-a54-5g samsung-s23-s911-5g samsung-s24-ultra xiaomi-xiaomi-13t xiaomi-xiaomi-14-5g'.split(' '));
  const own = (part, model) => (part === 'p04' && OWN.has(model) ? 'cover-' + model : part === 'p06' && OWNF.has(model) ? 'chassis-' + model : '');
  const forPart = (part, cat, brand, maker, model) => own(part, model) || (cat === 'SCR' || !/^p\d\d$/.test(part || '') ? forCat(cat, brand, maker) : 'sub-' + part + (SUBBR[part] && BCV_BR[brand] ? '-' + brand : ''));
  const forCat = (cat, brand, maker) => (cat === 'SCR' ? pick(brand, maker) : (cat === 'BCV' || cat === 'CAM' || cat === 'BAT') && BCV_BR[brand] ? 'part-' + cat.toLowerCase() + '-' + brand : PART[cat] || 'part-sml');
  // owner (27 Oct): every pose has an Arabic twin (<id>-ar), the carton peeking out on the right; chosen by the page language
  const isAr = () => typeof document !== 'undefined' && document.documentElement.lang === 'ar';
  const url = (id, w) => '/assets/pose/' + id + (isAr() && !/^(sub)?solo-/.test(id) ? '-ar' : '') + '-' + (w <= 240 ? 240 : w <= 480 ? 480 : 960) + '.webp';
  // switching language swaps every pose image already on the page (new ones read the language through url())
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('se:lang', () => { const ar = isAr(), fix = (u) => u.replace(/\/assets\/pose\/([a-z0-9-]+?)(-ar)?-(240|480|960)\.webp/g, (m, id, _a, w) => '/assets/pose/' + id + (ar && !/^(sub)?solo-/.test(id) ? '-ar' : '') + '-' + w + '.webp');
    document.querySelectorAll('img[src*="/assets/pose/"], img[srcset*="/assets/pose/"]').forEach((im) => { if (im.getAttribute('src')) im.setAttribute('src', fix(im.getAttribute('src'))); if (im.getAttribute('srcset')) im.setAttribute('srcset', fix(im.getAttribute('srcset'))); });
    document.querySelectorAll('[style*="/assets/pose/"]').forEach((el) => el.setAttribute('style', fix(el.getAttribute('style')))); });
  // the parts-library index (0 Screen · 1 Frame · 2 Flex · 3 Board · 4 Battery · 5 Cameras · 6 Small parts · 7 Back glass) → its pose
  const IDX = ['samsung-sp' /* owner (27 Oct): the screen ad uses the Service Pack box */, 'part-frm', 'part-flx', 'part-board', 'part-bat', 'part-cam', 'part-sml', 'part-bcv'];
  const byIndex = (i, w) => (IDX[i] ? url(IDX[i], w || 480) : '');
  const byKind = (k, w) => (k === 'aud' ? url('part-aud', w || 480) : k === 'acc' ? url('part-acc', w || 480) : k === 'rep' ? url('rep-crack', w || 480) : k === 'tol' ? url('part-tools', w || 480) : byIndex({ scr: 0, frm: 1, flx: 2, board: 3, bat: 4, cam: 5, sml: 6, bcv: 7 }[k], w));
  // the standard stage: every pose shares one frame; the subject sits in this part of it [x, y, w, h, aspect]
  const STD = [0.07, 0.13, 0.86, 0.76, 1];
  window.SE_SHOTS = { shots, pick, forCat, forPart, own, url, byIndex, byKind, STD };
})();
