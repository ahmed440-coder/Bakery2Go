import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Sparkles } from 'lucide-react';
import CatalogSection from '../components/CatalogSection';
import { EASE, fadeUp, stagger } from '../lib/motion';

export default function CatalogPage() {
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
            <Sparkles className="h-3.5 w-3.5" />
            Catalogue
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
          >
            Le catalogue du jour
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base"
          >
            Chaque produit est préparé à la main par nos boulangers partenaires.
            Filtrez par catégorie, choisissez vos favoris et retrouvez-les chez vous
            dès le lendemain matin.
          </motion.p>
        </div>

        <motion.div
          variants={fadeUp}
          className="flex items-center gap-2.5 rounded-2xl border border-stone-200/80 bg-white/70 px-4 py-3 text-sm text-stone-600"
        >
          <Clock className="h-4 w-4 text-crust" />
          <span>
            Commandez entre{' '}
            <strong className="font-semibold text-espresso">07 h 00</strong> et
            minuit
          </span>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
        className="mt-8"
      >
        <CatalogSection />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mt-14 rounded-2xl border border-stone-200/80 bg-white/60 px-6 py-5 text-sm leading-relaxed text-stone-600"
      >
        <p className="font-display text-lg font-semibold text-espresso">
          Une question sur une commande ?
        </p>
        <p className="mt-1.5">
          Les stocks sont mis à jour chaque matin par nos boulangers. Si un produit
          affiche « Épuisé », il reviendra dès la prochaine fournée. Pour toute
          demande particulière, écrivez-nous à{' '}
          <a
            href="mailto:bonjour@bakery2go.tn"
            className="font-medium text-crust underline decoration-crust/30 underline-offset-4 transition hover:text-crust-dark"
          >
            bonjour@bakery2go.tn
          </a>
          .
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-crust transition hover:text-crust-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l’accueil
        </Link>
      </motion.div>
    </main>
  );
}
