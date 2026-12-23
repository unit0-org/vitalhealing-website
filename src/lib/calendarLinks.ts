// "Add to calendar" links for the masterclass, the same six the Lab offers. Times go out in UTC, so every
// calendar shows them on its owner's clock.
export interface CalendarEvent { start: string; end: string; title: string; note: string; where: string }

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
const query = (params: Record<string, string>) => new URLSearchParams(params).toString();
const clean = (text: string) => text.replace(/([,;\\])/g, '\\$1');

export function calendarLinks({ start, end, title, note, where }: CalendarEvent) {
  const compose = query({
    path: '/calendar/action/compose', rru: 'addevent', subject: title, body: note, location: where,
    startdt: new Date(start).toISOString(), enddt: new Date(end).toISOString(),
  });
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vital Healing//Masterclass', 'BEGIN:VEVENT',
    `UID:masterclass-${stamp(start)}@vitalhealingcoaching.com`, `DTSTAMP:${stamp(start)}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${clean(title)}`,
    `DESCRIPTION:${clean(note)}`, `LOCATION:${clean(where)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return {
    google: `https://calendar.google.com/calendar/render?${query({
      action: 'TEMPLATE', text: title, details: note, location: where, dates: `${stamp(start)}/${stamp(end)}` })}`,
    office365: `https://outlook.office.com/calendar/0/action/compose?${compose}`,
    outlook: `https://outlook.live.com/calendar/0/action/compose?${compose}`,
    yahoo: `https://calendar.yahoo.com/?${query({ v: '60', title, st: stamp(start), et: stamp(end), desc: note, in_loc: where })}`,
    ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
  };
}
export type CalendarLink = keyof ReturnType<typeof calendarLinks>;
