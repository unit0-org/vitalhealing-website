// The masterclass's next date, read from the CRM's public series feed
// (GET /api/events-series). Used at build time and again in the browser,
// so a date changed in the CRM shows without a rebuild.

export interface NextEvent {
  start: string; // ISO with the event's own offset, e.g. 2026-12-17T17:00:00-07:00
  end?: string; // same form; the feed always sends it, the fallback in config has none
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

// "5 pm", or "5:30 pm" when it isn't on the hour, on the given zone's clock.
export function formatTime(start: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone })
    .formatToParts(new Date(start));
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const minutes = part('minute') === '00' ? '' : `:${part('minute')}`;
  return `${part('hour')}${minutes} ${part('dayPeriod').toLowerCase()}`;
}

// "Thursday, December 17" on the given zone's clock.
export function formatDay(start: string, timeZone: string, lang: string): string {
  return new Intl.DateTimeFormat(locale(lang), { weekday: 'long', day: 'numeric', month: 'long', timeZone })
    .format(new Date(start));
}

// The copy templates, from i18n: '{date} at {time}' and '{time} {city} Time'.
export interface WhenCopy { dateAt: string; eventTime: string }

// Main line: "Thursday, December 17 at 5 pm" on the given zone's clock.
export function formatWhen(start: string, timeZone: string, lang: string, copy: WhenCopy): string {
  const time = formatTime(start, timeZone);
  // Spanish says "a la 1 pm" but "a las 5 pm".
  const dateAt = lang === 'es' && /^1[ :]/.test(time) ? copy.dateAt.replace('a las', 'a la') : copy.dateAt;
  return dateAt.replace('{date}', formatDay(start, timeZone, lang)).replace('{time}', time);
}

// Line underneath: "5 pm Vancouver Time".
export const formatEventTime = (next: NextEvent, copy: WhenCopy) =>
  copy.eventTime.replace('{time}', formatTime(next.start, next.timezone)).replace('{city}', cityOf(next.timezone));

// "America/Vancouver" → "Vancouver".
export const cityOf = (timeZone: string) => (timeZone.split('/').pop() ?? timeZone).replace(/_/g, ' ');

export const visitorTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
