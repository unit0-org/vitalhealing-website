// The masterclass's next date, read from the CRM's public series feed
// (GET /api/events-series). Used at build time and again in the browser,
// so a date changed in the CRM shows without a rebuild.

export interface NextEvent {
  start: string; // ISO with the event's own offset, e.g. 2026-12-17T17:00:00-07:00
  timezone: string; // IANA zone, e.g. America/Vancouver
}

interface FeedEntry { slug: string; nextEvent: NextEvent | null }

// The series' next event; null when it has none; undefined when the feed
// could not be read (the caller keeps what it already has).
export async function fetchNextEvent(feed: string, slug: string): Promise<NextEvent | null | undefined> {
  try {
    const response = await fetch(feed, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return undefined;
    const { series } = (await response.json()) as { series: FeedEntry[] };
    const entry = series.find((s) => s.slug === slug);
    return entry ? entry.nextEvent : null;
  } catch {
    return undefined;
  }
}

const locale = (lang: string) => (lang === 'es' ? 'es' : 'en-CA');

// "Thursday, December 17 at 5:00 p.m." on the given zone's clock.
export function formatWhen(start: string, timeZone: string, lang: string): string {
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone,
  }).format(new Date(start));
}

// "America/Vancouver" → "Vancouver".
export const cityOf = (timeZone: string) => (timeZone.split('/').pop() ?? timeZone).replace(/_/g, ' ');

export const visitorTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
