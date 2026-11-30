import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Quote,
  ShieldCheck,
  Star,
  Wheat,
} from 'lucide-react';
import { EASE, spring } from '../lib/motion';

const HIGHLIGHTS = [
  {
    quote:
      'Le pain au levain de la maison a changé mes matins. On sent le travail de la main.',
    author: 'Ines, cliente à Monastir',
    role: 'Cliente depuis 2024',
  },
  {
    quote:
      'Je prépare mes fournées la veille et je sais exactement ce qui partira au matin.',
    author: 'Youssef, boulanger partenaire',
    role: 'Boulangerie du Port',
  },
  {
    quote:
      'Les paniers anti-gaspi sont devenus notre rendez-vous du samedi. Tout y est.',
    author: 'Sarra, cliente à Sousse',
    role: 'Cliente depuis 2025',
  },
];

const BENEFITS = [
  'Livraison fraîche entre 7h et 10h',
  'Paniers anti-gaspi dès 4,50 DT',
  'Boulangeries artisanales sélectionnées',
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  const location = useLocation();
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setHighlight((current) => (current + 1) % HIGHLIGHTS.length);
    }, 6500);

    return () => clearInterval(interval);
  }, []);

  const active = HIGHLIGHTS[highlight];

  return (
    <main className="grid min-h-[calc(100vh-4.25rem)] lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-espresso lg:block">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/70 via-espresso/45 to-espresso/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(180,83,9,0.35),transparent_55%)]" />

        <div className="relative flex h-full min-h-[calc(100vh-4.25rem)] flex-col justify-between p-10 text-cream xl:p-14">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-crust text-cream">
                <Wheat className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-semibold tracking-tight">
                Bakery<span className="text-amber-400">2Go</span>
              </span>
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 bg-cream/10 px-3 py-1.5 text-[11px] font-medium text-cream/80 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-sage" />
              Espace sécurisé
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>

            <div className="mt-5 min-h-[150px]">
              <AnimatePresence mode="wait">
                <motion.figure
                  key={highlight}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <Quote className="h-7 w-7 text-amber-400/80" />
                  <blockquote className="mt-3 font-display text-3xl font-medium leading-snug text-cream xl:text-4xl">
                    {active.quote}
                  </blockquote>
                  <figcaption className="mt-4">
                    <p className="text-sm font-semibold text-cream">{active.author}</p>
                    <p className="text-xs text-cream/55">{active.role}</p>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {HIGHLIGHTS.map((item, index) => (
                <button
                  key={item.author}
                  type="button"
                  onClick={() => setHighlight(index)}
                  aria-label={`Afficher le témoignage ${index + 1}`}
                  className="relative h-1.5 rounded-full transition-all"
                  style={{ width: index === highlight ? 28 : 10 }}
                >
                  {index === highlight ? (
                    <motion.span
                      layoutId="auth-quote-dot"
                      className="absolute inset-0 rounded-full bg-amber-400"
                      transition={spring}
                    />
                  ) : (
                    <span className="absolute inset-0 rounded-full bg-cream/25" />
                  )}
                </button>
              ))}
            </div>

            <ul className="mt-10 space-y-3 border-t border-cream/15 pt-6">
              {BENEFITS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-sm text-cream/80"
                >
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-sage/25 text-sage">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <section className="relative flex items-center justify-center bg-cream px-6 py-12 sm:px-10 lg:px-16">
        <Link
          to="/"
          className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 transition hover:text-crust-dark lg:left-10 lg:top-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à l’accueil
        </Link>

        <div className="w-full max-w-md pt-8 lg:pt-0">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-crust text-cream">
                <Wheat className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-semibold tracking-tight text-espresso">
                Bakery<span className="text-crust">2Go</span>
              </span>
            </Link>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-crust">
                Bakery2Go
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-espresso">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-3 text-sm leading-relaxed text-stone-500">
                  {subtitle}
                </p>
              )}

              <div className="mt-8">{children}</div>

              {footer && (
                <div className="mt-7 text-sm text-stone-500">{footer}</div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}
