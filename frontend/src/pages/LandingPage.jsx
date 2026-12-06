import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Croissant,
  HandHeart,
  Leaf,
  MapPin,
  Recycle,
  ShoppingBag,
  Sparkles,
  Sunrise,
  Truck,
  Wheat,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ZoneChecker from '../components/ZoneChecker';
import CatalogSection from '../components/CatalogSection';
import {
  EASE,
  fadeUp,
  scaleIn,
  stagger,
  viewportOnce,
} from '../lib/motion';

const MotionLink = motion.create(Link);

const MARQUEE = [
  { icon: Wheat, label: 'Farine locale' },
  { icon: Sunrise, label: 'Fournée à 6h30' },
  { icon: Croissant, label: 'Pur beurre' },
  { icon: Leaf, label: 'Engagement anti-gaspi' },
  { icon: Truck, label: 'Livraison 7h — 10h' },
  { icon: MapPin, label: 'Monastir · Sousse' },
];

const PILLARS = [
  {
    icon: Wheat,
    title: 'Fournée à l’aube',
    text: 'Pétrie dès 4h, cuite à 6h30, livrée encore tiède.',
  },
  {
    icon: MapPin,
    title: 'Zones locales couvertes',
    text: 'Monastir, Skanes et Sousse livrés chaque matin.',
  },
  {
    icon: Clock,
    title: 'Précommande sans attente',
    text: 'Commandez entre 07 h 00 et minuit, recevez sans faire la queue.',
  },
  {
    icon: Sparkles,
    title: 'Engagement anti-gaspi',
    text: 'Les invendus deviennent des paniers à prix doux.',
  },
];

const STEPS = [
  {
    icon: MapPin,
    title: 'Vérifiez votre zone',
    text: 'Saisissez votre code postal : nous confirmons la couverture et les frais de livraison en un instant.',
  },
  {
    icon: ShoppingBag,
    title: 'Précommandez la veille',
    text: 'Choisissez vos pains, viennoiseries et paniers anti-gaspi entre 07 h 00 et minuit.',
  },
  {
    icon: Truck,
    title: 'Recevez avant 10h',
    text: 'Votre commande arrive fraîche entre 7h et 10h, prête à être partagée.',
  },
];

const SURPLUS_POINTS = [
  {
    icon: Recycle,
    title: 'Invendus sauvés',
    text: 'Chaque panier évite le gaspillage d’une fournée encore délicieuse.',
  },
  {
    icon: HandHeart,
    title: 'Prix justes',
    text: 'Jusqu’à 50% de réduction, sans compromis sur la qualité.',
  },
  {
    icon: Leaf,
    title: 'Circuit court',
    text: 'Des boulangeries de quartier, livrées au plus près de chez vous.',
  },
];

const STATS = [
  { value: '7h — 10h', label: 'Créneau de livraison' },
  { value: '−50%', label: 'Paniers anti-gaspi' },
  { value: '100%', label: 'Fait main, chaque jour' },
];

const HERO_IMAGES = {
  main: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85',
  croissant:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
  pastry:
    'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=800&q=80',
  surplus:
    'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1000&q=80',
  baker:
    'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80',
};

