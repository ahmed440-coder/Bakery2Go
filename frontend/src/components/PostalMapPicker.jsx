import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { EASE } from '../lib/motion';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Vite does not resolve Leaflet's default icon URLs at runtime; point them at
// the bundled assets instead.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [35.7643, 10.8113];
const DEFAULT_ZOOM = 13;
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';

function ClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });

  return null;
}

function MapPickerContent({ onClose, onConfirm }) {
  const mapRef = useRef(null);
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [postcode, setPostcode] = useState('');
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState('');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [zones, setZones] = useState([]);

  // Load the delivery zones once so we can resolve neighbourhoods that
  // OpenStreetMap does not tag with a postcode.
  useEffect(() => {
    let active = true;

    api
      .get('/zones')
      .then((res) => {
        if (active) setZones(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setZones([]);
      });

    return () => {
      active = false;
    };
  }, []);

  // Lock page scroll and support the Escape key while open.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Leaflet needs a nudge once the modal has finished appearing.
  useEffect(() => {
    const timer = window.setTimeout(() => mapRef.current?.invalidateSize(), 280);
    return () => window.clearTimeout(timer);
  }, []);

  // Debounced Nominatim reverse geocoding whenever the pin moves.
  useEffect(() => {
    if (!position) return undefined;

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          format: 'json',
          lat: String(position.lat),
          lon: String(position.lng),
          addressdetails: '1',
          'accept-language': 'fr',
        });

        const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) throw new Error('Nominatim error');
        const data = await response.json();
        if (controller.signal.aborted) return;

        setAddress(data.address || null);
        setDisplayName(data.display_name || '');
        setPostcode(data.address?.postcode || '');
      } catch (error) {
        if (error.name === 'AbortError') return;
        setGeocodeError(
          'Impossible de lire cette adresse pour le moment. Vous pouvez saisir votre code postal directement.'
        );
        setAddress(null);
        setDisplayName('');
        setPostcode('');
      } finally {
        if (!controller.signal.aborted) setGeocoding(false);
      }
    }, 650);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [position]);

  const addressParts = useMemo(() => {
    if (!address) return [];
    return [
      address.city,
      address.town,
      address.village,
      address.suburb,
      address.neighbourhood,
      address.municipality,
      address.county,
      address.state_district,
    ]
      .filter((part) => typeof part === 'string' && part.trim())
      .map((part) => part.trim());
  }, [address]);

  const zoneMatch = useMemo(() => {
    if (!zones.length) return null;

    const activeZones = zones.filter((zone) => zone.isActive !== false);
    const pool = activeZones.length ? activeZones : zones;

    const code = postcode?.trim();
    if (code) {
      const exact = pool.find((zone) => String(zone.code).trim() === code);
      if (exact) return { ...exact, reason: 'postcode' };
    }

    const found = pool.find((zone) => {
      const zoneCity = String(zone.city || '').toLowerCase().trim();
      if (!zoneCity) return false;

      return addressParts.some((part) => {
        const value = part.toLowerCase();
        return value.includes(zoneCity) || zoneCity.includes(value);
      });
    });

    return found ? { ...found, reason: 'city' } : null;
  }, [zones, postcode, addressParts]);

  const resolvedCode = zoneMatch?.code || postcode?.trim() || '';
  const cityLabel =
    address?.city ||
    address?.town ||
    address?.village ||
    address?.suburb ||
    address?.municipality ||
    '';
  const streetLine =
    [address?.house_number, address?.road].filter(Boolean).join(' ') ||
    displayName ||
    '';
  const localityLine = [postcode, cityLabel].filter(Boolean).join(' · ');

  const handlePick = ({ lat, lng }) => {
    setPosition({ lat, lng });
    setGeocoding(true);
    setGeocodeError('');
    setGeoError('');
  };

  const handleLocate = () => {
    if (!('geolocation' in navigator)) {
      setGeoError(
        'La géolocalisation n’est pas disponible sur cet appareil. Cliquez directement sur la carte.'
      );
      return;
    }

    setLocating(true);
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const next = {
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        };
        setPosition(next);
        setGeocoding(true);
        setGeocodeError('');
        setLocating(false);
        mapRef.current?.flyTo([next.lat, next.lng], 16, { duration: 1.2 });
      },
      (error) => {
        setLocating(false);
        setGeoError(
          error.code === error.PERMISSION_DENIED
            ? 'Vous avez refusé l’accès à votre position. Autorisez la géolocalisation puis réessayez.'
            : 'Impossible de récupérer votre position. Réessayez ou cliquez directement sur la carte.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleConfirm = () => {
    if (!resolvedCode) return;
    onConfirm(resolvedCode);
    onClose();
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="postal-map-title"
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 30, scale: 0.98 }}
      transition={{ duration: 0.35, ease: EASE }}
      onClick={(event) => event.stopPropagation()}
      className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.75rem] border border-white/60 bg-cream shadow-[0_40px_100px_-40px_rgba(28,25,23,0.65)] sm:rounded-[1.75rem]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-stone-200/80 px-5 py-4 sm:px-6">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-crust">
            <MapPin className="h-3.5 w-3.5" />
            Zone de livraison
          </p>
          <h2
            id="postal-map-title"
            className="mt-1.5 font-display text-2xl font-semibold text-espresso"
          >
            Choisir sur la carte
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-stone-500">
            Cliquez sur la carte ou utilisez votre position pour trouver votre code
            postal.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la carte"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-300/80 bg-white/70 text-stone-500 transition hover:border-crust hover:text-crust-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-crust/40"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
        <div className="relative z-0 overflow-hidden rounded-2xl border border-stone-200/90 shadow-inner">
          <MapContainer
            ref={mapRef}
            center={DEFAULT_CENTER}
            zoom={DEFAULT_ZOOM}
            scrollWheelZoom={false}
            className="h-[300px] w-full sm:h-[360px]"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributeurs'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ClickHandler onPick={handlePick} />
            {position && (
              <Marker
                position={[position.lat, position.lng]}
                draggable
                eventHandlers={{
                  dragend: (event) => {
                    const { lat, lng } = event.target.getLatLng();
                    handlePick({ lat, lng });
                  },
                }}
              />
            )}
          </MapContainer>

          {!position && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[500] flex items-center gap-2 rounded-xl bg-espresso/90 px-3 py-2 text-xs font-medium text-cream shadow-lg backdrop-blur">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              Cliquez sur la carte pour placer votre repère.
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <motion.button
            type="button"
            onClick={handleLocate}
            disabled={locating}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:border-crust hover:text-crust-dark disabled:cursor-not-allowed disabled:opacity-70"
          >
            {locating ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            {locating ? 'Localisation…' : 'Ma position actuelle'}
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          {geoError && (
            <motion.div
              key="map-geo-error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{geoError}</span>
            </motion.div>
          )}

          {geocodeError && (
            <motion.div
              key="map-geocode-error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-crust-soft px-4 py-3 text-sm text-crust-dark"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{geocodeError}</span>
            </motion.div>
          )}

          {position && (
            <motion.div
              key="map-address"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="mt-3 rounded-2xl border border-stone-200/80 bg-white/80 px-4 py-3.5"
            >
              {geocoding ? (
                <p className="flex items-center gap-2 text-sm text-stone-500">
                  <LoaderCircle className="h-4 w-4 animate-spin text-crust" />
                  Recherche de l’adresse…
                </p>
              ) : (
                <>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                    Adresse détectée
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-espresso">
                    {streetLine || 'Position sélectionnée'}
                  </p>
                  {localityLine && (
                    <p className="mt-0.5 text-xs text-stone-500">{localityLine}</p>
                  )}

                  {zoneMatch ? (
                    <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-sage-soft/80 px-3.5 py-2.5 text-sm text-sage">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="font-semibold">
                          Zone {zoneMatch.code} — {zoneMatch.city}
                        </p>
                        <p className="mt-0.5 text-xs text-sage/80">
                          {zoneMatch.reason === 'postcode'
                            ? 'Code postal détecté par OpenStreetMap.'
                            : 'Code postal déduit du nom de la ville.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-stone-100 px-3.5 py-2.5 text-sm text-stone-600">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p className="font-semibold">
                          Aucune zone Bakery2Go détectée ici.
                        </p>
                        <p className="mt-0.5 text-xs text-stone-500">
                          Déplacez le repère ou vérifiez votre code postal.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="border-t border-stone-200/80 bg-white/50 px-5 py-4 sm:px-6">
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-stone-500">
            {resolvedCode ? (
              <>
                Code postal retenu :{' '}
                <strong className="font-semibold text-espresso">
                  {resolvedCode}
                </strong>
              </>
            ) : (
              'Sélectionnez un point sur la carte pour continuer.'
            )}
          </p>

          <motion.button
            type="button"
            onClick={handleConfirm}
            disabled={!resolvedCode || geocoding}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-crust px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-900/20 transition-colors hover:bg-crust-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirmer cette zone
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function PostalMapPicker({ open, onClose, onConfirm }) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="postal-map-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-espresso/50 px-0 pb-0 backdrop-blur-sm sm:items-center sm:px-6 sm:py-8"
          onClick={onClose}
        >
          <MapPickerContent onClose={onClose} onConfirm={onConfirm} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
