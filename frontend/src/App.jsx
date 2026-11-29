import { useState, useEffect } from 'react';
import api from './api/axios';
import { AuthProvider, useAuth } from './context/AuthContext';

function BakeryApp() {
  const { user, login, register, logout } = useAuth();

  // US1: Postal Zone Check
  const [postalCode, setPostalCode] = useState('');
  const [zoneResult, setZoneResult] = useState(null);

  // US2: Auth Form
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', postalCode: '' });
  const [authError, setAuthError] = useState('');

  // US3: Product Catalog
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const query = category === 'all' ? '/products' : `/products?category=${category}`;
    api.get(query).then((res) => setProducts(res.data)).catch(console.error);
  }, [category]);

  const handleZoneCheck = async (e) => {
    e.preventDefault();
    if (!postalCode.trim()) return;
    const res = await api.get(`/zones/check/${postalCode.trim()}`);
    setZoneResult(res.data);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegister) {
        await register(authForm);
      } else {
        await login(authForm.email, authForm.password);
      }
      setAuthForm({ name: '', email: '', password: '', postalCode: '' });
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Erreur de connexion');
    }
  };

  return (
    <div className="min-h-screen bg-amber-50/40 text-stone-800">
      {/* Navbar */}
      <header className="bg-white border-b border-amber-200 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-amber-800">🥐 Bakery2Go</h1>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">
              {user.name} <span className="px-2 py-0.5 text-xs rounded bg-amber-100 text-amber-800 uppercase">{user.role}</span>
            </span>
            <button onClick={logout} className="text-sm text-red-600 hover:underline">
              Déconnexion
            </button>
          </div>
        ) : (
          <span className="text-sm text-stone-500">Mode Invité</span>
        )}
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-8">
        {/* US1 + US2 Top Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* US1: Postal Zone Checker */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-amber-100">
            <h2 className="text-lg font-semibold mb-2">1. Vérifier votre zone de livraison</h2>
            <p className="text-sm text-stone-500 mb-4">Testez votre code postal (ex: 5000, 5060, 4000).</p>
            <form onSubmit={handleZoneCheck} className="flex gap-2">
              <input
                type="text"
                placeholder="Code postal..."
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 text-sm"
              />
              <button className="bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-800">
                Vérifier
              </button>
            </form>
            {zoneResult && (
              <div
                className={`mt-3 p-3 rounded-lg text-sm ${
                  zoneResult.eligible ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
                }`}
              >
                {zoneResult.message}
                {zoneResult.eligible && ` (Frais : ${zoneResult.zone.deliveryFee.toFixed(2)} DT)`}
              </div>
            )}
          </section>

          {/* US2: Quick Auth */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-amber-100">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold">{isRegister ? 'Créer un compte' : 'Connexion'}</h2>
              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-xs text-amber-700 underline"
              >
                {isRegister ? 'Déjà inscrit ? Se connecter' : 'Pas de compte ? S’inscrire'}
              </button>
            </div>
            {user ? (
              <p className="text-sm text-emerald-700 bg-emerald-50 p-3 rounded-lg">
                Connecté en tant que <strong>{user.email}</strong> (Rôle : <strong>{user.role}</strong>).
              </p>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-2">
                {isRegister && (
                  <input
                    type="text"
                    placeholder="Nom complet"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full border rounded-lg px-3 py-1.5 text-sm"
                  />
                )}
                <input
                  type="email"
                  placeholder="Email (ex: admin@bakery2go.tn)"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full border rounded-lg px-3 py-1.5 text-sm"
                />
                <input
                  type="password"
                  placeholder="Mot de passe"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full border rounded-lg px-3 py-1.5 text-sm"
                />
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button className="w-full bg-stone-800 text-white py-2 rounded-lg text-sm font-medium hover:bg-stone-900">
                  {isRegister ? 'S’inscrire' : 'Se connecter'}
                </button>
              </form>
            )}
          </section>
        </div>

        {/* US3: Product Catalog */}
        <section>
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <h2 className="text-xl font-bold">Catalogue du Jour</h2>
            <div className="flex gap-2">
              {['all', 'pain', 'viennoiserie', 'patisserie', 'surplus'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    category === cat ? 'bg-amber-700 text-white' : 'bg-white border text-stone-600'
                  }`}
                >
                  {cat === 'all' ? 'Tout' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {products.map((item) => (
              <div key={item._id} className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wide px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    {item.category}
                  </span>
                  <h3 className="font-semibold text-base mt-2">{item.name}</h3>
                  <p className="text-xs text-stone-500 mt-1">{item.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t flex justify-between items-center">
                  <span className="font-bold text-amber-800">{item.price.toFixed(2)} DT</span>
                  <span className={`text-xs ${item.isAvailable ? 'text-emerald-600' : 'text-red-500'}`}>
                    {item.isAvailable ? 'Disponible' : 'Épuisé'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BakeryApp />
    </AuthProvider>
  );
}