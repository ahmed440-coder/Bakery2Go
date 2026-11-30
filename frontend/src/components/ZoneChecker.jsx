import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CircleCheck,
  CircleX,
  LoaderCircle,
  MapPin,
  MoveRight,
} from 'lucide-react';
import api from '../api/axios';
import { formatPrice } from '../lib/constants';
import { EASE } from '../lib/motion';
import PostalMapPicker from './PostalMapPicker';

const SAMPLE_CODES = ['5000', '5060', '4000'];

export default function ZoneChecker({ glass = false, compact = false }) {
  const [postalCode, setPostalCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  const checkZone = async (code) => {
    const trimmed = String(code ?? postalCode).trim();
    if (!trimmed) {
      setError('Veuillez saisir votre code postal.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.get(`/zones/check/${encodeURIComponent(trimmed)}`);
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible de vérifier ce code postal pour le moment. Réessayez dans un instant.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    checkZone();
  };

  const handleSample = (code) => {
    setPostalCode(code);
    checkZone(code);
  };

  const handleMapConfirm = (code) => {
    setPostalCode(code);
    setError('');
    checkZone(code);
  };

  const shellClass = glass
    ? 'rounded-[1.6rem] border border-white/60 bg-white/55 p-5 shadow-[0_32px_70px_-42px_rgba(28,25,23,0.55)] backdrop-blur-xl sm:p-6'
    : `rounded-3xl border border-stone-200/80 bg-white/90 shadow-[0_24px_60px_-40px_rgba(120,53,15,0.45)] backdrop-blur ${
        compact ? 'p-6' : 'p-6 sm:p-8'
      }`;

  return (
    <div className={shellClass}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-crust">
            <MapPin className="h-3.5 w-3.5" />
            Zone de livraison
          </p>
          <h2
            className={`mt-2 font-display font-semibold text-espresso ${
              glass ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            Votre quartier est-il couvert ?
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
            Saisissez votre code postal pour connaître les frais et le créneau de
            livraison de votre adresse.
          </p>
        </div>
        <span className="hidden rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-semibold text-sage sm:inline-flex">
          Livraison 7h — 10h
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            value={postalCode}
            onChange={(event) => {
              setPostalCode(event.target.value);
              setError('');
              setResult(null);
            }}
            placeholder="Votre code postal, ex. 5000"
            className="w-full rounded-xl border border-white/70 bg-white/85 py-3 pl-11 pr-4 text-sm text-espresso shadow-sm transition placeholder:text-stone-400 focus:border-crust focus:outline-none focus:ring-2 focus:ring-crust/25"
            aria-label="Code postal"
          />
        </div>
        <motion.button
          type="button"
          onClick={() => setMapOpen(true)}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-semibold text-stone-700 shadow-sm transition-colors hover:border-crust/50 hover:text-crust-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-crust/40"
        >
          <MapPin className="h-4 w-4" />
          Choisir sur la carte
        </motion.button>
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-espresso px-6 py-3 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <MoveRight className="h-4 w-4" />
          )}
          {loading ? 'Vérification…' : 'Vérifier ma zone'}
        </motion.button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone-500">
        <span>Essayez :</span>
        {SAMPLE_CODES.map((code) => (
          <motion.button
            key={code}
            type="button"
            onClick={() => handleSample(code)}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="rounded-full border border-white/70 bg-white/70 px-2.5 py-1 font-medium text-stone-600 transition hover:border-crust/40 hover:text-crust-dark"
          >
            {code}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="zone-error"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/95 px-4 py-3 text-sm text-red-700"
          >
            <CircleX className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {result && (
          <motion.div
            key={result.eligible ? 'zone-eligible' : 'zone-unavailable'}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className={`mt-4 rounded-2xl border px-4 py-4 text-sm ${
              result.eligible
                ? 'border-sage/25 bg-sage-soft/90 text-sage'
                : 'border-stone-200 bg-white/80 text-stone-600'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {result.eligible ? (
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CircleX className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div>
                <p className="font-semibold">{result.message}</p>
                {result.eligible && result.zone && (
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs">
                    <span>
                      Ville :{' '}
                      <strong className="font-semibold">{result.zone.city}</strong>
                    </span>
                    <span>
                      Frais de livraison :{' '}
                      <strong className="font-semibold">
                        {formatPrice(result.zone.deliveryFee)}
                      </strong>
                    </span>
                  </div>
                )}
                {!result.eligible && (
                  <p className="mt-1.5 text-xs text-stone-500">
                    Inscrivez-vous pour être prévenu dès l’ouverture de votre
                    quartier.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <PostalMapPicker
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        onConfirm={handleMapConfirm}
      />
    </div>
  );
}
