import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LoaderCircle, Mail } from 'lucide-react';
import api from '../api/axios';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import FormField from '../components/FormField';
import { EASE } from '../lib/motion';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const resetToken = result?.resetUrl?.split('/reset-password/')[1];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', {
        email: email.trim(),
      });
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Impossible d’envoyer l’e-mail de réinitialisation pour le moment. Réessayez dans un instant.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Mot de passe oublié ?"
      subtitle="Pas d’inquiétude. Indiquez votre adresse e-mail et nous vous enverrons un lien pour choisir un nouveau mot de passe."
      footer={
        <p>
          Vous vous en souvenez finalement ?{' '}
          <Link
            to="/login"
            className="font-semibold text-crust transition hover:text-crust-dark hover:underline"
          >
            Revenir à la connexion
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence mode="wait">
          {error && (
            <Alert key="forgot-error" type="error">
              {error}
            </Alert>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key="forgot-result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="space-y-4"
            >
              <Alert type="success">{result.message}</Alert>

              {resetToken && (
                <div className="rounded-2xl border border-dashed border-crust/40 bg-crust-soft/70 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-crust-dark">
                    <Mail className="h-3.5 w-3.5" />
                    Mode développement
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    Aucun e-mail n’est réellement envoyé pour l’instant. Utilisez ce
                    lien pour tester la réinitialisation :
                  </p>
                  <Link
                    to={`/reset-password/${resetToken}`}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-crust-dark underline decoration-crust/30 underline-offset-4 transition hover:text-crust"
                  >
                    Ouvrir le lien de réinitialisation
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </motion.div>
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
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError('');
          }}
          hint="Utilisez l’adresse associée à votre compte Bakery2Go."
        />

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-crust px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {loading ? 'Envoi en cours…' : 'Envoyer le lien de réinitialisation'}
        </motion.button>

        <p className="text-center text-xs leading-relaxed text-stone-400">
          Le lien est valable pendant 15 minutes. Pensez à vérifier vos courriers
          indésirables.
        </p>
      </form>
    </AuthLayout>
  );
}
