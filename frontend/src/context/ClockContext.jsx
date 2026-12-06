/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import api from '../api/axios';
import { toLocalDateKey } from '../lib/constants';

const ClockContext = createContext(null);

const fallbackClock = () => {
  const now = new Date();
  return {
    enabled: false,
    override: null,
    now: now.toISOString(),
    todayKey: toLocalDateKey(now),
  };
};

// Source unique de temps côté front : l'API /clock renvoie l'horloge active
// (réelle ou simulée) utilisée par la coupure, les abonnements et la feuille
// de production. Les pages ne calculent donc jamais une date "à part".
export const ClockProvider = ({ children }) => {
  const [clock, setClock] = useState(fallbackClock);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await api.get('/clock');
      setClock({
        enabled: Boolean(res.data.enabled),
        override: res.data.override || null,
        now: res.data.now,
        todayKey: res.data.todayKey,
      });
    } catch {
      // L'API peut être momentanément indisponible : on conserve la dernière
      // valeur connue plutôt que de faire diverger les pages.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(refresh, 0);
    const interval = window.setInterval(refresh, 30000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [refresh]);

  const value = useMemo(
    () => ({
      ...clock,
      ready,
      nowDate: new Date(clock.now),
      refresh,
    }),
    [clock, ready, refresh]
  );

  return (
    <ClockContext.Provider value={value}>{children}</ClockContext.Provider>
  );
};

export const useClock = () => useContext(ClockContext);
