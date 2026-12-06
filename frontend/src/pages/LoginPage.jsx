import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LoaderCircle, Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import FormField from '../components/FormField';
import PasswordField from '../components/PasswordField';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message;
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, navigate, from]);

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Connexion impossible. Vérifiez votre adresse e-mail et votre mot de passe.'
      );
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bon retour parmi nous."
      subtitle="Connectez-vous pour retrouver votre catalogue, vos préférences et vos commandes du matin."
      footer={
        <p>
          Pas encore de compte ?{' '}
          <Link
            to="/register"
            className="font-semibold text-crust transition hover:text-crust-dark hover:underline"
          >
            Créer un compte
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence mode="wait">
          {notice && (
            <Alert key="notice" type="success">
              {notice}
            </Alert>
          )}
          {error && (
            <Alert key="error" type="error">
              {error}
            </Alert>
          )}
        </AnimatePresence>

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
        />

        <PasswordField
          id="password"
          label="Mot de passe"
          autoComplete="current-password"
          required
          placeholder="Votre mot de passe"
          icon={Lock}
          value={form.password}
          onChange={handleChange('password')}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-crust transition hover:text-crust-dark hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {loading ? 'Connexion…' : 'Se connecter'}
        </motion.button>
      </form>

      <p className="mt-6 text-center text-xs leading-relaxed text-stone-400">
        En vous connectant, vous acceptez de recevoir nos informations de livraison
        pour vos commandes en cours.
      </p>
    </AuthLayout>
  );
}
