import type { Metadata } from 'next';
import Emotes from './Emotes';

// R32 F4 (owner: "test the emotes he does"): every Samsoom emote and every pop-up story, on a light and a dark card,
// so they can be checked side by side. Not linked anywhere, not indexed.
export const metadata: Metadata = { title: 'Samsoom emotes · Sam Electronics', robots: { index: false, follow: false } };
export default function Page() { return <Emotes />; }
