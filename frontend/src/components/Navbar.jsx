import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LogOut,
  Menu,
  ShoppingBag,
  Wheat,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ROLE_LABELS } from '../lib/constants';
import { EASE, spring } from '../lib/motion';

const MotionLink = motion.create(Link);

function NavItem({ to, label, active, onClick, mobile = false }) {
  if (mobile) {
    return (
      <Link
        to={to}
        onClick={onClick}
        className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
          active ? 'bg-parchment text-crust-dark' : 'text-stone-700'
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`relative py-1 text-sm font-medium transition-colors ${
        active ? 'text-espresso' : 'text-stone-600 hover:text-espresso'
      }`}
    >
      {label}
      {active && (
        <motion.span
          layoutId="nav-active-underline"
          className="absolute inset-x-0 -bottom-1.5 h-0.5 rounded-full bg-crust"
          transition={spring}
        />
      )}
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'B';
  const homeActive = pathname === '/' && hash !== '#comment-ca-marche';
  const catalogActive = pathname === '/catalog';
  const howActive = pathname === '/' && hash === '#comment-ca-marche';
  const cartActive = pathname === '/cart';
  const subscriptionsActive = pathname === '/subscriptions';
  const ordersActive = pathname === '/orders';
  const productionActive = pathname === '/production';
  const adminActive = pathname === '/admin';
  const isClient = user?.role === 'client';
  const isBaker = user?.role === 'boulanger';
  const isAdmin = user?.role === 'admin';
  const isStaff = isBaker || isAdmin;

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-crust text-cream shadow-sm shadow-amber-900/20 transition-transform duration-300 group-hover:-rotate-6">
            <Wheat className="h-5 w-5" />
          </span>
          <span className="font-display text-2xl font-semibold tracking-tight text-espresso">
            Bakery<span className="text-crust">2Go</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex lg:gap-8">
          <NavItem to="/" label="Accueil" active={homeActive} />
          <NavItem to="/catalog" label="Catalogue" active={catalogActive} />
          {isClient && (
            <NavItem
              to="/subscriptions"
              label="Abonnements"
              active={subscriptionsActive}
            />
          )}
          {isClient && (
            <NavItem
              to="/orders"
              label="Mes commandes"
              active={ordersActive}
            />
          )}
          {isBaker && (
            <NavItem
              to="/production"
              label="Production"
              active={productionActive}
            />
          )}
          {isBaker && (
            <NavItem
              to="/orders"
              label="Commandes"
              active={ordersActive}
            />
          )}
          {isAdmin && (
            <NavItem
              to="/admin"
              label="Administration"
              active={adminActive}
            />
          )}
          {isAdmin && (
            <NavItem
              to="/orders"
              label="Commandes"
              active={ordersActive}
            />
          )}
          <NavItem
            to="/#comment-ca-marche"
            label="Comment ça marche"
            active={howActive}
          />
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isStaff && (
            <Link
              to="/cart"
              aria-label={`Panier, ${totalItems} article(s)`}
              className={`relative grid h-10 w-10 place-items-center rounded-full border transition ${
                cartActive
                  ? 'border-crust bg-crust-soft text-crust-dark'
                  : 'border-stone-300 text-stone-700 hover:border-crust hover:text-crust-dark'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-crust px-1 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          )}
          {user ? (
            <>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-parchment text-sm font-bold text-crust-dark ring-1 ring-stone-200">
                  {initial}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-espresso">{user.name}</p>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-crust">
                    {ROLE_LABELS[user.role] || user.role}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                onClick={handleLogout}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-crust hover:text-crust-dark"
              >
                <LogOut className="h-3.5 w-3.5" />
                Déconnexion
              </motion.button>
            </>
          ) : (
            <>
              <MotionLink
                to="/login"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-full px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-crust-dark"
              >
                Se connecter
              </MotionLink>
              <MotionLink
                to="/register"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-full bg-crust px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-amber-900/20 transition-colors hover:bg-crust-dark"
              >
                Créer un compte
              </MotionLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 text-stone-700 transition hover:border-crust hover:text-crust-dark md:hidden"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden border-t border-stone-200/80 bg-cream md:hidden"
          >
            <div className="px-5 pb-5 pt-3">
              <nav className="flex flex-col gap-1">
                <NavItem
                  to="/"
                  label="Accueil"
                  active={homeActive}
                  onClick={closeMenu}
                  mobile
                />
                <NavItem
                  to="/catalog"
                  label="Catalogue"
                  active={catalogActive}
                  onClick={closeMenu}
                  mobile
                />
                {!isStaff && (
                  <NavItem
                    to="/cart"
                    label={`Panier${totalItems > 0 ? ` (${totalItems})` : ''}`}
                    active={cartActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                {isClient && (
                  <NavItem
                    to="/subscriptions"
                    label="Mes abonnements"
                    active={subscriptionsActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                {isClient && (
                  <NavItem
                    to="/orders"
                    label="Mes commandes"
                    active={ordersActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                {isBaker && (
                  <NavItem
                    to="/production"
                    label="Feuille de production"
                    active={productionActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                {isBaker && (
                  <NavItem
                    to="/orders"
                    label="Commandes"
                    active={ordersActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                {isAdmin && (
                  <NavItem
                    to="/admin"
                    label="Administration"
                    active={adminActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                {isAdmin && (
                  <NavItem
                    to="/orders"
                    label="Commandes"
                    active={ordersActive}
                    onClick={closeMenu}
                    mobile
                  />
                )}
                <NavItem
                  to="/#comment-ca-marche"
                  label="Comment ça marche"
                  active={howActive}
                  onClick={closeMenu}
                  mobile
                />
              </nav>

              <div className="mt-3 border-t border-stone-200/80 pt-3">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5 px-1">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-parchment text-sm font-bold text-crust-dark ring-1 ring-stone-200">
                        {initial}
                      </span>
                      <div className="leading-tight">
                        <p className="text-sm font-semibold text-espresso">
                          {user.name}
                        </p>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-crust">
                          {ROLE_LABELS[user.role] || user.role}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700"
                    >
                      <LogOut className="h-4 w-4" />
                      Déconnexion
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="rounded-full border border-stone-300 px-4 py-2.5 text-center text-sm font-medium text-stone-700"
                    >
                      Se connecter
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="rounded-full bg-crust px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Créer un compte
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
