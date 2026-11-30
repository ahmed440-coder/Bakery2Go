import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LoaderCircle, Lock } from 'lucide-react';
import api from '../api/axios';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import PasswordField from '../components/PasswordField';
import { EASE } from '../lib/motion';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      setError('Ce lien de réinitialisation est incomplet. Demandez-en un nouveau.');
      return;
    }
    if (form.password.length < 6) {
      setError('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, {
        newPassword: form.password,
      });
      navigate('/login', {
        replace: true,
        state: {
          message:
            'Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter.',
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Ce lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.'
      );
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Choisissez un nouveau mot de passe."
      subtitle="Votre nouveau mot de passe vous permettra de retrouver votre compte et vos prochaines commandes."
      footer={
        <p>
          <Link
            to="/login"
            className="font-semibold text-crust transition hover:text-crust-dark hover:underline"
          >
            Revenir à la connexion
          </Link>
        </p>
      }
    >
      {!token ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="space-y-4"
        >
          <Alert type="error">
            Ce lien de réinitialisation est incomplet ou invalide. Demandez un nouveau
            lien pour continuer.
          </Alert>
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/forgot-password"
              className="inline-flex w-full items-center justify-center rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark"
            >
              Demander un nouveau lien
            </Link>
          </motion.div>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {error && (
              <Alert key="reset-error" type="error">
                {error}
              </Alert>
            )}
          </AnimatePresence>

          <PasswordField
            id="newPassword"
            label="Nouveau mot de passe"
            autoComplete="new-password"
            required
            placeholder="Au moins 6 caractères"
            hint="Choisissez un mot de passe d’au moins 6 caractères."
            icon={Lock}
            value={form.password}
            onChange={handleChange('password')}
          />

          <PasswordField
            id="confirmPassword"
            label="Confirmer le nouveau mot de passe"
            autoComplete="new-password"
            required
            placeholder="Retapez votre nouveau mot de passe"
            icon={Lock}
            value={form.confirm}
            onChange={handleChange('confirm')}
          />

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {loading ? 'Réinitialisation…' : 'Réinitialiser mon mot de passe'}
          </motion.button>

          <p className="text-center text-xs leading-relaxed text-stone-400">
            Pour votre sécurité, ce lien ne peut être utilisé qu’une seule fois.
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
