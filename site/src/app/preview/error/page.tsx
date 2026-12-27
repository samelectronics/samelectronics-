import type { Metadata } from 'next';
import Boom from './Boom';

// R32 F4 (owner: "test the message that pops up when the whole site crashes"): opening this page crashes it on purpose,
// so the real error screen (app/error.tsx) shows exactly as a visitor would see it. Not linked anywhere, not indexed.
export const metadata: Metadata = { title: 'Error preview · Sam Electronics', robots: { index: false, follow: false } };
export default function ErrorPreview() { return <Boom />; }
