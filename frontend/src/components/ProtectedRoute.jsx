import { Navigate, useLocation } from 'react-router-dom';
import { LoaderCircle, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../lib/constants';

export default function ProtectedRoute({ roles, allowGuest = false, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="flex items-center gap-2 text-sm font-medium text-stone-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
          Vérification de votre session…
        </div>
      </div>
    );
  }

  if (!user) {
    if (allowGuest) {
      return children;
    }
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-parchment text-crust-dark">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold text-espresso">
          Accès réservé
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Cet espace est réservé aux rôles :{' '}
          <strong className="font-semibold text-espresso">
            {roles.map((role) => ROLE_LABELS[role] || role).join(', ')}
          </strong>
          . Votre compte ne dispose pas des autorisations nécessaires.
        </p>
      </main>
    );
  }

  return children;
}
