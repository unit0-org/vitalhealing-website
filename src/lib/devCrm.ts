// `npm run dev` only: answers like the CRM, with sample data, and sends nothing.
// The sample offer copies the one set up in the CRM on 2026-12-23. The real one always comes from the CRM.
import type { CrmPath, CrmReply } from './crm';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const slots = () => Array.from({ length: 12 }, (_, i) => {
  const at = new Date();
  at.setDate(at.getDate() + 1 + Math.floor(i / 4));
  at.setHours(9 + (i % 4), 0, 0, 0);
  return { startsAt: at.toISOString() };
});

const offer = () => ({
  id: 'dev', kind: 'package', title: '1:1 Session with Dianeris', usualCents: 15000, offerCents: 9900, percentOff: 34,
  isFree: false, currency: 'cad', endsAt: new Date(Date.now() + 10 * 60_000).toISOString(), state: 'live',
  copy: { title: null, description: null, buttonText: null },
});

export async function devCrm(path: CrmPath, body: Record<string, unknown>): Promise<CrmReply> {
  console.info(`[dev] Not sent to the CRM: ${path}`, body);
  await wait(400);
  switch (path) {
    case 'register': return { ok: true, offerKey: 'dev' };
    case 'offer': return { ok: true, offer: offer() };
    case 'offer/times': case 'call/times': return { ok: true, slots: slots() };
    case 'offer/checkout': return { ok: true, booked: true }; // no Stripe locally
    case 'offer/decline': return { ok: true, offer: null };
    case 'call': return { ok: true, call: null }; // none set up in the CRM today
    case 'call/book': return { ok: true };
  }
}
