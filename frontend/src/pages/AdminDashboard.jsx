import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  CircleAlert,
  ClipboardList,
  Clock,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import { useClock } from '../context/ClockContext';
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  ROLE_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_STYLES,
  WEEKDAY_LABELS,
  formatDateLong,
  formatPrice,
} from '../lib/constants';
import { EASE, fadeUp, stagger } from '../lib/motion';

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

const formatWeekdays = (days = []) =>
  days.map((day) => WEEKDAY_LABELS[day] || day).join(' · ');

function MetricCard({ icon: Icon, label, value, detail, tone = 'cream' }) {
  const tones = {
    cream: 'border-stone-200/80 bg-white',
    amber: 'border-crust-soft bg-parchment/70',
    sage: 'border-emerald-200 bg-sage-soft/60',
  };

  return (
    <div className={`rounded-2xl border p-4 ${tones[tone] || tones.cream}`}>
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
        <Icon className="h-3.5 w-3.5 text-crust" />
        {label}
      </p>
      <p className="mt-1.5 font-display text-3xl font-semibold text-espresso">
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-stone-500">{detail}</p>
    </div>
  );
}

function StatusPill({ status, type = 'order' }) {
  const labels =
    type === 'order' ? ORDER_STATUS_LABELS : SUBSCRIPTION_STATUS_LABELS;
  const styles =
    type === 'order' ? ORDER_STATUS_STYLES : SUBSCRIPTION_STATUS_STYLES;

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        styles[status] || 'bg-stone-100 text-stone-600 ring-stone-200'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

export default function AdminDashboard() {
  const { now, todayKey, override } = useClock();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const res = await api.get('/admin/summary');
      setSummary(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de charger le tableau de bord administrateur.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => loadSummary(), 0);
    return () => window.clearTimeout(timeout);
  }, [loadSummary]);

  const users = summary?.users;
  const subscriptions = summary?.subscriptions;
  const orders = summary?.orders;
  const products = summary?.products;
  const zones = summary?.zones;
  const productionSheets = summary?.productionSheets;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="flex flex-wrap items-end justify-between gap-6"
      >
        <div className="max-w-2xl">
          <motion.p
            variants={fadeUp}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-crust"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Supervision
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
          >
            Tableau de bord administrateur
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base"
          >
            Vue d’ensemble en lecture seule de l’activité Bakery2Go :
            utilisateurs, abonnements, commandes, catalogue et zones postales.
          </motion.p>
        </div>

        <motion.div
          variants={fadeUp}
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-3"
        >
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
              <Clock className="h-3.5 w-3.5 text-crust" />
              Horloge applicative
            </p>
            <p className="mt-0.5 text-sm font-semibold text-espresso">
              {formatDateTime(now)}
            </p>
            <p className="text-[11px] text-stone-500">
              {override ? 'Simulation active' : 'Heure réelle'} · {todayKey}
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadSummary(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-crust hover:text-crust-dark disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            Actualiser
          </button>
        </motion.div>
      </motion.div>

      {error && (
        <p className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-10 flex items-center gap-2 rounded-2xl border border-stone-200 bg-white/60 px-5 py-10 text-sm text-stone-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
          Chargement des indicateurs…
        </div>
      ) : (
        <>
          <motion.section
            variants={stagger}
            initial="hidden"
            animate="show"
            className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <motion.div variants={fadeUp}>
              <MetricCard
                icon={Users}
                label="Utilisateurs"
                value={users?.total ?? 0}
                detail={`${users?.byRole?.client || 0} clients · ${
                  users?.byRole?.boulanger || 0
                } boulangers · ${users?.byRole?.admin || 0} admins`}
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <MetricCard
                icon={Repeat}
                label="Abonnements"
                value={subscriptions?.total ?? 0}
                detail={`${subscriptions?.active || 0} actifs · ${
                  subscriptions?.paused || 0
                } en pause · ${subscriptions?.cancelled || 0} annulés`}
                tone="amber"
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <MetricCard
                icon={ShoppingBag}
                label="Commandes"
                value={orders?.total ?? 0}
                detail={`${orders?.byStatus?.en_attente || 0} en attente · ${
                  orders?.byStatus?.verrouillee || 0
                } verrouillées`}
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <MetricCard
                icon={Package}
                label="Produits"
                value={products?.total ?? 0}
                detail={`${products?.available || 0} disponibles au catalogue`}
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <MetricCard
                icon={MapPin}
                label="Zones postales"
                value={zones?.total ?? 0}
                detail={`${zones?.active || 0} zones actives`}
                tone="sage"
              />
            </motion.div>
            <motion.div variants={fadeUp}>
              <MetricCard
                icon={ClipboardList}
                label="Feuilles de production"
                value={productionSheets?.total ?? 0}
                detail={
                  productionSheets?.latest
                    ? `Dernière : ${formatDateLong(
                        productionSheets.latest.sheetDate || productionSheets.latest.date
                      )}`
                    : 'Aucune feuille générée'
                }
                tone="amber"
              />
            </motion.div>
          </motion.section>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-espresso">
                    Commandes récentes
                  </h2>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Activité acheteur, toutes sources confondues.
                  </p>
                </div>
                <span className="rounded-full bg-parchment px-2.5 py-1 text-[11px] font-semibold text-crust-dark">
                  Lecture seule
                </span>
              </div>

              {orders?.recent?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="bg-cream/80 text-[10px] uppercase tracking-[0.14em] text-stone-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Livraison</th>
                        <th className="px-4 py-3 font-semibold">Client</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Articles
                        </th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Total
                        </th>
                        <th className="px-5 py-3 font-semibold">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.recent.map((order) => (
                        <tr
                          key={order._id}
                          className="border-t border-stone-100"
                        >
                          <td className="px-5 py-3">
                            <p className="flex items-center gap-1.5 font-medium text-espresso">
                              <CalendarDays className="h-3.5 w-3.5 text-crust" />
                              {formatDateLong(order.deliveryDate)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-stone-400">
                              créée le {formatDateTime(order.createdAt)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-espresso">
                              {order.client?.name || 'Client supprimé'}
                            </p>
                            <p className="text-[11px] text-stone-400">
                              {order.client?.email || '—'}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-right text-stone-600">
                            {order.itemCount}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-crust-dark">
                            {formatPrice(order.total)}
                          </td>
                          <td className="px-5 py-3">
                            <StatusPill status={order.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-stone-500">
                  Aucune commande enregistrée pour le moment.
                </p>
              )}
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.08 }}
              className="rounded-2xl border border-stone-200/80 bg-white p-5"
            >
              <h2 className="font-display text-xl font-semibold text-espresso">
                Abonnements récents
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Formules récurrentes créées par les clients.
              </p>

              {subscriptions?.recent?.length ? (
                <div className="mt-4 space-y-3">
                  {subscriptions.recent.map((subscription) => (
                    <div
                      key={subscription._id}
                      className="rounded-xl border border-stone-200/80 bg-cream/50 px-3.5 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-espresso">
                            {subscription.label}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-stone-500">
                            {subscription.client?.name || 'Client supprimé'}
                          </p>
                        </div>
                        <StatusPill
                          status={subscription.status}
                          type="subscription"
                        />
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
                        {formatWeekdays(subscription.weekdays) ||
                          'Aucun jour sélectionné'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-stone-50 px-3 py-4 text-xs text-stone-500">
                  Aucun abonnement enregistré.
                </p>
              )}
            </motion.section>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE }}
              className="rounded-2xl border border-stone-200/80 bg-white p-5"
            >
              <h2 className="font-display text-xl font-semibold text-espresso">
                Répartition des commandes
              </h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {Object.entries(orders?.byStatus || {}).map(
                  ([status, count]) => (
                    <div
                      key={status}
                      className="flex items-center justify-between gap-2 rounded-xl bg-cream/60 px-3 py-2 text-sm"
                    >
                      <span className="text-stone-600">
                        {ORDER_STATUS_LABELS[status] || status}
                      </span>
                      <span className="font-display text-lg font-semibold text-espresso">
                        {count}
                      </span>
                    </div>
                  )
                )}
                {Object.keys(orders?.byStatus || {}).length === 0 && (
                  <p className="text-xs text-stone-500">
                    Aucune commande enregistrée.
                  </p>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                {Object.entries(orders?.bySource || {}).map(
                  ([source, count]) => (
                    <span
                      key={source}
                      className="rounded-full bg-parchment px-2.5 py-1 text-[11px] font-semibold text-crust-dark"
                    >
                      {source === 'precommande'
                        ? 'Précommande'
                        : source === 'abonnement'
                          ? 'Abonnement'
                          : 'Express'}{' '}
                      · {count}
                    </span>
                  )
                )}
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.06 }}
              className="rounded-2xl border border-stone-200/80 bg-white p-5"
            >
              <h2 className="font-display text-xl font-semibold text-espresso">
                Derniers comptes
              </h2>
              <div className="mt-4 space-y-2">
                {users?.recent?.map((account) => (
                  <div
                    key={account._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-100 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-espresso">
                        {account.name}
                      </p>
                      <p className="truncate text-[11px] text-stone-400">
                        {account.email}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-parchment px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-crust-dark">
                      {ROLE_LABELS[account.role] || account.role}
                    </span>
                  </div>
                ))}
                {!users?.recent?.length && (
                  <p className="text-xs text-stone-500">
                    Aucun compte enregistré.
                  </p>
                )}
              </div>
            </motion.section>
          </div>

          <p className="mt-8 rounded-xl border border-stone-200/80 bg-white/60 px-4 py-3 text-xs leading-relaxed text-stone-500">
            <ShieldCheck className="mr-1.5 inline h-3.5 w-3.5 text-crust" />
            Tableau de bord strictement en lecture seule : aucune action de
            création ou de modification de produit, de zone postale, de commande
            ou d’abonnement n’est disponible depuis cet espace.
          </p>
        </>
      )}
    </main>
  );
}
