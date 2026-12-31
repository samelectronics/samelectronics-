// The shop's own Google reviews and rating, shared by the Reviews section and the Google reviews pop-up.
// owner (27 Oct): the shop's own Google reviews (pasted by the owner). Live Google sync comes later with the database.
// [text, name, when]; an empty text = a star-only rating.
export const REVIEWS: [string, string, string][] = [
  ['Honestly, I don’t think you’ll find a better place in Dubai for phone spare parts than Sam Electronics. Their LCDs are top quality and at really good prices.', 'Mazen Choumari', 'a year ago'],
  ['Love my technicians Mansur, Sarwar, Ameer since 2010. Good job up to now, you’re the 👌 👍 😍', 'AXE CAPITAL', '2 months ago'],
  ['Best place in Dubai for LCDs and phone spare parts, no question. High quality, fair prices, professional service, and very friendly staff. Been specializing in LCDs for decades, and you can see the experience in their work.', 'Mana', 'a year ago'],
  ['Sam Electronics is hands down one of the best suppliers for phone spare parts in Dubai. They have been specializing in LCDs since 2003.', 'Mustafa', 'a year ago'],
  ['Very good. I had a broken iPad and when I went there the employees were very nice and they had original parts available for a good price compared to others.', 'Sam Al Choumari', '10 months ago'],
  ['Very good service', 'sarwar siddiqui', '3 months ago'],
  ['Güvenle alışveriş yapabilirsiniz', 'kirkor lort', 'a week ago'],
  ['Good service 🙌', 'Muhamme Finas', '9 months ago'],
  ['It’s very amusing', 'Tawas Khan', '7 months ago'],
  ['wery gd small prise', 'Abdul Razzak', 'a year ago'],
  ['Good service', 'Amir Deen', '9 months ago'],
  ['', 'Kamran Khan', '3 days ago'],
  ['', 'clancis fernandes', 'on Google'],
  ['', 'Coushigen Benji', '6 months ago'],
];
export const RATING = 4.9, COUNT = 128; // shown as the shop's Google rating until the live sync (sample, owner to confirm)
