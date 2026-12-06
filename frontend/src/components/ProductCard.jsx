import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CakeSlice,
  CircleCheck,
  CircleX,
  Clock,
  Croissant,
  Plus,
  Recycle,
  Wheat,
} from 'lucide-react';
import {
  CATEGORY_IMAGES,
  CATEGORY_LABELS,
  formatPrice,
  isExpressWindowOpen,
} from '../lib/constants';
import { EASE } from '../lib/motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useClock } from '../context/ClockContext';

const CATEGORY_ICONS = {
  pain: Wheat,
  viennoiserie: Croissant,
  patisserie: CakeSlice,
  surplus: Recycle,
};

export default function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const { now } = useClock();
  const isClient = user?.role === 'client';
  const isGuest = !user;
  const Icon = CATEGORY_ICONS[product.category] || Wheat;
  const categoryLabel = CATEGORY_LABELS[product.category] || product.category;
  const image =
    product.image || CATEGORY_IMAGES[product.category] || CATEGORY_IMAGES.pain;

  const isSurplus = product.category === 'surplus';
  const stock = Number(product.stock) || 0;
  const expressOpen = isExpressWindowOpen(now);
  const surplusOrderable = !isSurplus || (expressOpen && stock > 0);
  const cartQuantity =
    items.find((item) => item.productId === String(product._id))?.quantity || 0;
  const availableStock = isSurplus ? Math.max(0, stock - cartQuantity) : stock;
  const canAdd =
    isClient &&
    product.isAvailable &&
    surplusOrderable &&
    (!isSurplus || availableStock > 0);

  const availabilityLabel = isSurplus
    ? expressOpen
      ? availableStock > 0
        ? `${availableStock} dispo`
        : 'Épuisé'
      : 'Express fermé'
    : product.isAvailable
      ? 'Disponible'
      : 'Épuisé';

  const availabilityOk = isSurplus
    ? expressOpen && availableStock > 0
    : product.isAvailable;

  const buttonLabel = isSurplus
    ? !expressOpen
      ? 'Express fermé'
      : availableStock > 0
        ? 'Ajouter'
        : 'Épuisé'
    : product.isAvailable
      ? 'Ajouter'
      : 'Épuisé';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: EASE }}
      whileHover={{ y: -6 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition-shadow duration-300 hover:shadow-[0_28px_55px_-32px_rgba(120,53,15,0.55)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-parchment">
        {imageFailed ? (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-parchment via-cream to-crust-soft">
            <Icon className="h-12 w-12 text-crust/50" strokeWidth={1.4} />
          </div>
        ) : (
          <img
            src={image}
            alt={product.name}
            onError={() => setImageFailed(true)}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/45 via-espresso/5 to-transparent" />

        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-crust-dark shadow-sm backdrop-blur">
          <Icon className="h-3 w-3" />
          {categoryLabel}
        </span>

        <span
          className={`absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur ${
            availabilityOk
              ? 'bg-sage-soft/95 text-sage'
              : 'bg-white/90 text-stone-500'
          }`}
        >
          {availabilityOk ? (
            <CircleCheck className="h-3.5 w-3.5" />
          ) : (
            <CircleX className="h-3.5 w-3.5" />
          )}
          {availabilityLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-semibold leading-snug text-espresso">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-500">
          {product.description || 'Une recette de saison préparée à la main.'}
        </p>

        {isSurplus && (
          <p
            className={`mt-2 flex items-start gap-1.5 text-xs font-medium leading-relaxed ${
              expressOpen && availableStock > 0 ? 'text-sage' : 'text-amber-800'
            }`}
          >
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {expressOpen
              ? availableStock > 0
                ? `Vente express 07 h–15 h · livraison aujourd'hui · ${availableStock} unité(s) restante(s).`
                : 'Stock épuisé : plus d’invendus disponibles aujourd’hui.'
              : 'La vente express des surplus est ouverte de 07 h 00 à 15 h 00.'}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
              Prix
            </p>
            <span className="font-display text-xl font-semibold text-crust-dark">
              {formatPrice(product.price)}
            </span>
          </div>
          {isClient ? (
            <motion.button
              type="button"
              onClick={() => {
                const currentQuantity =
                  items.find((item) => item.productId === String(product._id))
                    ?.quantity || 0;
                const remaining = isSurplus
                  ? Math.max(0, stock - currentQuantity)
                  : 99;
                if (remaining < 1) return;
                addItem(product, Math.min(1, remaining));
              }}
              disabled={!canAdd}
              whileHover={canAdd ? { y: -2 } : undefined}
              whileTap={canAdd ? { scale: 0.97 } : undefined}
              className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-3.5 py-2 text-xs font-semibold text-cream transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
            >
              <Plus className="h-3.5 w-3.5" />
              {buttonLabel}
            </motion.button>
          ) : isGuest ? (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-crust px-3.5 py-2 text-xs font-semibold text-crust-dark transition-colors hover:bg-crust-soft"
            >
              Se connecter
            </Link>
          ) : (
            <span className="rounded-full border border-stone-200 bg-cream px-3 py-1.5 text-[11px] font-semibold text-stone-500">
              Lecture seule
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
