// Fuseau de référence commun au front et au back (boulangerie en Tunisie).
export const APP_TIME_ZONE = 'Africa/Tunis';

export const CATEGORIES = [
  { value: 'all', label: 'Tout' },
  { value: 'pain', label: 'Pains' },
  { value: 'viennoiserie', label: 'Viennoiseries' },
  { value: 'patisserie', label: 'Pâtisseries' },
  { value: 'surplus', label: 'Anti-Gaspi' },
];

export const CATEGORY_LABELS = {
  pain: 'Pain',
  viennoiserie: 'Viennoiserie',
  patisserie: 'Pâtisserie',
  surplus: 'Anti-Gaspi',
};

export const CATEGORY_IMAGES = {
  pain: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
  viennoiserie:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
  patisserie:
    'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=900&q=80',
  surplus:
    'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=80',
};

export const ROLE_LABELS = {
  client: 'Client',
  boulanger: 'Boulanger partenaire',
  admin: 'Administrateur',
};

export const WEEKDAYS = [
  { value: 1, label: 'Lundi', short: 'Lun' },
  { value: 2, label: 'Mardi', short: 'Mar' },
  { value: 3, label: 'Mercredi', short: 'Mer' },
  { value: 4, label: 'Jeudi', short: 'Jeu' },
  { value: 5, label: 'Vendredi', short: 'Ven' },
  { value: 6, label: 'Samedi', short: 'Sam' },
  { value: 0, label: 'Dimanche', short: 'Dim' },
];

export const WEEKDAY_LABELS = WEEKDAYS.reduce((labels, day) => {
  labels[day.value] = day.label;
  return labels;
}, {});

export const ORDER_STATUS_LABELS = {
  en_attente: 'En attente',
  verrouillee: 'Verrouillée',
  en_preparation: 'En préparation',
  prete: 'Prête',
  livree: 'Livrée',
  annulee: 'Annulée',
};

export const ORDER_STATUS_STYLES = {
  en_attente: 'bg-amber-50 text-amber-800 ring-amber-200',
  verrouillee: 'bg-stone-100 text-stone-700 ring-stone-200',
  en_preparation: 'bg-orange-50 text-orange-800 ring-orange-200',
  prete: 'bg-sage-soft text-sage ring-emerald-200',
  livree: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  annulee: 'bg-red-50 text-red-700 ring-red-200',
};

export const SUBSCRIPTION_STATUS_LABELS = {
  active: 'Actif',
  en_pause: 'En pause',
  annulee: 'Annulé',
};

export const SUBSCRIPTION_STATUS_STYLES = {
  active: 'bg-sage-soft text-sage ring-emerald-200',
  en_pause: 'bg-amber-50 text-amber-800 ring-amber-200',
  annulee: 'bg-red-50 text-red-700 ring-red-200',
};

export const formatPrice = (value) =>
  `${Number(value || 0).toFixed(2).replace('.', ',')} DT`;

export const formatDateLong = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: APP_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const toLocalDateKey = (value = new Date()) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const values = parts.reduce((result, part) => {
    if (part.type !== 'literal') result[part.type] = part.value;
    return result;
  }, {});

  return `${values.year}-${values.month}-${values.day}`;
};
