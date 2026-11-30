import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Check, Loader2, LocateFixed, MapPin, Search, X } from 'lucide-react';

const DEFAULT_CENTER = { lat: 22.3569, lng: 91.7832 }; // Chattogram default

const RED_PIN_ICON = L.divIcon({
  className: 'foodly-map-pin',
  html: `
    <div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
      <div style="width:28px;height:28px;background:#DF1111;border:3px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(0,0,0,0.3);"></div>
      <div style="position:absolute;width:8px;height:8px;background:#ffffff;border-radius:9999px;top:11px;left:14px;"></div>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 34],
});

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const parts = [
        addr.house_number && addr.road
          ? `${addr.house_number} ${addr.road}`
          : addr.road || addr.neighbourhood || addr.suburb,
        addr.city || addr.town || addr.village,
      ].filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
      if (data.display_name) {
        return data.display_name.split(',').slice(0, 3).join(',').trim();
      }
    }
  } catch {
    // Fallback to coordinates
  }
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export default function LocationPickerModal({
  initialCoords,
  initialAddress = '',
  onConfirm,
  onClose,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const startCoords = initialCoords || DEFAULT_CENTER;
  const [coords, setCoords] = useState(startCoords);
  const [address, setAddress] = useState(initialAddress);
  const [searchText, setSearchText] = useState('');
  const [resolving, setResolving] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const updatePin = async (lat, lng, shouldPan = false) => {
    setCoords({ lat, lng });
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
    if (shouldPan && mapRef.current) {
      mapRef.current.setView([lat, lng], 17, { animate: true });
    }
    setResolving(true);
    const resolved = await reverseGeocode(lat, lng);
    setAddress(resolved);
    setResolving(false);
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [startCoords.lat, startCoords.lng],
      zoom: 16,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([startCoords.lat, startCoords.lng], {
      icon: RED_PIN_ICON,
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      updatePin(pos.lat, pos.lng, false);
    });

    map.on('click', (e) => {
      updatePin(e.latlng.lat, e.latlng.lng, false);
    });

    mapRef.current = map;
    markerRef.current = marker;

    if (!initialAddress) {
      updatePin(startCoords.lat, startCoords.lng, false);
    }

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) return;
    setResolving(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&limit=1`
      );
      if (res.ok) {
        const results = await res.json();
        if (results.length > 0) {
          const lat = parseFloat(results[0].lat);
          const lng = parseFloat(results[0].lon);
          await updatePin(lat, lng, true);
          return;
        }
      }
    } catch {
      // Ignore network error
    }
    setResolving(false);
  };

  const handleGps = () => {
    if (!navigator.geolocation) return;
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await updatePin(pos.coords.latitude, pos.coords.longitude, true);
        setLocatingGps(false);
      },
      () => setLocatingGps(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#FFFDF8] border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#111111]">
              Pin Your Exact Delivery Location
            </h3>
            <p className="text-xs text-stone-500">
              Drag the red pin or tap anywhere on the map to adjust
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & GPS Bar */}
        <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-2.5 bg-white">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search street, area, or landmark..."
                className="w-full border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-stone-400"
              />
            </div>
            <button
              type="submit"
              className="bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Search
            </button>
          </form>

          <button
            type="button"
            onClick={handleGps}
            disabled={locatingGps}
            className="inline-flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-[#DF1111] text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer shrink-0"
          >
            {locatingGps ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5" />
            )}
            <span>Use My GPS</span>
          </button>
        </div>

        {/* Interactive Leaflet Map */}
        <div
          ref={mapContainerRef}
          className="w-full h-72 sm:h-80 bg-stone-100 z-10"
        />

        {/* Selected Address & Confirm Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="min-w-0 flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#DF1111] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-stone-800 truncate">
                {resolving ? 'Detecting street name...' : address || 'Tap map to select'}
              </p>
              <p className="text-[11px] text-stone-400">
                Lat: {coords.lat.toFixed(5)}, Lng: {coords.lng.toFixed(5)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onConfirm({ address, coords })}
            disabled={!address || resolving}
            className="inline-flex items-center justify-center gap-1.5 bg-[#DF1111] hover:bg-[#C50E0E] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
          >
            <Check className="w-4 h-4" />
            <span>Confirm Location</span>
          </button>
        </div>
      </div>
    </div>
  );
}
