import React, { useEffect, useState } from 'react';
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './MapPage.css';
import API_URL from './api';
import { useTranslation } from 'react-i18next';

const STATUS_COLORS = {
  Pending: '#f0ad4e',
  Verified: '#0d6efd',
  Assigned: '#6f42c1',
  'In Progress': '#0dcaf0',
  Resolved: '#198754',
  Rejected: '#dc3545'
};

function MapPage() {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMapComplaints = async () => {
      try {
        const response = await fetch(`${API_URL}/map/complaints`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Unable to load the complaint map');
        }
        setComplaints(data.filter((complaint) => (
          complaint.latitude != null
          && complaint.longitude != null
          && Number.isFinite(Number(complaint.latitude))
          && Number.isFinite(Number(complaint.longitude))
        )));
      } catch (fetchError) {
        setError(t('map.failed'));
      } finally {
        setLoading(false);
      }
    };

    loadMapComplaints();
  }, [t]);

  return (
    <section className="map-page">
      <header>
        <h1>{t('map.title')}</h1>
        <p>{t('map.intro')}</p>
      </header>
      {loading && <p role="status">{t('map.loading')}</p>}
      {error && <p role="alert">{t('map.failed')}</p>}
      {!loading && !error && complaints.length === 0 && (
        <p>{t('map.empty')}</p>
      )}
      <div className="complaint-map">
        <MapContainer center={[16.5, 80.6]} zoom={6} scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {complaints.map((complaint) => (
            <CircleMarker
              key={complaint.id}
              center={[Number(complaint.latitude), Number(complaint.longitude)]}
              radius={9}
              pathOptions={{
                color: STATUS_COLORS[complaint.status] || '#6c757d',
                fillColor: STATUS_COLORS[complaint.status] || '#6c757d',
                fillOpacity: 0.85
              }}
            >
              <Popup>
                <strong>#{complaint.id} · {t(`statusNames.${complaint.status}`, { defaultValue: complaint.status })}</strong>
                <br />
                {complaint.village || complaint.location}
                {complaint.mandal ? `, ${complaint.mandal}` : ''}
                {complaint.district ? `, ${complaint.district}` : ''}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <div className="map-legend" aria-label={t('map.legend')}>
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <span key={status}>
            <i style={{ backgroundColor: color }} />
            {t(`statusNames.${status}`)}
          </span>
        ))}
      </div>
    </section>
  );
}

export default MapPage;
