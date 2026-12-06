import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, Clock, LoaderCircle, RefreshCw, Wheat } from 'lucide-react';
import api from '../api/axios';
import ProductCard from './ProductCard';
import { CATEGORIES, isExpressWindowOpen } from '../lib/constants';
import { EASE, spring } from '../lib/motion';
import { useClock } from '../context/ClockContext';

export default function CatalogSection({ preview = false }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState('');
  const { now } = useClock();
  const expressOpen = isExpressWindowOpen(now);

  useEffect(() => {
    let active = true;

    const query =
      category === 'all' ? '/products' : `/products?category=${category}`;

    api
      .get(query)
      .then((res) => {
        if (active) setProducts(res.data);
      })
      .catch(() => {
        if (active) {
          setError(
            'Le catalogue ne répond pas pour le moment. Vérifiez votre connexion puis réessayez.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [category, refreshKey]);

  useEffect(() => {
    const handleFocus = () => {
      setRefreshing(true);
      setRefreshKey((k) => k + 1);
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const visibleProducts = preview ? products.slice(0, 6) : products;

  const handleCategory = (value) => {
    if (value === category) return;
    setCategory(value);
    setRefreshing(true);
    setError('');
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setError('');
    setRefreshKey((k) => k + 1);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat.value;
            return (
              <motion.button
                key={cat.value}
                type="button"
                onClick={() => handleCategory(cat.value)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                aria-pressed={active}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'text-cream'
                    : 'border border-stone-200 bg-white/70 text-stone-600 hover:border-crust/40 hover:text-crust-dark'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalog-tab-pill"
                    className="absolute inset-0 rounded-full bg-espresso"
                    transition={spring}
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white/70 px-3.5 py-2 text-xs font-semibold text-stone-600 transition hover:border-crust hover:text-crust-dark"
          aria-label="Rafraîchir le catalogue"
          title="Rafraîchir le catalogue"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Rafraîchir
        </button>
      </div>

      {category === 'surplus' && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 flex items-start gap-3 rounded-2xl border px-5 py-4 text-sm ${
            expressOpen
              ? 'border-emerald-200 bg-sage-soft/70 text-sage'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">
              {expressOpen
                ? 'Vente express ouverte jusqu’à 15 h 00'
                : 'Vente express fermée'}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed">
              {expressOpen
                ? 'Les invendus publiés par le boulanger sont livrés le jour même. Le stock est décrémenté à chaque commande.'
                : 'Les invendus sont publiés et commandés uniquement entre 07 h 00 et 15 h 00. Vous pouvez toujours passer une précommande classique.'}
            </p>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {refreshing && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mt-4 flex items-center gap-2 text-xs font-medium text-crust"
          >
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            Nouvelle sélection en cours…
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: preview ? 3 : 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white"
              >
                <div className="aspect-[4/3] animate-pulse bg-parchment" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded-full bg-stone-200" />
                  <div className="h-3 w-full animate-pulse rounded-full bg-stone-100" />
                  <div className="h-3 w-4/5 animate-pulse rounded-full bg-stone-100" />
                  <div className="flex justify-between pt-3">
                    <div className="h-5 w-16 animate-pulse rounded-full bg-stone-200" />
                    <div className="h-5 w-24 animate-pulse rounded-full bg-stone-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-14 text-center"
          >
            <Wheat className="mx-auto h-8 w-8 text-crust" />
            <p className="mt-3 font-display text-xl font-semibold text-espresso">
              {category === 'surplus'
                ? 'Pas d’invendus publiés'
                : 'Le four est encore vide…'}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              {category === 'surplus'
                ? 'Aucun invendu publié pour le moment. Le boulanger publie les surplus entre 07 h 00 et 15 h 00.'
                : 'Aucun produit dans cette catégorie pour le moment. Revenez un peu plus tard, la prochaine fournée arrive.'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className={`grid gap-5 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-3 ${
              refreshing ? 'opacity-60' : 'opacity-100'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {visibleProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
