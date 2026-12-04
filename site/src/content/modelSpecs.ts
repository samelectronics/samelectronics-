// Facts about each phone, tablet or watch (not about the part). ONLY confirmed facts live here: every entry names where it was checked,
// and a field that is not confirmed is simply left out (the panel shows what exists, never a placeholder). Filled brand by brand.
export type ModelSpec = {
  year?: number;            // release year
  display?: string;         // e.g. '6.9" LTPO Super Retina XDR OLED, 120 Hz'
  chip?: string;            // e.g. 'Apple A18 Pro'
  battery?: string;         // e.g. '4685 mAh'
  storage?: string[];       // e.g. ['256 GB', '512 GB', '1 TB']
  note?: string;            // one useful repair-shop fact (optional)
  src: string;              // where it was checked (a URL or manual name)
};
export const MODEL_SPECS: Record<string, ModelSpec> = {};
export const specOf = (id: string) => MODEL_SPECS[id];
