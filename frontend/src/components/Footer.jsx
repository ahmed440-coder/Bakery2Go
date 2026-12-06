import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Mail, MapPin, Wheat } from 'lucide-react';
import { fadeUp, stagger, viewportOnce } from '../lib/motion';

const COVERAGE = [
  { code: '5000', city: 'Monastir Centre' },
  { code: '5060', city: 'Skanes / Facultés' },
  { code: '4000', city: 'Sousse Centre' },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-stone-200/80 bg-espresso text-cream/80">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]"
      >
        <motion.div variants={fadeUp}>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-crust text-cream">
              <Wheat className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl font-semibold tracking-tight text-cream">
              Bakery<span className="text-amber-400">2Go</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/65">
            Des pains et viennoiseries façonnés à l’aube par des artisans
            passionnés, précommandés la veille et livrés chez vous avant que la
            journée ne commence.
          </p>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            Artisanat local, livraison matinale
          </p>
        </motion.div>

        <motion.div variants={fadeUp}>
          <h3 className="font-display text-lg text-cream">Navigation</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="transition hover:text-amber-400">
                Accueil
              </Link>
            </li>
            <li>
              <Link to="/catalog" className="transition hover:text-amber-400">
                Catalogue du jour
              </Link>
            </li>
            <li>
              <Link
                to="/#comment-ca-marche"
                className="transition hover:text-amber-400"
              >
                Comment ça marche
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition hover:text-amber-400">
                Créer un compte
              </Link>
            </li>
          </ul>
        </motion.div>

        <motion.div variants={fadeUp}>
          <h3 className="font-display text-lg text-cream">Couverture</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {COVERAGE.map((zone) => (
              <li key={zone.code} className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {zone.city}
                  <span className="ml-1.5 text-cream/40">({zone.code})</span>
                </span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div variants={fadeUp}>
          <h3 className="font-display text-lg text-cream">Nous joindre</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>Livraison du lundi au dimanche, 7h — 10h</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Wheat className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>Commandes à passer entre 07 h 00 et minuit</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <a
                href="mailto:bonjour@bakery2go.tn"
                className="transition hover:text-amber-400"
              >
                bonjour@bakery2go.tn
              </a>
            </li>
          </ul>
        </motion.div>
      </motion.div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            © {new Date().getFullYear()} Bakery2Go. Fait avec de la farine et
            beaucoup d’amour.
          </p>
          <p>Paiement à la livraison · Produits frais du jour</p>
        </div>
      </div>
    </footer>
  );
}
