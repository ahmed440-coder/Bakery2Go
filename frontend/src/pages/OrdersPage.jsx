import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  ORDER_PROGRESS_STEPS,
  ORDER_SOURCE_LABELS,
  ORDER_SOURCE_STYLES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  formatDateLong,
  formatPrice,
} from '../lib/constants';
import { fadeUp, stagger } from '../lib/motion';

const NEXT_STATUS = {
  en_attente: 'verrouillee',
  verrouillee: 'en_preparation',
  en_preparation: 'prete',
  prete: 'livree',
};

const NEXT_ACTION_LABELS = {
  verrouillee: 'Verrouiller',
  en_preparation: 'Passer en préparation',
  prete: 'Marquer prête',
  livree: 'Marquer livrée',
};

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        ORDER_STATUS_STYLES[status] ||
        'bg-stone-100 text-stone-600 ring-stone-200'
      }`}
    >
      {ORDER_STATUS_LABELS[status] || status}
    </span>
  );
}

function SourceBadge({ source }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        ORDER_SOURCE_STYLES[source] ||
        'bg-stone-100 text-stone-600 ring-stone-200'
      }`}
    >
      {ORDER_SOURCE_LABELS[source] || source}
    </span>
  );
}

function Progress({ status }) {
  if (status === 'annulee') {
    return (
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200">
        <XCircle className="h-3.5 w-3.5" />
        Commande annulée
      </p>
    );
  }

  const current = ORDER_PROGRESS_STEPS.indexOf(status);

  return (
    <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
      {ORDER_PROGRESS_STEPS.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} className="flex items-center gap-1.5">
            <span
              className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${
                done ? 'bg-sage text-white' : 'bg-stone-100 text-stone-400'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`text-[11px] font-semibold ${
                done ? 'text-espresso' : 'text-stone-400'
              }`}
            >
              {ORDER_STATUS_LABELS[step]}
            </span>
            {index < ORDER_PROGRESS_STEPS.length - 1 && (
              <span
                className={`h-px w-4 ${
                  index < current ? 'bg-sage' : 'bg-stone-200'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const isClient = user?.role === 'client';
  const isBaker = user?.role === 'boulanger';
  const isAdmin = user?.role === 'admin';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState('');

  const refresh = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await api.get(isClient ? '/orders/mine' : '/orders');
      setOrders(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Impossible de charger les commandes.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api
      .get(isClient ? '/orders/mine' : '/orders')
      .then((res) => {
        if (active) setOrders(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Impossible de charger les commandes.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isClient]);

  const advance = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;

    setBusyId(order._id);
    setError('');
    setSuccess('');

    try {
      const res = await api.patch(`/orders/${order._id}/status`, {
        status: next,
      });
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, ...res.data.order } : item
        )
      );
      setSuccess(
        `Commande mise à jour : ${ORDER_STATUS_LABELS[next] || next}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de mettre à jour le statut de la commande.'
      );
    } finally {
      setBusyId('');
    }
  };

  const cancel = async (order) => {
    setBusyId(order._id);
    setError('');
    setSuccess('');

    try {
      const res = await api.patch(`/orders/${order._id}/cancel`);
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, ...res.data.order } : item
        )
      );
      setSuccess('Commande annulée.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible d'annuler cette commande."
      );
    } finally {
      setBusyId('');
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="flex flex-wrap items-end justify-between gap-5"
      >
        <div className="max-w-2xl">
          <motion.p
            variants={fadeUp}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-crust"
          >
            <PackageCheck className="h-3.5 w-3.5" />
            Suivi des commandes
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
          >
            {isClient
              ? 'Mes commandes'
              : isBaker
                ? 'Commandes à préparer'
                : 'Commandes'}
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base"
          >
            {isClient
              ? 'Suivez l’avancement de vos précommandes et de vos achats express.'
              : isBaker
                ? 'Faites avancer chaque commande : verrouillée, en préparation, prête, livrée.'
                : 'Vue en lecture seule de l’activité des commandes.'}
          </motion.p>
        </div>

        <motion.button
          variants={fadeUp}
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-crust hover:text-crust-dark disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </motion.button>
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

      {loading ? (
        <div className="mt-8 flex items-center gap-2 rounded-2xl border border-stone-200 bg-white/60 px-5 py-10 text-sm text-stone-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
          Chargement des commandes…
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-parchment text-crust-dark">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-espresso">
            Aucune commande
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
            {isClient
              ? 'Passez une précommande ou commandez un invendu express depuis le catalogue.'
              : 'Aucune commande à préparer pour le moment.'}
          </p>
          {isClient && (
            <Link
              to="/catalog"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-crust px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-crust-dark"
            >
              Voir le catalogue
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const next = NEXT_STATUS[order.status];
            const itemCount = (order.items || []).reduce(
              (sum, item) => sum + item.quantity,
              0
            );

            return (
              <motion.article
                key={order._id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <SourceBadge source={order.source} />
                      <StatusBadge status={order.status} />
                      {!isClient && order.client && (
                        <span className="text-xs font-medium text-stone-500">
                          {order.client.name} · {order.client.email}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-espresso">
                      <CalendarDays className="h-4 w-4 text-crust" />
                      Livraison : {formatDateLong(order.deliveryDate)}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      {itemCount} article(s) · {formatPrice(order.total)}
                      {order.city ? ` · ${order.city}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isBaker && next && (
                      <button
                        type="button"
                        onClick={() => advance(order)}
                        disabled={busyId === order._id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-crust-dark disabled:bg-stone-300"
                      >
                        {busyId === order._id ? (
                          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {NEXT_ACTION_LABELS[next]}
                      </button>
                    )}
                    {isClient && order.status === 'en_attente' && (
                      <button
                        type="button"
                        onClick={() => cancel(order)}
                        disabled={busyId === order._id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                      >
                        {busyId === order._id ? (
                          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        Annuler
                      </button>
                    )}
                    {isAdmin && (
                      <span className="rounded-full bg-parchment px-2.5 py-1 text-[11px] font-semibold text-crust-dark">
                        Lecture seule
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 border-t border-stone-100 pt-3 sm:grid-cols-2">
                  <ul className="space-y-1 text-sm text-stone-700">
                    {(order.items || []).map((item) => (
                      <li
                        key={`${order._id}-${item.product}`}
                        className="flex items-center justify-between gap-3"
                      >
                        <span>{item.name}</span>
                        <span className="text-xs font-semibold text-stone-500">
                          × {item.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="sm:text-right">
                    <p className="text-xs text-stone-500">
                      Sous-total {formatPrice(order.subtotal)} · Livraison{' '}
                      {formatPrice(order.deliveryFee)}
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-crust-dark">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>

                {isClient && <Progress status={order.status} />}
              </motion.article>
            );
          })}
        </div>
      )}
    </main>
  );
}
