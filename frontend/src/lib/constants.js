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

export const formatPrice = (value) =>
  `${Number(value || 0).toFixed(2).replace('.', ',')} DT`;
