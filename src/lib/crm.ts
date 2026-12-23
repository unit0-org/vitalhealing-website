// The one way this site talks to the CRM's masterclass endpoints (sign-up, offers, free call).
// Throws when the request itself fails; a refusal comes back as { ok: false, error: <code> }.
// The CRM only answers the live domain, so `npm run dev` plays its part (devCrm.ts): every step can be seen
// locally and nothing real is registered. Builds leave that branch out.
import { masterclass } from '../config';

export type CrmPath =
  | 'register' | 'offer' | 'offer/times' | 'offer/checkout' | 'offer/decline'
  | 'call' | 'call/times' | 'call/book';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each endpoint answers its own shape
export type CrmReply = { ok?: boolean; error?: string } & Record<string, any>;

export async function crm(path: CrmPath, body: Record<string, unknown>): Promise<CrmReply> {
  if (import.meta.env.DEV) return (await import('./devCrm')).devCrm(path, body);
  const res = await fetch(`${masterclass.crmApi}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json().catch(() => ({ ok: false }));
}
