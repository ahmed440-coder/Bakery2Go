import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  MapPin,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  Trash2,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useClock } from '../context/ClockContext';
import {
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_STYLES,
  WEEKDAYS,
  formatDateLong,
  formatPrice,
  toLocalDateKey,
} from '../lib/constants';
import { EASE, fadeUp, stagger } from '../lib/motion';

const EMPTY_FORM = {
  label: 'Mon abonnement',
  postalCode: '',
  address: '',
  startDate: '',
  weekdays: [1, 2, 3, 4, 5],
  quantities: {},
};

const formatWeekdays = (days = []) =>
  WEEKDAYS.filter((day) => days.includes(day.value))
    .map((day) => day.short)
    .join(' · ');

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const { todayKey } = useClock();
  const [products, setProducts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    postalCode: user?.postalCode || '',
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSubscriptions = async () => {
    const res = await api.get('/subscriptions/mine');
    setSubscriptions(res.data);
  };

  useEffect(() => {
    let active = true;

    Promise.all([api.get('/products?available=true'), api.get('/subscriptions/mine')])
      .then(([productsRes, subscriptionsRes]) => {
        if (!active) return;
        setProducts(productsRes.data);
        setSubscriptions(subscriptionsRes.data);
      })
      .catch(() => {
        if (active) {
          setError('Impossible de charger vos abonnements pour le moment.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateForm = (patch) => setForm((current) => ({ ...current, ...patch }));

  const toggleWeekday = (value) => {
    setForm((current) => ({
      ...current,
      weekdays: current.weekdays.includes(value)
        ? current.weekdays.filter((day) => day !== value)
        : [...current.weekdays, value],
    }));
  };

  const setProductQuantity = (productId, quantity) => {
    const next = Math.min(99, Math.max(0, Number(quantity) || 0));
    setForm((current) => {
      const quantities = { ...current.quantities };
      if (next === 0) {
        delete quantities[productId];
      } else {
        quantities[productId] = next;
      }
      return { ...current, quantities };
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, postalCode: user?.postalCode || '' });
    setError('');
  };

  const startEdit = (subscription) => {
    setEditingId(subscription._id);
    setSuccess('');
    setError('');

    const startKey = subscription.startDate
      ? toLocalDateKey(subscription.startDate)
      : '';

    setForm({
      label: subscription.label || 'Mon abonnement',
      postalCode: subscription.postalCode || '',
      address: subscription.address || '',
      startDate: startKey && startKey >= todayKey ? startKey : '',
      weekdays: subscription.weekdays || [],
      quantities: subscription.items.reduce((quantities, item) => {
        quantities[item.product] = item.quantity;
        return quantities;
      }, {}),
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const items = Object.entries(form.quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));

    if (items.length === 0) {
      setError('Choisissez au moins un produit pour votre abonnement.');
      return;
    }
    if (form.weekdays.length === 0) {
      setError('Sélectionnez au moins un jour de livraison.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        label: form.label,
        postalCode: form.postalCode,
        address: form.address,
        weekdays: form.weekdays,
        items,
        ...(form.startDate ? { startDate: form.startDate } : {}),
      };

      const res = editingId
        ? await api.patch(`/subscriptions/${editingId}`, payload)
        : await api.post('/subscriptions', payload);

      setSuccess(res.data.message);
      resetForm();
      await loadSubscriptions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible d'enregistrer cet abonnement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const changeStatus = async (subscription, status) => {
    if (
      status === 'annulee' &&
      !window.confirm('Annuler définitivement cet abonnement ?')
    ) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      const res = await api.patch(`/subscriptions/${subscription._id}/status`, {
        status,
      });
      setSuccess(res.data.message);
      await loadSubscriptions();
      if (editingId === subscription._id && status === 'annulee') {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de modifier le statut de l'abonnement."
      );
    }
  };

  const selectedProductCount = Object.values(form.quantities).filter(
    (quantity) => quantity > 0
  ).length;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="max-w-2xl"
      >
        <motion.p
          variants={fadeUp}
          className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-crust"
        >
          <Repeat className="h-3.5 w-3.5" />
          Abonnements récurrents
        </motion.p>
        <motion.h1
          variants={fadeUp}
          className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
        >
          Vos rituels du matin
        </motion.h1>
        <motion.p
          variants={fadeUp}
          className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base"
        >
          Programmez vos produits sur les jours de votre choix. Les abonnements
          actifs alimentent automatiquement la feuille de production de minuit.
        </motion.p>
      </motion.div>

      {(error || success) && (
        <div className="mt-6 space-y-2">
          {success && (
            <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-sage-soft/70 px-4 py-3 text-sm font-medium text-sage">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              {success}
            </p>
          )}
          {error && (
            <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
        </div>
      )}

      <div className="mt-9 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_18px_45px_-32px_rgba(28,25,23,0.4)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-espresso">
                  {editingId ? 'Modifier l’abonnement' : 'Nouvel abonnement'}
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {selectedProductCount} produit(s) sélectionné(s)
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-crust hover:text-crust-dark"
                >
                  <X className="h-3.5 w-3.5" />
                  Annuler
                </button>
              )}
            </div>

            <label className="mt-5 block">
              <span className="text-sm font-semibold text-espresso">
                Nom de l’abonnement
              </span>
              <input
                value={form.label}
                onChange={(event) => updateForm({ label: event.target.value })}
                placeholder="Ex. Petit-déjeuner de la semaine"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
              />
            </label>

            <div className="mt-5">
              <p className="text-sm font-semibold text-espresso">Produits</p>
              <div className="mt-2 space-y-2">
                {products.map((product) => {
                  const quantity = form.quantities[product._id] || 0;

                  return (
                    <div
                      key={product._id}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
                        quantity > 0
                          ? 'border-crust/40 bg-parchment/50'
                          : 'border-stone-200 bg-cream/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-espresso">
                          {product.name}
                        </p>
                        <p className="text-xs text-stone-500">
                          {formatPrice(product.price)} l’unité
                        </p>
                      </div>
                      <div className="inline-flex shrink-0 items-center rounded-full border border-stone-200 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            setProductQuantity(product._id, quantity - 1)
                          }
                          className="grid h-8 w-8 place-items-center rounded-full text-stone-500 hover:text-crust-dark"
                          aria-label={`Diminuer ${product.name}`}
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-sm font-semibold text-espresso">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setProductQuantity(product._id, quantity + 1)
                          }
                          className="grid h-8 w-8 place-items-center rounded-full text-stone-500 hover:text-crust-dark"
                          aria-label={`Augmenter ${product.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {products.length === 0 && !loading && (
                  <p className="rounded-xl bg-stone-50 px-3 py-3 text-xs text-stone-500">
                    Aucun produit disponible pour le moment.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-espresso">
                <CalendarDays className="h-4 w-4 text-crust" />
                Jours de livraison
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = form.weekdays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleWeekday(day.value)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                        active
                          ? 'bg-crust text-white ring-crust'
                          : 'bg-cream text-stone-600 ring-stone-200 hover:ring-crust/50'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-espresso">
                  Code postal
                </span>
                <input
                  value={form.postalCode}
                  onChange={(event) =>
                    updateForm({
                      postalCode: event.target.value
                        .replace(/\D/g, '')
                        .slice(0, 4),
                    })
                  }
                  inputMode="numeric"
                  placeholder="5000"
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-espresso">
                  Début (optionnel)
                </span>
                <input
                  type="date"
                  min={todayKey}
                  value={form.startDate}
                  onChange={(event) =>
                    updateForm({ startDate: event.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-espresso">
                <MapPin className="h-4 w-4 text-crust" />
                Adresse de livraison
              </span>
              <input
                value={form.address}
                onChange={(event) => updateForm({ address: event.target.value })}
                placeholder="Rue, immeuble, étage…"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-crust px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-amber-900/20 transition hover:bg-crust-dark disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Enregistrement…
                </>
              ) : editingId ? (
                'Enregistrer les modifications'
              ) : (
                "Créer l'abonnement"
              )}
            </button>
          </form>
        </motion.section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-espresso">
              Mes abonnements
            </h2>
            <button
              type="button"
              onClick={() => loadSubscriptions().catch(() => {})}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-crust hover:text-crust-dark"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Rafraîchir
            </button>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white/60 px-5 py-8 text-sm text-stone-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
              Chargement de vos abonnements…
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-parchment text-crust-dark">
                <Repeat className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-espresso">
                Aucun abonnement
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-600">
                Créez votre premier rituel avec le formulaire : produits, jours
                et adresse, tout est modifiable ensuite.
              </p>
            </div>
          ) : (
            subscriptions.map((subscription) => (
              <article
                key={subscription._id}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-espresso">
                      {subscription.label}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                      <CalendarDays className="h-3.5 w-3.5 text-crust" />
                      {formatWeekdays(subscription.weekdays)} · dès le{' '}
                      {formatDateLong(subscription.startDate)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                      SUBSCRIPTION_STATUS_STYLES[subscription.status] ||
                      'bg-stone-100 text-stone-600 ring-stone-200'
                    }`}
                  >
                    {SUBSCRIPTION_STATUS_LABELS[subscription.status] ||
                      subscription.status}
                  </span>
                </div>

                <ul className="mt-4 space-y-1.5">
                  {subscription.items.map((item) => (
                    <li
                      key={item.product}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="text-stone-700">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="font-medium text-stone-500">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="mt-3 flex items-center gap-1.5 border-t border-stone-100 pt-3 text-xs text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-crust" />
                  {subscription.postalCode}
                  {subscription.city ? ` · ${subscription.city}` : ''}
                  {subscription.address ? ` · ${subscription.address}` : ''}
                </p>

                {subscription.status !== 'annulee' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(subscription)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-crust hover:text-crust-dark"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Modifier
                    </button>

                    {subscription.status === 'active' ? (
                      <button
                        type="button"
                        onClick={() => changeStatus(subscription, 'en_pause')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                      >
                        <Pause className="h-3.5 w-3.5" />
                        Mettre en pause
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => changeStatus(subscription, 'active')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage transition hover:bg-emerald-100"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Reprendre
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => changeStatus(subscription, 'annulee')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Annuler
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
