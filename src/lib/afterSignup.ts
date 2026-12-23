// The steps after a sign-up, in the Lab's order: follow-up questions, the CRM's offers, its free call.
// Each component registers its own step here; MasterclassConfirmed runs them.
import type { CrmReply } from './crm';
import type { SignedUp } from './signedUp';

export interface Steps {
  // Resolves when the dialog closes, with what saves the answers (null when there is nothing to save).
  followUp?: (who: SignedUp | null) => Promise<(() => Promise<CrmReply | null>) | null>;
  // Shows whatever the CRM offers this key, once `ready` settles. Resolves when it is all over.
  offers?: (offerKey: string, ready: Promise<unknown> | null) => Promise<void>;
}

export const steps: Steps = {};
