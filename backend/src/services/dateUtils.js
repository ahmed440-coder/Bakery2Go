// Helpers de dates de l'application. Toutes les décisions de calendrier
// (coupure, date de livraison, "aujourd'hui") sont prises dans le fuseau de la
// boulangerie — Africa/Tunis (UTC+1, sans heure d'été) — et jamais dans le
// fuseau du serveur ni en UTC brut.

export const APP_TIME_ZONE = 'Africa/Tunis';

const zonedFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const toNumberMap = (parts) =>
  parts.reduce((values, part) => {
    if (part.type !== 'literal') values[part.type] = Number(part.value);
    return values;
  }, {});

const pad2 = (value) => String(value).padStart(2, '0');

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// Décompose un instant dans le fuseau de l'application.
export const getZonedParts = (value = new Date()) =>
  toNumberMap(zonedFormatter.formatToParts(new Date(value)));

export const getZonedHour = (value = new Date()) => getZonedParts(value).hour;

// Clé calendaire "YYYY-MM-DD" dans le fuseau de l'application.
export const getZonedDateKey = (value = new Date()) => {
  const { year, month, day } = getZonedParts(value);
  return `${year}-${pad2(month)}-${pad2(day)}`;
};

// Décalage (en minutes) entre le fuseau de l'application et UTC à cet instant.
export const getTimeZoneOffsetMinutes = (value = new Date()) => {
  const date = new Date(value);
  const parts = getZonedParts(date);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );

  return Math.round((asUtc - date.getTime()) / 60000);
};

// Instant UTC correspondant à 00:00 dans le fuseau de l'application.
const zonedMidnight = (year, month, day) => {
  const reference = new Date(Date.UTC(year, month - 1, day, 12));
  const offset = getTimeZoneOffsetMinutes(reference);
  return new Date(Date.UTC(year, month - 1, day) - offset * 60000);
};

export const startOfDay = (value = new Date()) => {
  const { year, month, day } = getZonedParts(value);
  return zonedMidnight(year, month, day);
};

export const endOfDay = (value = new Date()) => {
  const start = startOfDay(value);
  return new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1);
};

export const addDays = (value, days) =>
  new Date(new Date(value).getTime() + Number(days) * 24 * 60 * 60 * 1000);

export const toDateKey = (value = new Date()) => getZonedDateKey(value);

// Ajoute un nombre de jours à une clé "YYYY-MM-DD" sans passer par un fuseau.
export const addDaysToDateKey = (dateKey, days) => {
  const match = String(dateKey).match(DATE_KEY_PATTERN);
  if (!match) return null;

  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );
  date.setUTCDate(date.getUTCDate() + Number(days));

  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
    date.getUTCDate()
  )}`;
};

// Normalise une date "calendrier" en ISODate à 12:00 UTC. Midi UTC tombe le
// même jour calendaire pour tout fuseau entre UTC-11 et UTC+12 : MongoDB et
// l'affichage restent donc alignés (mardi 8 décembre 2026 reste le 8).
export const dateKeyToStorageDate = (dateKey) => {
  const match = String(dateKey).match(DATE_KEY_PATTERN);
  if (!match) return null;

  return new Date(
    Date.UTC(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      12,
      0,
      0,
      0
    )
  );
};

// Accepte "YYYY-MM-DD" ou une date ISO complète.
export const parseDateKey = (value) => {
  if (!value) return startOfDay(new Date());

  if (value instanceof Date) return startOfDay(value);

  const key = String(value).trim();
  const match = key.match(DATE_KEY_PATTERN);

  if (match) {
    return zonedMidnight(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  const parsed = new Date(key);
  if (Number.isNaN(parsed.getTime())) return null;

  return startOfDay(parsed);
};

export const nextMidnight = (value = new Date()) =>
  addDays(startOfDay(value), 1);

export const formatDateFr = (value) =>
  new Intl.DateTimeFormat('fr-FR', {
    timeZone: APP_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));

export const formatShortDateFr = (value) =>
  new Intl.DateTimeFormat('fr-FR', {
    timeZone: APP_TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
