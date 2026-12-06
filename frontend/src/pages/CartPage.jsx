import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock,
  LoaderCircle,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useClock } from '../context/ClockContext';
import {
  CATEGORY_IMAGES,
  ORDER_SOURCE_LABELS,
  ORDER_SOURCE_STYLES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  formatDateLong,
  formatPrice,
  isExpressWindowOpen,
} from '../lib/constants';
import { EASE, fadeUp, stagger } from '../lib/motion';

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { now } = useClock();
  const {
    items,
    totalItems,
    subtotal,
    increment,
    decrement,
    removeItem,
    clearCart,
  } = useCart();

  const [postalInput, setPostalInput] = useState(null);
  const postalCode = postalInput ?? user?.postalCode ?? '';
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [zone, setZone] = useState(null);
  const [zoneError, setZoneError] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [orders, setOrders] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (!user) return;

    api
      .get('/orders/delivery-info')
      .then((res) => setDeliveryInfo(res.data))
      .catch(() => setDeliveryInfo(null));

    api
      .get('/orders/mine')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]));
  }, [user]);

  useEffect(() => {
    if (!/^\d{4}$/.test(postalCode)) return;

    let active = true;

    api
      .get(`/zones/check/${postalCode}`)
      .then((res) => {
        if (!active) return;
        if (res.data.eligible) {
          setZone(res.data.zone);
          setZoneError('');
        } else {
          setZone(null);
          setZoneError(res.data.message);
        }
      })
      .catch(() => {
        if (active) {
          setZone(null);
          setZoneError('Impossible de vérifier ce code postal pour le moment.');
        }
      });

    return () => {
      active = false;
    };
  }, [postalCode]);

  const activeZone = zone?.code === postalCode ? zone : null;
  const zoneErrorDisplay =
    zoneError ||
    (postalCode.length > 0 && postalCode.length < 4
      ? 'Le code postal doit contenir 4 chiffres.'
      : '');
  const deliveryFee = activeZone?.deliveryFee || 0;
  const total = subtotal + deliveryFee;
  const expressOpen = isExpressWindowOpen(now);
  const surplusItems = items.filter((item) => item.category === 'surplus');
  const regularItems = items.filter((item) => item.category !== 'surplus');
  const expressMode = surplusItems.length > 0 && regularItems.length === 0;
  const mixedMode = surplusItems.length > 0 && regularItems.length > 0;
  const canSubmit =
    items.length > 0 &&
    Boolean(activeZone) &&
    !submitting &&
    !mixedMode &&
    (expressMode ? expressOpen : Boolean(deliveryInfo));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    if (!activeZone) {
      setError('Veuillez vérifier un code postal éligible avant de commander.');
      return;
    }

    if (mixedMode) {
      setError(
        'Les invendus express doivent être commandés séparément des précommandes. Retirez l’une des deux catégories du panier.'
      );
      return;
    }

    if (expressMode && !expressOpen) {
      setError(
        'La vente express est fermée : elle est ouverte uniquement entre 07 h 00 et 15 h 00.'
      );
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = expressMode ? '/orders/express' : '/orders';
      const res = await api.post(endpoint, {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        postalCode,
        address,
        notes,
      });

      setConfirmation(res.data);
      if (res.data.deliveryInfo) {
        setDeliveryInfo(res.data.deliveryInfo);
      }
      clearCart();
      setNotes('');

      const ordersRes = await api.get('/orders/mine');
      setOrders(ordersRes.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (expressMode
            ? 'Impossible de valider la commande express. Réessayez.'
            : 'Impossible de valider la précommande. Réessayez.')
      );
    } finally {
      setSubmitting(false);
    }
  };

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
          <ShoppingBag className="h-3.5 w-3.5" />
          Précommande
        </motion.p>
        <motion.h1
          variants={fadeUp}
          className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
        >
          Votre panier du matin
        </motion.h1>
        <motion.p
          variants={fadeUp}
          className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base"
        >
          {expressMode ? (
            <>
              Vos invendus du jour sont livrés en express entre{' '}
              <strong className="font-semibold text-espresso">07 h 00</strong>{' '}
              et{' '}
              <strong className="font-semibold text-espresso">15 h 00</strong>.
              Le stock est vérifié et décrémenté côté serveur.
            </>
          ) : mixedMode ? (
            <>
              Votre panier mélange des précommandes et des invendus express.
              Retirez l’une des deux catégories pour continuer.
            </>
          ) : (
            <>
              Validez votre panier entre{' '}
              <strong className="font-semibold text-espresso">07 h 00</strong>{' '}
              et minuit. Le serveur calcule la date de livraison et le total
              selon l’horloge de la boulangerie et la coupure nocturne.
            </>
          )}
        </motion.p>
      </motion.div>

      {confirmation && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mt-8 flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-sage-soft/70 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-sage" />
            <div>
              <p className="font-display text-lg font-semibold text-espresso">
                {confirmation.order?.source === 'express'
                  ? 'Commande express confirmée'
                  : 'Précommande confirmée'}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-stone-700">
                {confirmation.message} Total :{' '}
                <strong className="font-semibold text-espresso">
                  {formatPrice(confirmation.order.total)}
                </strong>
              </p>
            </div>
          </div>
          <Link
            to="/catalog"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-crust-dark"
          >
            Continuer mes achats
          </Link>
        </motion.div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_0.9fr]">
        <section className="space-y-4">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-parchment text-crust-dark">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-espresso">
                Votre panier est vide
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
                Parcourez le catalogue et ajoutez vos pains, viennoiseries et
                pâtisseries préférés.
              </p>
              <Link
                to="/catalog"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-crust px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-crust-dark"
              >
                <ArrowLeft className="h-4 w-4" />
                Voir le catalogue
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const image =
                item.image ||
                CATEGORY_IMAGES[item.category] ||
                CATEGORY_IMAGES.pain;

              return (
                <motion.article
                  key={item.productId}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-5"
                >
                  <img
                    src={image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-semibold leading-snug text-espresso">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm text-stone-500">
                          {formatPrice(item.price)} l’unité
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Retirer ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-full border border-stone-200 bg-cream">
                        <button
                          type="button"
                          onClick={() => decrement(item.productId)}
                          className="grid h-9 w-9 place-items-center rounded-full text-stone-600 transition hover:text-crust-dark"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold text-espresso">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => increment(item.productId)}
                          className="grid h-9 w-9 place-items-center rounded-full text-stone-600 transition hover:text-crust-dark"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-display text-lg font-semibold text-crust-dark">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })
          )}

          {user && orders.length > 0 && (
            <div className="mt-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-espresso">
                  Mes commandes
                </h2>
                <Link
                  to="/orders"
                  className="text-sm font-semibold text-crust-dark transition hover:text-espresso"
                >
                  Voir toutes mes commandes
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {orders.slice(0, 6).map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-col gap-2 rounded-xl border border-stone-200/80 bg-white/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarDays className="h-4 w-4 shrink-0 text-crust" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-espresso">
                            {formatDateLong(order.deliveryDate)}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${
                              ORDER_SOURCE_STYLES[order.source] ||
                              'bg-stone-100 text-stone-600 ring-stone-200'
                            }`}
                          >
                            {ORDER_SOURCE_LABELS[order.source] || order.source}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500">
                          {order.items.length} produit(s) ·{' '}
                          {order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                          )}{' '}
                          article(s)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:justify-end">
                      <span className="font-display text-base font-semibold text-crust-dark">
                        {formatPrice(order.total)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                          ORDER_STATUS_STYLES[order.status] ||
                          'bg-stone-100 text-stone-600 ring-stone-200'
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status] || order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_18px_45px_-30px_rgba(28,25,23,0.4)] sm:p-6"
          >
            <h2 className="font-display text-xl font-semibold text-espresso">
              Récapitulatif
            </h2>

            {mixedMode && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                Séparez les invendus express des précommandes pour valider votre
                panier.
              </div>
            )}

            {expressMode && (
              <div
                className={`mt-4 rounded-xl border p-3.5 ${
                  expressOpen
                    ? 'border-emerald-200 bg-sage-soft/70'
                    : 'border-amber-200 bg-amber-50'
                }`}
              >
                <div
                  className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                    expressOpen ? 'text-sage' : 'text-amber-900'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Vente express
                </div>
                <p
                  className={`mt-1.5 text-sm leading-relaxed ${
                    expressOpen ? 'text-stone-700' : 'text-amber-900'
                  }`}
                >
                  {expressOpen
                    ? `Ouverte jusqu’à 15 h 00. Livraison aujourd’hui (${formatDateLong(
                        now
                      )}).`
                    : 'Fermée : la vente express est ouverte de 07 h 00 à 15 h 00.'}
                </p>
              </div>
            )}

            {!expressMode && deliveryInfo && (
              <div className="mt-4 rounded-xl border border-crust-soft bg-parchment/70 p-3.5">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-crust-dark">
                  <Clock className="h-3.5 w-3.5" />
                  Livraison {deliveryInfo.offset}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {deliveryInfo.message}
                </p>
              </div>
            )}

            {!user && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900">
                Connectez-vous pour valider votre précommande et suivre sa
                préparation.
              </div>
            )}

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-espresso">
                  <MapPin className="h-4 w-4 text-crust" />
                  Code postal de livraison
                </span>
                <input
                  value={postalCode}
                  onChange={(event) => {
                    setPostalInput(
                      event.target.value.replace(/\D/g, '').slice(0, 4)
                    );
                    setZone(null);
                    setZoneError('');
                  }}
                  inputMode="numeric"
                  placeholder="Ex. 5000"
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
                />
                {activeZone && (
                  <span className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-sage">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeZone.city} · frais {formatPrice(activeZone.deliveryFee)}
                  </span>
                )}
                {zoneErrorDisplay && (
                  <span className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <CircleAlert className="h-3.5 w-3.5" />
                    {zoneErrorDisplay}
                  </span>
                )}
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-espresso">
                  Adresse complète
                </span>
                <textarea
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  rows={2}
                  placeholder="Rue, immeuble, étage…"
                  className="mt-2 w-full resize-none rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-espresso">
                  Note pour le boulanger (optionnel)
                </span>
                <input
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Ex. bien cuite"
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-cream px-3.5 py-2.5 text-sm text-espresso outline-none transition focus:border-crust focus:ring-2 focus:ring-crust/20"
                />
              </label>
            </div>

            <dl className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-stone-600">
                  Sous-total ({totalItems} article{totalItems > 1 ? 's' : ''})
                </dt>
                <dd className="font-semibold text-espresso">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-stone-600">
                  <Truck className="h-4 w-4 text-crust" />
                  Livraison
                </dt>
                <dd className="font-semibold text-espresso">
                  {activeZone ? formatPrice(deliveryFee) : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-stone-200 pt-2.5">
                <dt className="font-semibold text-espresso">Total</dt>
                <dd className="font-display text-xl font-semibold text-crust-dark">
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>

            {error && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium leading-relaxed text-red-700">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={
                items.length === 0 ||
                mixedMode ||
                (expressMode && !expressOpen) ||
                (Boolean(user) && !canSubmit)
              }
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-crust px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-amber-900/20 transition hover:bg-crust-dark disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Validation…
                </>
              ) : user ? (
                expressMode ? (
                  expressOpen ? (
                    'Commander en express'
                  ) : (
                    'Express fermé (07 h–15 h)'
                  )
                ) : (
                  'Valider ma précommande'
                )
              ) : expressMode && !expressOpen ? (
                'Express fermé (07 h–15 h)'
              ) : (
                'Se connecter pour commander'
              )}
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-stone-500">
              {expressMode
                ? 'Le stock express est vérifié et décrémenté côté serveur.'
                : 'La date de livraison et les montants sont vérifiés côté serveur.'}
            </p>
          </form>
        </aside>
      </div>
    </main>
  );
}
