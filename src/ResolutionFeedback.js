import React, { useState } from 'react';
import API_URL, { getAuthHeaders } from './api';
import { useTranslation } from 'react-i18next';
import './ResolutionFeedback.css';

function ResolutionFeedback({ complaintId, onSubmitted }) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (rating < 1 || rating > 5) {
      setError(t('resolutionFeedback.ratingRequired'));
      return;
    }
    if (!feedback.trim() || feedback.trim().length > 500) {
      setError(t('resolutionFeedback.commentRequired'));
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/complaint/${complaintId}/feedback`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rating, feedback: feedback.trim() })
      });

      if (!response.ok) {
        if (response.status === 409) {
          setError(t('resolutionFeedback.alreadySubmitted'));
        } else if (response.status === 403) {
          setError(t('resolutionFeedback.notAllowed'));
        } else {
          setError(t('resolutionFeedback.failed'));
        }
        return;
      }

      const result = await response.json();
      onSubmitted({ rating: result.rating, feedback: result.feedback });
    } catch {
      setError(t('resolutionFeedback.failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="resolution-feedback-form" onSubmit={handleSubmit}>
      <h4>{t('resolutionFeedback.title')}</h4>
      <fieldset className="resolution-feedback-rating">
        <legend>{t('resolutionFeedback.rating')}</legend>
        <div className="resolution-feedback-stars">
          {[1, 2, 3, 4, 5].map((value) => (
            <label className="resolution-feedback-star" key={value}>
              <input
                type="radio"
                name={`resolution-rating-${complaintId}`}
                value={value}
                checked={rating === value}
                aria-label={t('resolutionFeedback.ratingChoice', { rating: value })}
                onChange={() => setRating(value)}
              />
              <span className={value <= rating ? 'is-selected' : ''} aria-hidden="true">★</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="resolution-feedback-comment">
        {t('resolutionFeedback.comment')}
        <textarea
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          placeholder={t('resolutionFeedback.placeholder')}
          maxLength={500}
          required
        />
      </label>
      {error && <p className="resolution-feedback-error" role="alert">{error}</p>}
      <button className="btn btn-success" type="submit" disabled={saving}>
        {saving ? t('resolutionFeedback.submitting') : t('resolutionFeedback.submit')}
      </button>
    </form>
  );
}

export function ResolutionFeedbackSummary({ rating, feedback }) {
  const { t } = useTranslation();
  return (
    <div className="resolution-feedback-summary">
      <p>
        <strong>{t('resolutionFeedback.citizenRating')}:</strong>
        {' '}{rating}/5
      </p>
      {feedback && (
        <p>
          <strong>{t('resolutionFeedback.citizenFeedback')}:</strong>
          {' '}{feedback}
        </p>
      )}
    </div>
  );
}

export default ResolutionFeedback;
