import React, { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import './LocationPicker.css';
import { useTranslation } from 'react-i18next';

const DEFAULT_CENTER = [16.5062, 80.6480];
const selectionIcon = L.divIcon({
  className: 'location-picker-marker',
  html: '<span></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 13]
});

function MapInteraction({ position, onChange, popupText }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, Math.max(map.getZoom(), 13));
    }
  }, [map, position]);

  useMapEvents({
    click(event) {
      onChange([event.latlng.lat, event.latlng.lng]);
    }
  });

  if (!position) {
    return null;
  }

  return (
    <Marker
      position={position}
      icon={selectionIcon}
      draggable
      eventHandlers={{
        dragend(event) {
          const point = event.target.getLatLng();
          onChange([point.lat, point.lng]);
        }
      }}
    >
      <Popup>{popupText}</Popup>
    </Marker>
  );
}

function LocationPicker({ position, onChange }) {
  const center = position || DEFAULT_CENTER;
  const { t } = useTranslation();

  return (
    <div className="location-picker">
      <p>{t('complaints.chooseOnMap')}</p>
      <MapContainer center={center} zoom={position ? 13 : 6} scrollWheelZoom className="location-picker-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapInteraction
          position={position}
          onChange={onChange}
          popupText={t('complaints.chooseOnMap')}
        />
      </MapContainer>
    </div>
  );
}

export default LocationPicker;
