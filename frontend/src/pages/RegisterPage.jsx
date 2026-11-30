import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChefHat,
  CircleCheck,
  CircleX,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  ShoppingBag,
  User,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../lib/constants';
import { EASE, spring } from '../lib/motion';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import FormField from '../components/FormField';
import PasswordField from '../components/PasswordField';
import PostalMapPicker from '../components/PostalMapPicker';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_OPTIONS = [
  {
    value: 'client',
    icon: ShoppingBag,
    title: 'Client',
    text: 'Je commande des produits frais et des paniers anti-gaspi.',
  },
  {
    value: 'boulanger',
    icon: ChefHat,
    title: 'Boulanger partenaire',
    text: 'Je gère mon catalogue et mes fournées quotidiennes.',
  },
];

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: 'client',
    name: '',
    email: '',
    postalCode: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [zone, setZone] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const isBaker = form.role === 'boulanger';

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setError('');
    if (field === 'postalCode') setZone(null);
  };

  const checkZone = async (value) => {
    const code = String(value ?? form.postalCode).trim();
    if (!code) {
      setZone(null);
      return;
    }

    setZone({ loading: true });
    try {
      const res = await api.get(`/zones/check/${encodeURIComponent(code)}`);
      setZone({ loading: false, data: res.data });
    } catch {
      setZone({
        loading: false,
        error:
          'Vérification impossible pour le moment. Vous pourrez réessayer plus tard.',
      });
    }
  };

  const handleMapConfirm = (code) => {
    setForm((current) => ({ ...current, postalCode: code }));
    setZone(null);
    checkZone(code);
  };

  const validate = () => {
    const next = {};

    if (!form.name.trim()) {
      next.name = isBaker
        ? 'Le nom de votre boulangerie est requis.'
        : 'Votre nom complet est requis.';
    }
    if (!form.email.trim()) {
      next.email = 'Votre adresse e-mail est requise.';
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Cette adresse e-mail ne semble pas valide.';
    }
    if (form.password.length < 6) {
      next.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    }
    if (form.confirm !== form.password) {
      next.confirm = 'Les deux mots de passe ne correspondent pas.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        postalCode: form.postalCode.trim(),
        password: form.password,
        role: form.role,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'L’inscription n’a pas pu aboutir. Réessayez dans un instant.'
      );
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Créez votre compte gourmand."
      subtitle={
        isBaker
          ? 'Rejoignez le réseau Bakery2Go et pilotez vos fournées, votre catalogue et vos livraisons.'
          : 'En une minute, réservez vos pains et viennoiseries préférés et faites-vous livrer avant le début de la journée.'
      }
      footer={
        <p>
          Déjà un compte ?{' '}
          <Link
            to="/login"
            className="font-semibold text-crust transition hover:text-crust-dark hover:underline"
          >
            Se connecter
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-medium text-stone-700">
            Je crée un compte en tant que
          </p>
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((option) => {
              const active = form.role === option.value;
              const Icon = option.icon;
              return (
                <motion.button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setForm((current) => ({ ...current, role: option.value }))
                  }
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  aria-pressed={active}
                  className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-crust bg-crust-soft/80'
                      : 'border-stone-200 bg-white hover:border-crust/40'
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl transition-colors ${
                      active
                        ? 'bg-crust text-white'
                        : 'bg-parchment text-crust-dark'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-espresso">
                    {option.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
                    {option.text}
                  </p>

                  <AnimatePresence>
                    {active && (
                      <motion.span
                        layoutId="role-selected"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={spring}
                        className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-crust text-white shadow-sm"
                      >
                        <CircleCheck className="h-4 w-4" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <Alert key="register-error" type="error">
              {error}
            </Alert>
          )}
        </AnimatePresence>

        <FormField
          id="name"
          label={isBaker ? 'Nom de la boulangerie' : 'Nom complet'}
          type="text"
          autoComplete={isBaker ? 'organization' : 'name'}
          required
          placeholder={isBaker ? 'Boulangerie du Port' : 'Amine Ben Salah'}
          icon={User}
          value={form.name}
          onChange={handleChange('name')}
          error={errors.name}
        />

        <FormField
          id="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          required
          placeholder="vous@exemple.tn"
          icon={Mail}
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
        />

        <div>
          <label
            htmlFor="postalCode"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Code postal{' '}
            <span className="font-normal text-stone-400">(facultatif)</span>
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="5000"
                value={form.postalCode}
                onChange={handleChange('postalCode')}
                className="w-full rounded-xl border border-stone-300/90 bg-white py-3 pl-11 pr-4 text-sm text-espresso shadow-sm transition placeholder:text-stone-400 focus:border-crust focus:outline-none focus:ring-2 focus:ring-crust/25"
              />
            </div>
            <motion.button
              type="button"
              onClick={() => checkZone()}
              disabled={zone?.loading}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-700 transition-colors hover:border-crust hover:text-crust-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {zone?.loading && (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              )}
              {zone?.loading ? '…' : 'Vérifier'}
            </motion.button>
            <motion.button
              type="button"
              onClick={() => setMapOpen(true)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Choisir le code postal sur la carte"
              title="Choisir sur la carte"
              className="grid w-[46px] shrink-0 place-items-center rounded-xl border border-stone-300 bg-white text-stone-600 transition-colors hover:border-crust hover:text-crust-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-crust/40"
            >
              <MapPin className="h-4 w-4" />
            </motion.button>
          </div>
          <p className="mt-1.5 text-xs text-stone-500">
            Vérifiez tout de suite si nous livrons votre quartier.
          </p>

          <AnimatePresence mode="wait">
            {zone?.data && (
              <motion.div
                key={zone.data.eligible ? 'zone-ok' : 'zone-no'}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: EASE }}
                className={`mt-2 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                  zone.data.eligible
                    ? 'bg-sage-soft text-sage'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                {zone.data.eligible ? (
                  <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CircleX className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {zone.data.eligible
                    ? `Livraison disponible à ${
                        zone.data.zone.city
                      } — frais ${formatPrice(zone.data.zone.deliveryFee)}.`
                    : zone.data.message}
                </span>
              </motion.div>
            )}
            {zone?.error && (
              <motion.p
                key="zone-error"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-2 text-xs text-red-600"
              >
                {zone.error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <PasswordField
          id="password"
          label="Mot de passe"
          autoComplete="new-password"
          required
          placeholder="Au moins 6 caractères"
          hint="Choisissez un mot de passe d’au moins 6 caractères."
          icon={Lock}
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
        />

        <PasswordField
          id="confirm"
          label="Confirmer le mot de passe"
          autoComplete="new-password"
          required
          placeholder="Retapez votre mot de passe"
          icon={Lock}
          value={form.confirm}
          onChange={handleChange('confirm')}
          error={errors.confirm}
        />

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {loading ? 'Création du compte…' : 'Créer mon compte'}
        </motion.button>
      </form>

      <PostalMapPicker
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        onConfirm={handleMapConfirm}
      />
    </AuthLayout>
  );
}
