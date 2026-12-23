// Who just signed up, kept for this browser tab only, so the confirmation page can ask the follow-up
// questions and open the CRM's offer for that same sign-up. Never put in the address.

const KEY = 'vh-signed-up';

export interface SignedUp {
  first_name: string;
  email: string;
  offerKey?: string; // opens this sign-up's offers; dropped once they are over
  asked?: boolean; // the follow-up questions were shown
  counted?: boolean; // `registration_done` was sent
}

// False when storage is blocked: the confirmation page then knows nothing about them.
export function keepSignedUp(who: SignedUp): boolean {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(who));
    return true;
  } catch {
    return false;
  }
}

export function signedUp(): SignedUp | null {
  try {
    const who = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    return who?.first_name && who?.email ? who : null;
  } catch {
    return null;
  }
}

export function updateSignedUp(change: Partial<SignedUp>): void {
  const who = signedUp();
  if (who) keepSignedUp({ ...who, ...change });
}
