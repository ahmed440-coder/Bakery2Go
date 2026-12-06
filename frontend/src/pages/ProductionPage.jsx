import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock,
  LoaderCircle,
  Moon,
  Recycle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users,
  Wheat,
} from 'lucide-react';
import api from '../api/axios';
import { useClock } from '../context/ClockContext';
import { formatDateLong, isExpressWindowOpen, toLocalDateKey } from '../lib/constants';
import { EASE, fadeUp, stagger } from '../lib/motion';

const toLocalDateTimeInput = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

export default function ProductionPage() {
  const {
    enabled: clockEnabled,
    override: clockOverride,
    now: clockNow,
    todayKey,
    ready: clockReady,
    refresh: refreshClock,
  } = useClock();
  const surplusOpen = isExpressWindowOpen(clockNow);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [sheet, setSheet] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clockInput, setClockInput] = useState('');
  const [clockSaving, setClockSaving] = useState(false);
  const [clockError, setClockError] = useState('');
  const [surplusProducts, setSurplusProducts] = useState([]);
  const [surplusWindow, setSurplusWindow] = useState(null);
  const [surplusLoading, setSurplusLoading] = useState(true);
  const [surplusSavingId, setSurplusSavingId] = useState('');
  const [surplusError, setSurplusError] = useState('');
  const [surplusSuccess, setSurplusSuccess] = useState('');
  const [stockDrafts, setStockDrafts] = useState({});
  const dateTouched = useRef(false);
  const clockInputTouched = useRef(false);

  const refreshSheet = useCallback(async (date) => {
    setLoading(true);
    setError('');

    try {
      const res = await api.get(`/production-sheets/${date}`);
      setSheet(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setSheet(null);
      } else {
        setError(
          err.response?.data?.message ||
            'Impossible de charger la feuille de production.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const res = await api.get('/production-sheets');
      setHistory(res.data.sheets || []);
    } catch {
      setHistory([]);
    }
  }, []);

  const refreshSurplus = useCallback(async () => {
    try {
      const res = await api.get('/products/surplus/manage');
      const products = res.data.products || [];
      setSurplusProducts(products);
      setSurplusWindow(res.data.window || null);
      setStockDrafts(
        Object.fromEntries(
          products.map((product) => [
            product._id,
            String(product.stock ?? 0),
          ])
        )
      );
    } catch (err) {
      setSurplusError(
        err.response?.data?.message ||
          'Impossible de charger la gestion des surplus.'
      );
    } finally {
      setSurplusLoading(false);
    }
  }, []);

  // Tant que le boulanger n'a pas choisi une autre journée, la page suit la
  // date de l'horloge applicative (réelle ou simulée).
  useEffect(() => {
    if (clockReady && !dateTouched.current) {
      setSelectedDate(todayKey);
    }
  }, [clockReady, todayKey]);

  useEffect(() => {
    if (!clockInputTouched.current) {
      setClockInput(toLocalDateTimeInput(clockNow));
    }
  }, [clockNow]);

  useEffect(() => {
    let active = true;

    api
      .get(`/production-sheets/${selectedDate}`)
      .then((res) => {
        if (active) setSheet(res.data);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setSheet(null);
        } else {
          setError(
            err.response?.data?.message ||
              'Impossible de charger la feuille de production.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  useEffect(() => {
    let active = true;

    api
      .get('/production-sheets')
      .then((res) => {
        if (active) setHistory(res.data.sheets || []);
      })
      .catch(() => {
        if (active) setHistory([]);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get('/products/surplus/manage')
      .then((res) => {
        if (!active) return;
        const products = res.data.products || [];
        setSurplusProducts(products);
        setSurplusWindow(res.data.window || null);
        setStockDrafts(
          Object.fromEntries(
            products.map((product) => [
              product._id,
              String(product.stock ?? 0),
            ])
          )
        );
      })
      .catch((err) => {
        if (active) {
          setSurplusError(
            err.response?.data?.message ||
              'Impossible de charger la gestion des surplus.'
          );
        }
      })
      .finally(() => {
        if (active) setSurplusLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.post('/production-sheets/generate', {
        date: selectedDate,
      });
      setSheet(res.data.sheet);
      setSuccess(res.data.message);
      await refreshHistory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de générer la feuille de production.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const applyClock = async () => {
    if (!clockInput) {
      setClockError('Choisissez une date et une heure à simuler.');
      return;
    }

    setClockSaving(true);
    setClockError('');

    try {
      const res = await api.post('/dev/clock', {
        now: new Date(clockInput).toISOString(),
      });
      const simulatedDate = toLocalDateKey(res.data.now);
      clockInputTouched.current = false;
      dateTouched.current = false;
      setClockInput(toLocalDateTimeInput(res.data.now));
      setSelectedDate(simulatedDate);
      setSuccess(res.data.message);
      await refreshClock();
      await refreshSheet(simulatedDate);
    } catch (err) {
      setClockError(
        err.response?.data?.message ||
          "Impossible d'appliquer l'horloge de démonstration."
      );
    } finally {
      setClockSaving(false);
    }
  };

  const resetClock = async () => {
    setClockSaving(true);
    setClockError('');

    try {
      const res = await api.delete('/dev/clock');
      const realDate = toLocalDateKey(res.data.now);
      clockInputTouched.current = false;
      dateTouched.current = false;
      setClockInput(toLocalDateTimeInput(res.data.now));
      setSelectedDate(realDate);
      setSuccess(res.data.message);
      await refreshClock();
      await refreshSheet(realDate);
    } catch (err) {
      setClockError(
        err.response?.data?.message ||
          "Impossible de réinitialiser l'horloge."
      );
    } finally {
      setClockSaving(false);
    }
  };

  const publishSurplus = async (product) => {
    setSurplusSavingId(product._id);
    setSurplusError('');
    setSurplusSuccess('');

    try {
      const res = await api.patch(`/products/${product._id}/surplus`, {
        stock: Number(stockDrafts[product._id]),
      });
      setSurplusSuccess(res.data.message);
      await refreshSurplus();
    } catch (err) {
      setSurplusError(
        err.response?.data?.message ||
          'Impossible de publier ce surplus.'
      );
    } finally {
      setSurplusSavingId('');
    }
  };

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
            <ClipboardList className="h-3.5 w-3.5" />
            Espace boulanger
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
          >
            Feuille de production
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base"
          >
            À 00 h 00, les précommandes de la journée sont verrouillées et
            additionnées par produit avec les abonnements actifs.
          </motion.p>
        </div>

        <motion.div
          variants={fadeUp}
          className="flex items-end gap-2 rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-3"
        >
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
              Journée
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => {
                dateTouched.current = true;
                setSelectedDate(event.target.value);
                setLoading(true);
                setSuccess('');
                setError('');
              }}
              className="mt-1 rounded-lg border border-stone-300 bg-cream px-2.5 py-1.5 text-sm font-medium text-espresso outline-none focus:border-crust focus:ring-2 focus:ring-crust/20"
            />
          </label>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-full bg-crust px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crust-dark disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {generating ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Générer
          </button>
        </motion.div>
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

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.7fr_0.9fr]">
        <section>
          {loading ? (
            <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white/60 px-5 py-10 text-sm text-stone-500">
              <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
              Chargement de la feuille…
            </div>
          ) : !sheet ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-parchment text-crust-dark">
                <Moon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-espresso">
                Aucune feuille générée
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
                La génération automatique se déclenche à 00 h 00. Vous pouvez
                aussi la lancer maintenant pour la journée du{' '}
                {formatDateLong(`${selectedDate}T00:00:00`)}.
              </p>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-crust px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-crust-dark disabled:bg-stone-300"
              >
                {generating ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Générer la feuille
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                    <Wheat className="h-3.5 w-3.5 text-crust" />
                    Articles
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-espresso">
                    {sheet.totalItems}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                    <ClipboardList className="h-3.5 w-3.5 text-crust" />
                    Commandes
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-espresso">
                    {sheet.orderCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                    <CheckCircle2 className="h-3.5 w-3.5 text-crust" />
                    Verrouillées
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-espresso">
                    {sheet.lockedOrderCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                    <Users className="h-3.5 w-3.5 text-crust" />
                    Abonnements
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold text-espresso">
                    {sheet.subscriptionCount}
                  </p>
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-stone-200/80 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-espresso">
                      {formatDateLong(sheet.sheetDate)}
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Générée le {formatDateTime(sheet.generatedAt)} ·{' '}
                      {sheet.source === 'auto'
                        ? 'automatiquement à minuit'
                        : 'manuellement'}
                    </p>
                  </div>
                  <span className="rounded-full bg-parchment px-2.5 py-1 text-[11px] font-semibold text-crust-dark">
                    {sheet.items.length} produit(s)
                  </span>
                </div>

                {sheet.items.length === 0 ? (
                  <p className="px-5 py-10 text-center text-sm text-stone-500">
                    Aucun article à préparer pour cette journée.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-cream/80 text-[10px] uppercase tracking-[0.14em] text-stone-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Produit</th>
                          <th className="px-4 py-3 text-right font-semibold">
                            Précommandes
                          </th>
                          <th className="px-4 py-3 text-right font-semibold">
                            Abonnements
                          </th>
                          <th className="px-5 py-3 text-right font-semibold">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {sheet.items.map((item) => (
                          <tr
                            key={item.product}
                            className="border-t border-stone-100"
                          >
                            <td className="px-5 py-3 font-medium text-espresso">
                              {item.name}
                            </td>
                            <td className="px-4 py-3 text-right text-stone-600">
                              {item.orderQuantity}
                            </td>
                            <td className="px-4 py-3 text-right text-stone-600">
                              {item.subscriptionQuantity}
                            </td>
                            <td className="px-5 py-3 text-right">
                              <span className="inline-flex min-w-9 justify-center rounded-full bg-crust-soft px-2.5 py-1 text-sm font-bold text-crust-dark">
                                {item.quantity}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-stone-200 bg-cream/60">
                          <td className="px-5 py-3 font-semibold text-espresso">
                            Total à préparer
                          </td>
                          <td colSpan={2} />
                          <td className="px-5 py-3 text-right font-display text-lg font-semibold text-crust-dark">
                            {sheet.totalItems}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        <aside className="space-y-5">
          {clockEnabled && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="rounded-2xl border border-crust-soft bg-parchment/70 p-5"
            >
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-espresso">
                <Clock className="h-4 w-4 text-crust" />
                Horloge de démonstration
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Simulez 06 h 59, 07 h 00 et 23 h 59 pour vérifier la bascule
                J+1 / J+2 de la coupure nocturne.
              </p>

              <div className="mt-3 rounded-xl border border-stone-200 bg-white/80 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">
                  Heure applicative
                </p>
                <p className="mt-0.5 text-sm font-semibold text-espresso">
                  {formatDateTime(clockNow)}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {clockOverride ? 'Simulation active' : 'Heure réelle'}
                </p>
              </div>

              <label className="mt-3 block">
                <span className="text-xs font-semibold text-espresso">
                  Date et heure simulées
                </span>
                <input
                  type="datetime-local"
                  value={clockInput}
                  onChange={(event) => {
                    clockInputTouched.current = true;
                    setClockInput(event.target.value);
                  }}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-espresso outline-none focus:border-crust focus:ring-2 focus:ring-crust/20"
                />
              </label>

              {clockError && (
                <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-red-700">
                  <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {clockError}
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={applyClock}
                  disabled={clockSaving}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-espresso px-3 py-2 text-xs font-semibold text-cream transition hover:bg-crust-dark disabled:bg-stone-300"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  Appliquer
                </button>
                <button
                  type="button"
                  onClick={resetClock}
                  disabled={clockSaving}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-crust hover:text-crust-dark disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Réel
                </button>
              </div>
            </motion.div>
          )}

          <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-espresso">
              Dernières feuilles
            </h2>
            {history.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-stone-500">
                Aucune feuille enregistrée. Générez la journée en cours pour
                commencer.
              </p>
            ) : (
              <div className="mt-3 space-y-1.5">
                {history.slice(0, 8).map((entry) => (
                  <button
                    key={entry._id}
                    type="button"
                    onClick={() => {
                      dateTouched.current = true;
                      setSelectedDate(entry.date);
                      setLoading(true);
                      setSuccess('');
                      setError('');
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                      selectedDate === entry.date
                        ? 'bg-parchment text-crust-dark'
                        : 'text-stone-700 hover:bg-cream'
                    }`}
                  >
                    <span className="font-medium">
                      {formatDateLong(entry.sheetDate)}
                    </span>
                    <span className="text-xs font-semibold text-stone-500">
                      {entry.totalItems} art.
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200/80 bg-white/60 p-5 text-xs leading-relaxed text-stone-600">
            <p className="flex items-center gap-1.5 font-semibold text-espresso">
              <Moon className="h-3.5 w-3.5 text-crust" />
              Fonctionnement de la coupure
            </p>
            <p className="mt-1.5">
              Les précommandes encore « en attente » passent en « verrouillée ».
              La feuille additionne ensuite les quantités par produit, sans
              doublon : une seule feuille existe par date.
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-8 rounded-2xl border border-stone-200/80 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-espresso">
              <Recycle className="h-4 w-4 text-crust" />
              Publication des surplus
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-stone-600">
              {surplusWindow?.message ||
                'Saisissez les quantités d’invendus disponibles entre 07 h 00 et 15 h 00. La publication est bloquée hors de cette plage.'}
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
              surplusOpen
                ? 'bg-sage-soft text-sage ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-amber-200'
            }`}
          >
            {surplusOpen ? 'Fenêtre ouverte' : 'Fenêtre fermée'}
          </span>
        </div>

        {(surplusError || surplusSuccess) && (
          <div className="mt-3 space-y-2">
            {surplusSuccess && (
              <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-sage-soft/70 px-4 py-3 text-sm font-medium text-sage">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                {surplusSuccess}
              </p>
            )}
            {surplusError && (
              <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {surplusError}
              </p>
            )}
          </div>
        )}

        {surplusLoading ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-stone-500">
            <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
            Chargement des surplus…
          </div>
        ) : surplusProducts.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">
            Aucun produit Anti-Gaspi dans le catalogue. Ajoutez-en un pour
            publier des invendus.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {surplusProducts.map((product) => (
              <div
                key={product._id}
                className="rounded-xl border border-stone-200 bg-cream/60 p-4"
              >
                <p className="font-semibold text-espresso">{product.name}</p>
                <p className="mt-0.5 text-xs text-stone-500">
                  Stock actuel :{' '}
                  <strong className="text-espresso">
                    {product.stock ?? 0}
                  </strong>{' '}
                  unité(s)
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="999"
                    value={stockDrafts[product._id] ?? ''}
                    onChange={(event) =>
                      setStockDrafts((current) => ({
                        ...current,
                        [product._id]: event.target.value,
                      }))
                    }
                    disabled={!surplusOpen}
                    className="w-24 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm text-espresso outline-none focus:border-crust focus:ring-2 focus:ring-crust/20 disabled:bg-stone-100 disabled:text-stone-400"
                  />
                  <button
                    type="button"
                    onClick={() => publishSurplus(product)}
                    disabled={
                      !surplusOpen ||
                      surplusSavingId === product._id
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-crust px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-crust-dark disabled:cursor-not-allowed disabled:bg-stone-300"
                  >
                    {surplusSavingId === product._id ? (
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Recycle className="h-3.5 w-3.5" />
                    )}
                    Publier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
