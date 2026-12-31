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
export const MODEL_SPECS: Record<string, ModelSpec> = {
  'apple-iphone-11': { year: 2019, display: "6.1\" Liquid Retina LCD", chip: "Apple A13 Bionic", battery: "3110 mAh", src: 'https://www.gsmarena.com/apple_iphone_11-9848.php' },
  'apple-iphone-12': { year: 2020, display: "6.1\" Super Retina XDR OLED", chip: "Apple A14 Bionic", battery: "2815 mAh", storage: ["64 GB", "128 GB", "256 GB"], src: 'https://www.gsmarena.com/apple_iphone_12-10509.php' },
  'apple-iphone-13': { year: 2021, display: "6.1\" Super Retina XDR OLED", chip: "Apple A15 Bionic", battery: "3240 mAh", storage: ["128 GB", "256 GB", "512 GB"], src: 'https://www.gsmarena.com/apple_iphone_13-11103.php' },
  'apple-iphone-13-pro': { year: 2021, display: "6.1\" OLED, 120 Hz", chip: "Apple A15 Bionic", battery: "3095 mAh", storage: ["128 GB", "256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/apple_iphone_13_pro-11102.php' },
  'apple-iphone-14': { year: 2022, display: "6.1\" Super Retina XDR OLED", chip: "Apple A15 Bionic", battery: "3279 mAh", storage: ["128 GB", "256 GB", "512 GB"], src: 'https://www.gsmarena.com/apple_iphone_14-11861.php' },
  'apple-iphone-14-pro': { year: 2022, display: "6.1\" LTPO OLED, 120 Hz, Always-On", chip: "Apple A16 Bionic", battery: "3200 mAh", storage: ["128 GB", "256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/apple_iphone_14_pro-11860.php' },
  'apple-iphone-15': { year: 2023, display: "6.1\" Super Retina XDR OLED, 60 Hz", chip: "Apple A16 Bionic", battery: "3349 mAh", storage: ["128 GB", "256 GB", "512 GB"], src: 'https://www.gsmarena.com/apple_iphone_15-12559.php' },
  'apple-iphone-15-pro': { year: 2023, display: "6.1\" LTPO OLED, 120 Hz", chip: "Apple A17 Pro", battery: "3274 mAh", storage: ["128 GB", "256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/apple_iphone_15_pro-12557.php' },
  'apple-iphone-15-pro-max': { year: 2023, display: "6.7\" LTPO OLED", chip: "Apple A17 Pro", battery: "4441 mAh", storage: ["256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/apple_iphone_15_pro_max-12548.php' },
  'apple-iphone-16': { year: 2024, display: "6.1\" Super Retina XDR OLED", chip: "Apple A18", battery: "3561 mAh", storage: ["128 GB", "256 GB", "512 GB"], src: 'https://www.gsmarena.com/apple_iphone_16-13317.php' },
  'apple-iphone-16-pro': { year: 2024, display: "6.3\" LTPO Super Retina XDR OLED, 120 Hz", chip: "Apple A18 Pro", battery: "3582 mAh", storage: ["128 GB", "256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/apple_iphone_16_pro-13315.php' },
  'apple-iphone-16-pro-max': { year: 2024, display: "6.9\" LTPO Super Retina XDR OLED, 120 Hz", chip: "Apple A18 Pro", battery: "4685 mAh", storage: ["256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/apple_iphone_16_pro_max-13123.php' },
  'samsung-a346-a34-5g': { year: 2023, display: "6.6\" Super AMOLED, 120 Hz", chip: "MediaTek Dimensity 1080", battery: "5000 mAh", storage: ["128 GB", "256 GB"], src: 'https://www.gsmarena.com/samsung_galaxy_a34-12074.php' },
  'samsung-a546-a54-5g': { year: 2023, display: "6.4\" Super AMOLED, 120 Hz", chip: "Samsung Exynos 1380", battery: "5000 mAh", storage: ["128 GB", "256 GB"], src: 'https://www.gsmarena.com/samsung_galaxy_a54-12070.php' },
  'samsung-s23-s911-5g': { year: 2023, display: "6.1\" Dynamic AMOLED 2X, 120 Hz", chip: "Snapdragon 8 Gen 2", battery: "3900 mAh", storage: ["128 GB", "256 GB", "512 GB"], src: 'https://www.gsmarena.com/samsung_galaxy_s23-12082.php' },
  'samsung-s24-ultra': { year: 2024, display: "6.8\" Dynamic LTPO AMOLED 2X, 120 Hz", chip: "Snapdragon 8 Gen 3", battery: "5000 mAh", storage: ["256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/samsung_galaxy_s24_ultra-12771.php' },
  'xiaomi-xiaomi-13t': { year: 2023, display: "6.67\" AMOLED, 144 Hz", chip: "MediaTek Dimensity 8200 Ultra", battery: "5000 mAh", storage: ["256 GB"], src: 'https://www.gsmarena.com/xiaomi_13t-12389.php' },
  'xiaomi-xiaomi-14-5g': { year: 2024, display: "6.36\" LTPO OLED, 120 Hz", chip: "Snapdragon 8 Gen 3", battery: "4610 mAh", src: 'https://www.gsmarena.com/xiaomi_14-12626.php' },
  'redmi-redmi-note-12-4g': { year: 2023, display: "6.67\" AMOLED, 120 Hz", chip: "Snapdragon 685", battery: "5000 mAh", storage: ["64 GB", "128 GB", "256 GB"], src: 'https://www.gsmarena.com/xiaomi_redmi_note_12_4g-12188.php' },
  'redmi-redmi-13c': { year: 2023, display: "6.74\" IPS LCD, 90 Hz", chip: "MediaTek Helio G85", battery: "5000 mAh", storage: ["128 GB", "256 GB"], src: 'https://www.gsmarena.com/xiaomi_redmi_13c-12689.php' },
  'poco-poco-x6-pro-5g': { year: 2024, display: "6.67\" AMOLED, 120 Hz", chip: "MediaTek Dimensity 8300 Ultra", battery: "5000 mAh", storage: ["256 GB", "512 GB"], src: 'https://www.gsmarena.com/xiaomi_poco_x6_pro-12717.php' },
  'poco-poco-f6-pro': { year: 2024, display: "6.67\" AMOLED, 120 Hz (3200 x 1440)", chip: "Snapdragon 8 Gen 2", battery: "5000 mAh", storage: ["256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/xiaomi_poco_f6_pro-12992.php' },
  'honor-honor-x9b': { year: 2023, display: "6.78\" AMOLED, 120 Hz", chip: "Snapdragon 6 Gen 1", battery: "5800 mAh", storage: ["256 GB", "512 GB"], src: 'https://www.gsmarena.com/honor_x9b-12629.php' },
  'honor-honor-magic-5-pro': { year: 2023, display: "6.81\" LTPO OLED, 120 Hz", chip: "Snapdragon 8 Gen 2", battery: "5100 mAh", src: 'https://www.gsmarena.com/honor_magic5_pro-12148.php' },
  'realme-realme-c55': { year: 2023, display: "6.72\" IPS LCD, 90 Hz", chip: "MediaTek Helio G88", battery: "5000 mAh", src: 'https://www.gsmarena.com/realme_c55-12159.php' },
  'oneplus-oneplus-11': { year: 2023, display: "6.7\" LTPO3 AMOLED, 120 Hz", chip: "Snapdragon 8 Gen 2", battery: "5000 mAh", src: 'https://www.gsmarena.com/oneplus_11-11893.php' },
  'google-google-pixel-7a': { year: 2023, display: "6.1\" OLED, 90 Hz", chip: "Google Tensor G2", battery: "4385 mAh", storage: ["128 GB"], src: 'https://www.gsmarena.com/google_pixel_7a-12170.php' },
  'google-google-pixel-8': { year: 2023, display: "6.2\" OLED, 120 Hz", chip: "Google Tensor G3", battery: "4575 mAh", storage: ["128 GB", "256 GB"], src: 'https://www.gsmarena.com/google_pixel_8-12546.php' },
  'google-google-pixel-8-pro': { year: 2023, display: "6.7\" LTPO OLED, 120 Hz", chip: "Google Tensor G3", battery: "5050 mAh", storage: ["128 GB", "256 GB", "512 GB", "1 TB"], src: 'https://www.gsmarena.com/google_pixel_8_pro-12545.php' },
  'nokia-nokia-g20': { year: 2021, display: "6.52\" IPS LCD", chip: "MediaTek Helio G35", battery: "5050 mAh", storage: ["64 GB", "128 GB"], src: 'https://www.gsmarena.com/nokia_g20-10841.php' },
};
export const specOf = (id: string) => MODEL_SPECS[id];