export default function LandingPage() {
  const { user, logout } = useAuth();
  const isStaff = user && ['boulanger', 'admin'].includes(user.role);
  const staffHome = user?.role === 'admin' ? '/admin' : '/production';

  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-crust/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-sage/10 blur-3xl" />

        <div className="relative mx-auto grid min-h-[90vh] max-w-7xl items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.03fr_0.97fr] lg:gap-16 lg:pb-20 lg:pt-16">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-stone-200/90 bg-white/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-crust shadow-sm backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Livraison matinale
              <span className="h-1 w-1 rounded-full bg-crust/50" />
              Artisanat local
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight text-espresso sm:text-6xl xl:text-[4.6rem]"
            >
              Le pain chaud,{' '}
              <span className="italic text-crust">livré</span> avant que la ville
              ne s’éveille.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg"
            >
              Pains au levain, viennoiseries pur beurre, pâtisseries de saison et
              paniers anti-gaspi : précommandez la veille auprès de nos
              boulangeries artisanales, nous livrons chez vous entre 7h et 10h.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              {isStaff ? (
                <MotionLink
                  to={staffHome}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex items-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark"
                >
                  {user.role === 'admin'
                    ? 'Tableau de bord'
                    : 'Feuille de production'}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </MotionLink>
              ) : (
                <MotionLink
                  to="/catalog"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex items-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark"
                >
                  Commander maintenant
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </MotionLink>
              )}

              {user ? (
                <motion.button
                  type="button"
                  onClick={logout}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="rounded-full border border-stone-300 bg-white/60 px-6 py-3.5 text-sm font-semibold text-stone-700 transition-colors hover:border-crust hover:text-crust-dark"
                >
                  Déconnexion
                </motion.button>
              ) : (
                <>
                  <MotionLink
                    to="/login"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-full border border-stone-300 bg-white/60 px-6 py-3.5 text-sm font-semibold text-stone-700 transition-colors hover:border-crust hover:text-crust-dark"
                  >
                    Se connecter
                  </MotionLink>
                  <Link
                    to="/register"
                    className="text-sm font-semibold text-crust underline decoration-crust/30 underline-offset-4 transition hover:text-crust-dark"
                  >
                    Créer un compte
                  </Link>
                </>
              )}
            </motion.div>

            {user && (
              <motion.p variants={fadeUp} className="mt-4 text-sm text-stone-500">
                Bonjour{' '}
                <strong className="font-semibold text-espresso">{user.name}</strong>,
                votre fournée vous attend.
              </motion.p>
            )}

            <motion.div variants={fadeUp} className="mt-9">
              <ZoneChecker glass />
            </motion.div>

            <motion.dl
              variants={fadeUp}
              className="mt-9 grid max-w-xl grid-cols-3 gap-4 border-t border-stone-200/80 pt-6"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-semibold text-crust-dark">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.15 }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="grid h-[430px] grid-cols-2 grid-rows-[1.15fr_0.85fr] gap-4 sm:h-[540px] lg:h-[620px]">
              <div className="relative row-span-2 overflow-hidden rounded-[2rem] border border-white/40 shadow-[0_45px_95px_-55px_rgba(28,25,23,0.65)]">
                <img
                  src={HERO_IMAGES.main}
                  alt="Pains au levain dorés sortis du four"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/65 via-espresso/5 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/70">
                    La pièce maîtresse
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-cream">
                    Pain au levain naturel
                  </p>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[1.6rem] border border-white/40">
                <img
                  src={HERO_IMAGES.croissant}
                  alt="Croissants pur beurre feuilletés"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/40 to-transparent" />
              </div>

              <div className="relative overflow-hidden rounded-[1.6rem] border border-white/40">
                <img
                  src={HERO_IMAGES.pastry}
                  alt="Pâtisseries dorées en vitrine"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/40 to-transparent" />
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -left-3 top-8 hidden items-center gap-3 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-xl shadow-amber-900/10 backdrop-blur sm:flex"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-crust-soft text-crust">
                <Sunrise className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-stone-500">
                  Fournée du matin
                </p>
                <p className="font-display text-lg font-semibold text-espresso">
                  06h30
                </p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 9, 0] }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.8,
              }}
              className="absolute bottom-8 right-2 flex items-center gap-3 rounded-2xl bg-espresso px-4 py-3.5 text-cream shadow-xl shadow-espresso/30 sm:-right-3"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-400/15 text-amber-400">
                <Recycle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-cream/50">
                  Paniers anti-gaspi
                </p>
                <p className="font-display text-lg font-semibold">−50%</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="overflow-hidden border-y border-stone-200/80 bg-espresso py-4 text-cream">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-10 whitespace-nowrap"
        >
          {[...MARQUEE, ...MARQUEE].map((item, index) => {
            const Icon = item.icon;
            return (
              <span
                key={`${item.label}-${index}`}
                className="flex items-center gap-3 text-sm font-medium tracking-wide text-cream/80"
              >
                <Icon className="h-4 w-4 text-amber-400" />
                {item.label}
                <span className="h-1 w-1 rounded-full bg-cream/30" />
              </span>
            );
          })}
        </motion.div>
      </section>

      <section className="border-y border-stone-200/80 bg-white/40">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-stone-200/70 px-5 sm:grid-cols-2 sm:divide-y-0 sm:px-8 lg:grid-cols-4 lg:divide-x"
        >
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                variants={fadeUp}
                className="flex items-start gap-4 py-6 sm:px-6 lg:px-8 lg:py-8"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cream text-crust ring-1 ring-stone-200/80">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-espresso">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500">
                    {pillar.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <section
        id="comment-ca-marche"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8"
      >
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.75, ease: EASE }}
            className="relative order-2 lg:order-1"
          >
            <div className="overflow-hidden rounded-[2rem] border border-stone-200/80 shadow-[0_40px_80px_-55px_rgba(120,53,15,0.55)]">
              <img
                src={HERO_IMAGES.baker}
                alt="Boulanger façonnant la pâte à l’aube"
                className="h-[420px] w-full object-cover sm:h-[520px]"
              />
            </div>
            <div className="absolute -bottom-6 right-2 max-w-[250px] rounded-2xl border border-stone-200/80 bg-cream/95 p-4 shadow-xl backdrop-blur sm:right-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-crust">
                Le détail qui compte
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold leading-snug text-espresso">
                Votre commande est préparée après validation, jamais avant.
              </p>
            </div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="order-1 lg:order-2"
          >
            <motion.p
              variants={fadeUp}
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-crust"
            >
              Le rituel du matin
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
            >
              Trois gestes, et demain matin est déjà prêt.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base"
            >
              Pas de file d’attente, pas de réveil à l’aube : nous préparons votre
              commande pendant que vous dormez, puis nous la déposons chez vous
              encore tiède.
            </motion.p>

            <div className="mt-8 space-y-4">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.title}
                    variants={fadeUp}
                    className="flex gap-4 rounded-2xl border border-stone-200/70 bg-white/60 p-4"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-crust-soft text-crust">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                        Étape 0{index + 1}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-semibold text-espresso">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-stone-500">
                        {step.text}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.75, ease: EASE }}
          className="relative overflow-hidden rounded-[2.5rem] bg-espresso text-cream"
        >
          <div className="grid lg:grid-cols-2">
            <div className="relative z-10 p-8 sm:p-12 lg:p-16">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-400">
                Engagement anti-gaspi
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                Les invendus deviennent la meilleure affaire du matin.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-cream/70 sm:text-base">
                Chaque soir, nos boulangers composent des paniers surprise avec les
                produits du jour. Vous profitez d’un prix doux, eux évitent le
                gaspillage : tout le monde y gagne.
              </p>

              <ul className="mt-8 space-y-4">
                {SURPLUS_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <li key={point.title} className="flex items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream/10 text-amber-400">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-cream">
                          {point.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-cream/60">
                          {point.text}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <MotionLink
                to="/catalog"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group mt-8 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-sm font-semibold text-espresso transition-colors hover:bg-amber-300"
              >
                {isStaff ? 'Consulter le catalogue' : 'Découvrir les paniers'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </MotionLink>
            </div>

            <div className="relative min-h-[340px] lg:min-h-full">
              <img
                src={HERO_IMAGES.surplus}
                alt="Panier de pains artisanaux anti-gaspi"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/30 to-transparent lg:bg-gradient-to-r" />
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
                className="absolute bottom-6 right-6 rounded-2xl bg-cream/95 px-5 py-4 text-espresso shadow-xl"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                  Paniers sauvés cette semaine
                </p>
                <p className="mt-1 font-display text-3xl font-semibold">128</p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      <section
        id="catalogue"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8"
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <motion.p
              variants={fadeUp}
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-crust"
            >
              La vitrine du jour
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl"
            >
              Fraîchement sorti du four
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600"
            >
              Pains au levain, viennoiseries feuilletées, pâtisseries de saison et
              paniers surprise : découvrez ce que nos boulangers préparent
              aujourd’hui.
            </motion.p>
          </div>

          <motion.div variants={fadeUp}>
            <MotionLink
              to="/catalog"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/70 px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:border-crust hover:text-crust-dark"
            >
              Voir tout le catalogue
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </MotionLink>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.65, ease: EASE }}
          className="mt-8"
        >
          <CatalogSection preview />
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden rounded-[2.5rem] border border-crust/20 bg-gradient-to-br from-crust-soft via-cream to-parchment px-6 py-14 sm:px-12 lg:px-16"
        >
          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-crust/10 blur-2xl"
          />
          <div className="relative max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-crust">
              Prêt pour demain matin ?
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl">
              Réveillez vos matins avec le goût du vrai pain.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              Créez votre compte en une minute, vérifiez votre zone et laissez-nous
              préparer votre première commande. C’est simple, frais, et toujours
              artisanal.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {user ? (
                <MotionLink
                  to="/catalog"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex items-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark"
                >
                  Accéder au catalogue
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </MotionLink>
              ) : (
                <>
                  <MotionLink
                    to="/register"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group inline-flex items-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark"
                  >
                    Créer un compte
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </MotionLink>
                  <MotionLink
                    to="/login"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-full border border-stone-300 bg-white/70 px-6 py-3.5 text-sm font-semibold text-stone-700 transition-colors hover:border-crust hover:text-crust-dark"
                  >
                    Se connecter
                  </MotionLink>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
