import React, { useState, useEffect, useRef } from "react";
import { MapPin, Crosshair, CheckCircle2, X } from "lucide-react";
import { toastr } from "../Toastr";
import { useTranslation } from "../../utils/translations";
import { resolvePosTranslate } from "./posHelpers";

export default function DeliveryMapPicker({
  isOpen,
  onClose,
  initialLat = 11.565,
  initialLng = 104.915,
  onSelectLocation,
}) {
  const { lang, t } = useTranslation();
  const tr = (key, fb) => resolvePosTranslate(t, key, fb);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const [coords, setCoords] = useState({
    lat: Number(initialLat) || 11.565,
    lng: Number(initialLng) || 104.915,
  });
  const [addressText, setAddressText] = useState("");
  const [searchText, setSearchText] = useState("");
  const [loadingAddr, setLoadingAddr] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const ensureLeaflet = () =>
      new Promise((resolve) => {
        if (window.L) return resolve(window.L);

        if (!document.getElementById("leaflet-css")) {
          const link = document.createElement("link");
          link.id = "leaflet-css";
          link.rel = "stylesheet";
          link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
          document.head.appendChild(link);
        }

        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.onload = () => resolve(window.L);
        document.body.appendChild(script);
      });

    let isMounted = true;
    ensureLeaflet().then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const startLat = Number(initialLat) || 11.565;
      const startLng = Number(initialLng) || 104.915;

      const map = L.map(mapContainerRef.current).setView(
        [startLat, startLng],
        15,
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      const marker = L.marker([startLat, startLng], { draggable: true }).addTo(
        map,
      );

      const updatePoint = async (lat, lng) => {
        const cleanLat = Number(lat.toFixed(6));
        const cleanLng = Number(lng.toFixed(6));
        setCoords({ lat: cleanLat, lng: cleanLng });
        setLoadingAddr(true);
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${cleanLat}&lon=${cleanLng}&accept-language=${
              lang === "en" ? "en" : "km,en"
            }`,
          );
          const data = await res.json();
          if (data?.display_name) setAddressText(data.display_name);
        } catch (err) {
          console.warn("Reverse geocode error:", err);
        } finally {
          setLoadingAddr(false);
        }
      };

      marker.on("dragend", (e) => {
        const pos = e.target.getLatLng();
        updatePoint(pos.lat, pos.lng);
      });

      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        updatePoint(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;

      setTimeout(() => map.invalidateSize(), 180);
      updatePoint(startLat, startLng);
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen, initialLat, initialLng, lang]);

  const handleSearchPlace = async (e) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    try {
      setLoadingAddr(true);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          searchText,
        )}&countrycodes=kh&limit=1`,
      );
      const list = await res.json();
      if (list && list.length > 0) {
        const { lat, lon, display_name } = list[0];
        const nLat = Number(Number(lat).toFixed(6));
        const nLng = Number(Number(lon).toFixed(6));
        setCoords({ lat: nLat, lng: nLng });
        setAddressText(display_name);
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([nLat, nLng], 16);
          markerRef.current.setLatLng([nLat, nLng]);
        }
      } else {
        toastr.error(tr("pos_msg_not_found_title"), tr("pos_no_prods"));
      }
    } catch (err) {
      console.error("Map search error:", err);
    } finally {
      setLoadingAddr(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      toastr.error(tr("pos_msg_error"), "Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nLat = Number(pos.coords.latitude.toFixed(6));
        const nLng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat: nLat, lng: nLng });
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([nLat, nLng], 16);
          markerRef.current.setLatLng([nLat, nLng]);
        }
      },
      () => toastr.error(tr("pos_msg_error"), "GPS permission denied"),
    );
  };

  if (!isOpen) return null;

  return (
    <div className="pos-ovl" style={{ zIndex: 2200 }} onClick={onClose}>
      <div
        className="pos-modal"
        style={{ maxWidth: 600, width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pay-mhead">
          <h3>
            <MapPin size={17} /> {tr("pos_map_modal_title")}
          </h3>
          <button
            type="button"
            style={{ all: "unset", cursor: "pointer", color: "#fff" }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="pos-mbody" style={{ gap: 10 }}>
          <form
            onSubmit={handleSearchPlace}
            style={{ display: "flex", gap: 6 }}
          >
            <input
              type="text"
              className="pos-finput"
              placeholder={tr("pos_map_search_ph")}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <button
              type="submit"
              className="pos-act-btn pay"
              style={{
                width: 88,
                height: 39,
                gridColumn: "auto",
                fontSize: 12.5,
              }}
            >
              {tr("pos_map_search_btn")}
            </button>
            <button
              type="button"
              onClick={handleCurrentLocation}
              title={tr("pos_current_gps_title")}
              style={{
                all: "unset",
                cursor: "pointer",
                width: 39,
                height: 39,
                borderRadius: 10,
                background: "var(--mint)",
                color: "var(--teal-d)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Crosshair size={18} />
            </button>
          </form>

          <div
            ref={mapContainerRef}
            style={{
              width: "100%",
              height: 300,
              borderRadius: 12,
              border: "1.5px solid var(--line-strong)",
              overflow: "hidden",
            }}
          />

          <div
            style={{
              background: "var(--surface-2)",
              padding: "8px 12px",
              borderRadius: 10,
              border: "1px solid var(--line)",
              fontSize: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                color: "var(--teal-d)",
              }}
            >
              <span>{tr("pos_map_coords_title")}</span>
              <span>
                {coords.lat}, {coords.lng}
              </span>
            </div>
            <div style={{ marginTop: 4, color: "var(--text)" }}>
              <strong>{tr("pos_map_addr_label")}</strong>
              {loadingAddr
                ? tr("pos_map_fetching_addr")
                : addressText || tr("pos_map_click_hint")}
            </div>
          </div>
        </div>

        <div
          className="pos-mfoot"
          style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
        >
          <button
            type="button"
            className="pos-act-btn cancel"
            style={{ width: 92, height: 36 }}
            onClick={onClose}
          >
            {tr("pos_btn_cancel")}
          </button>
          <button
            type="button"
            className="pos-act-btn pay"
            style={{ width: 155, height: 36, gridColumn: "auto" }}
            onClick={() => {
              onSelectLocation({
                lat: coords.lat,
                lng: coords.lng,
                address: addressText,
              });
              onClose();
            }}
          >
            <CheckCircle2 size={15} /> {tr("pos_use_this_loc_btn")}
          </button>
        </div>
      </div>
    </div>
  );
}
