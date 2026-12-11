// Where a visitor came from, kept in their browser for 90 days: the ad
// click and campaign tags in the address they landed on, the outside page
// that sent them and the page they landed on. The sign-up form sends it
// to the CRM, so a sign-up is credited to its ad even when the visitor
// looks around the site first, or comes back another day.

const KEY = 'vh-touch';
const KEEP_MS = 90 * 24 * 60 * 60 * 1000;

// The tags the CRM reads (its lib/attribution/signalKeys.js).
const TAGS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'fbclid', 'gclid', 'gbraid', 'wbraid', 'li_fat_id', 'ttclid', 'msclkid',
];

type Touch = Record<string, string>;

function keptTouch(): Touch | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) || 'null');
    return kept && Date.now() - kept.at < KEEP_MS ? kept.touch : null;
  } catch {
    return null;
  }
}

const tagsIn = (url: URL): Touch =>
  Object.fromEntries(TAGS.flatMap((tag) => {
    const value = url.searchParams.get(tag);
    return value ? [[tag, value]] : [];
  }));

function outsideReferrer(): string | null {
  if (!document.referrer) return null;
  return new URL(document.referrer).hostname === location.hostname ? null : document.referrer;
}

// What this page view says about where the visitor came from; null when
// it has no tags and no outside page sent them.
function currentTouch(): { touch: Touch; tagged: boolean } | null {
  const tags = tagsIn(new URL(location.href));
  const referrer = outsideReferrer();
  const tagged = Object.keys(tags).length > 0;
  if (!tagged && !referrer) return null;
  return { tagged, touch: { ...tags, ...(referrer && { referrer }), landing_url: location.href } };
}

// Run on every page. A new ad click or campaign link replaces what was
// kept; an untagged visit only counts when nothing is kept, so someone
// who clicked an ad and later came back through a search stays the ad's.
export function keepAdTouch(): void {
  const current = currentTouch();
  if (!current || (!current.tagged && keptTouch())) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), touch: current.touch }));
  } catch {
    // Storage is blocked: the form still sends this page's own tags.
  }
}

// What the sign-up form sends: this page's own tags when it has some,
// else what was kept.
export function adTouch(): Touch {
  const current = currentTouch();
  return (current?.tagged && current.touch) || keptTouch() || current?.touch || {};
}
