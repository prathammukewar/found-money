// Builds a yearly reminder as an iCalendar (.ics) file. Pure, no DOM.

/** Next February 1 (Unclaimed Property Day) on or after `from`, as a local date. */
export function nextReminderDate(from = new Date()) {
  const y = from.getFullYear();
  const thisYear = new Date(y, 1, 1);
  const today = new Date(y, from.getMonth(), from.getDate());
  return today <= thisYear ? thisYear : new Date(y + 1, 1, 1);
}

const pad = (n) => String(n).padStart(2, '0');

export function icsDate(d) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

export function icsStamp(d) {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

export function escapeText(s) {
  return String(s)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

const enc = new TextEncoder();

/** Fold a content line so no physical line exceeds 75 octets (RFC 5545 3.1). */
export function foldLine(line) {
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = '';
  let curBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (curBytes + b > limit) {
      out.push(cur);
      cur = ' ' + ch;
      curBytes = 1 + b;
      limit = 75;
    } else {
      cur += ch;
      curBytes += b;
    }
  }
  if (cur) out.push(cur);
  return out.join('\r\n');
}

export function buildIcs({ start, now = new Date(), uid, url }) {
  const day = start || nextReminderDate(now);
  const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  const id = uid || `${icsStamp(now)}-${Math.random().toString(36).slice(2, 10)}@found-money`;
  const description =
    `New unclaimed money gets reported all the time. Rerun your Found Money checklist ` +
    `(it’s saved in the same browser) and search your names again: ${url}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Found Money//Yearly reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${id}`,
    `DTSTAMP:${icsStamp(now)}`,
    `DTSTART;VALUE=DATE:${icsDate(day)}`,
    `DTEND;VALUE=DATE:${icsDate(next)}`,
    'RRULE:FREQ=YEARLY',
    `SUMMARY:${escapeText('Check for unclaimed money again (Found Money)')}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${url}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText('Time to check for unclaimed money again')}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
