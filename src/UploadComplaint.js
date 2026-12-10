import React, { useEffect, useState } from 'react';
import './UploadComplaint.css';
import API_URL, { getAuthHeaders } from './api';
import LocationPicker from './LocationPicker';
import compressImage from './compressImage';
import { useTranslation } from 'react-i18next';

const DRAFT_STORAGE_KEY = 'ruralRoadComplaintDraft';
const EMPTY_FORM_DATA = {
  location: '',
  district: '',
  mandal: '',
  village: '',
  description: '',
  image: null,
  latitude: '',
  longitude: '',
  severity: 'Medium'
};

function hasDraftContent(draft) {
  return [
    draft.location,
    draft.district,
    draft.mandal,
    draft.village,
    draft.description,
    draft.latitude,
    draft.longitude
  ].some((value) => typeof value === 'string' && value.trim())
    || draft.severity !== 'Medium';
}

function readSavedDraft() {
  try {
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!savedDraft) {
      return null;
    }

    const parsedDraft = JSON.parse(savedDraft);
    if (!parsedDraft || typeof parsedDraft !== 'object') {
      return null;
    }

    const draft = {
      ...EMPTY_FORM_DATA,
      location: typeof parsedDraft.location === 'string' ? parsedDraft.location : '',
      district: typeof parsedDraft.district === 'string' ? parsedDraft.district : '',
      mandal: typeof parsedDraft.mandal === 'string' ? parsedDraft.mandal : '',
      village: typeof parsedDraft.village === 'string' ? parsedDraft.village : '',
      description: typeof parsedDraft.description === 'string' ? parsedDraft.description : '',
      latitude: typeof parsedDraft.latitude === 'string' ? parsedDraft.latitude : '',
      longitude: typeof parsedDraft.longitude === 'string' ? parsedDraft.longitude : '',
      severity: ['Low', 'Medium', 'High'].includes(parsedDraft.severity)
        ? parsedDraft.severity
        : 'Medium'
    };

    return hasDraftContent(draft) ? draft : null;
  } catch (error) {
    console.error('Unable to restore complaint draft:', error);
    return null;
  }
}

function removeSavedDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (error) {
    console.error('Unable to clear complaint draft:', error);
  }
}

const UploadComplaint = () => {
  const { t } = useTranslation();
  const [savedDraft] = useState(readSavedDraft);
  const [formData, setFormData] = useState(() => savedDraft || { ...EMPTY_FORM_DATA });
  const [draftRestored, setDraftRestored] = useState(Boolean(savedDraft));
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [locationError, setLocationError] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('status');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const updateNetworkState = () => setIsOffline(navigator.onLine === false);
    window.addEventListener('online', updateNetworkState);
    window.addEventListener('offline', updateNetworkState);
    updateNetworkState();

    return () => {
      window.removeEventListener('online', updateNetworkState);
      window.removeEventListener('offline', updateNetworkState);
    };
  }, []);

  useEffect(() => {
    const draft = {
      location: formData.location,
      district: formData.district,
      mandal: formData.mandal,
      village: formData.village,
      description: formData.description,
      latitude: formData.latitude,
      longitude: formData.longitude,
      severity: formData.severity
    };

    try {
      if (hasDraftContent(draft)) {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } else {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch (error) {
      console.error('Unable to save complaint draft:', error);
    }
  }, [formData]);

  const handleClearDraft = () => {
    setFormData({ ...EMPTY_FORM_DATA });
    setDraftRestored(false);
    removeSavedDraft();
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleMapPositionChange = ([latitude, longitude]) => {
    setFormData((current) => ({
      ...current,
      latitude: latitude.toFixed(7),
      longitude: longitude.toFixed(7)
    }));
  };

  const handleUseMyLocation = () => {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError(t('feedback.locationUnavailable'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => handleMapPositionChange([coords.latitude, coords.longitude]),
      () => setLocationError(t('feedback.locationPermission')),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setIsOffline(true);
      setMessage(t('network.offline'));
      setMessageType('alert');
      return;
    }

    setMessage('');
    setSubmitting(true);

    const complaintData = new FormData();
    complaintData.append('location', formData.location);
    complaintData.append('district', formData.district);
    complaintData.append('mandal', formData.mandal);
    complaintData.append('village', formData.village);
    complaintData.append('description', formData.description);
    complaintData.append('latitude', formData.latitude);
    complaintData.append('longitude', formData.longitude);
    complaintData.append('severity', formData.severity);
    try {
      if (formData.image) {
        complaintData.append('image', await compressImage(formData.image));
      }

      const res = await fetch(`${API_URL}/complaint`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: complaintData,
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(`${t('complaints.submitted')} #${data.complaintId}`);
        setMessageType('status');
        setFormData({ ...EMPTY_FORM_DATA });
        setDraftRestored(false);
        removeSavedDraft();
      } else {
        setMessage(t('complaints.submitFailed'));
        setMessageType('alert');
      }
    } catch (err) {
      console.error(err);
      setMessage(t('complaints.submitFailed'));
      setMessageType('alert');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="upload-container">
      <form className="upload-form" onSubmit={handleSubmit}>
        <h2>{t('complaints.reportTitle')}</h2>
        {draftRestored && (
          <div className="upload-draft-banner" role="status">
            <span>{t('draft.restored')}</span>
            <button type="button" className="upload-clear-draft" onClick={handleClearDraft}>
              {t('draft.clear')}
            </button>
          </div>
        )}
        {isOffline && <p className="upload-offline-banner" role="status">{t('network.offline')}</p>}
        {message && <p className="upload-message" role={messageType}>{message}</p>}

        <div className="upload-columns">
          <div className="upload-fields">
            <input
              type="text"
              name="location"
              placeholder={t('complaints.roadLocation')}
              value={formData.location}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="district"
              placeholder={t('complaints.district')}
              value={formData.district}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="mandal"
              placeholder={t('complaints.mandal')}
              value={formData.mandal}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="village"
              placeholder={t('complaints.village')}
              value={formData.village}
              onChange={handleChange}
              required
            />

            <div className="upload-field">
              <label htmlFor="complaint-severity">{t('complaints.severity')}</label>
              <select
                id="complaint-severity"
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                required
              >
                {['Low', 'Medium', 'High'].map((severity) => (
                  <option key={severity} value={severity}>{t(`severityNames.${severity}`)}</option>
                ))}
              </select>
            </div>

            <textarea
              name="description"
              placeholder={t('complaints.description')}
              rows="5"
              value={formData.description}
              onChange={handleChange}
              required
            />

            <div className="upload-field">
              <label htmlFor="complaint-image">{t('complaints.photo')}</label>
              <input
                id="complaint-image"
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="upload-location">
            <button
              className="btn btn-outline-light upload-location-button"
              type="button"
              onClick={handleUseMyLocation}
            >
              {t('complaints.useMyLocation')}
            </button>
            {locationError && <p className="upload-location-error" role="alert">{locationError}</p>}
            <p className="upload-coordinates">
              {formData.latitude && formData.longitude
                ? `${t('complaints.coordinates')}: ${formData.latitude}, ${formData.longitude}`
                : t('complaints.coordinatesOptional')}
            </p>
            <LocationPicker
              position={formData.latitude && formData.longitude
                ? [Number(formData.latitude), Number(formData.longitude)]
                : null}
              onChange={handleMapPositionChange}
            />
          </div>
        </div>

        <button className="upload-submit" type="submit" disabled={submitting || isOffline}>
          {submitting ? t('complaints.submitting') : t('complaints.submit')}
        </button>
      </form>
    </div>
  );
};

export default UploadComplaint;