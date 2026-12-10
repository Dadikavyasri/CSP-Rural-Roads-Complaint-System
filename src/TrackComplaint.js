import React, { useState } from 'react';
import './TrackComplaint.css';
import API_URL, { getAuthHeaders } from './api';
import { Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useTranslation } from 'react-i18next';
import ResolutionFeedback, { ResolutionFeedbackSummary } from './ResolutionFeedback';

function TrackComplaint() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [canRate, setCanRate] = useState(false);
  const [voteMessage, setVoteMessage] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [feedbackEligibilityError, setFeedbackEligibilityError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
    if (!complaintId) {
      setError(t('feedback.enterComplaintId'));
      return;
    }
    setLoading(true);
    setError('');
    setCanRate(false);
    setFeedbackEligibilityError('');
    try {
      const res = await fetch(`${API_URL}/complaint/${complaintId}`);
      const data = await res.json();

      if (res.ok) {
        setComplaint(data);
        setHasVoted(false);
        setVoteMessage('');
        setError('');
        setHistory([]);
        setHistoryError('');
        try {
          const historyResponse = await fetch(`${API_URL}/complaint/${complaintId}/history`);
          const historyData = await historyResponse.json();
          if (!historyResponse.ok) {
            throw new Error(t('tracking.historyFailed'));
          }
          setHistory(historyData);
        } catch {
          setHistoryError(t('tracking.historyFailed'));
        }
        if (user) {
          if (data.status === 'Resolved' && (data.rating === null || data.rating === undefined)) {
            try {
              const feedbackResponse = await fetch(
                `${API_URL}/complaint/${complaintId}/feedback-status`,
                { headers: getAuthHeaders() }
              );
              const feedbackStatus = await feedbackResponse.json();
              if (!feedbackResponse.ok) {
                throw new Error(t('resolutionFeedback.eligibilityFailed'));
              }
              setCanRate(Boolean(feedbackStatus.canSubmit));
            } catch {
              setFeedbackEligibilityError(t('resolutionFeedback.eligibilityFailed'));
            }
          }

          try {
            const voteResponse = await fetch(`${API_URL}/complaint/${complaintId}/vote-status`, {
              headers: getAuthHeaders()
            });
            const voteData = await voteResponse.json();
            if (voteResponse.ok) {
              setHasVoted(voteData.hasVoted);
            }
          } catch {
            setVoteMessage(t('complaints.voteFailed'));
          }
        }
      } else {
        setComplaint(null);
        setError(t('tracking.loadFailed'));
      }
    } catch (err) {
      setError(t('tracking.loadFailed'));
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  const voteForComplaint = async () => {
    setVoteMessage('');
    try {
      const response = await fetch(`${API_URL}/complaint/${complaint.id}/vote`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(response.status === 409
          ? t('complaints.alreadyVoted')
          : t('complaints.voteFailed'));
      }

      setComplaint((current) => ({ ...current, vote_count: data.voteCount }));
      setHasVoted(true);
      setVoteMessage(t('complaints.voteRecorded'));
    } catch {
      setVoteMessage(t('complaints.voteFailed'));
    }
  };

  return (
    <div className="track-container">
      <div className="track-overlay">
        <div className="track-card">
          <h2>{t('tracking.title')}</h2>
          <p>{t('tracking.instructions')}</p>

          <div className="track-search">
            <input
              type="text"
              placeholder={t('tracking.enterId')}
              className="track-input"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
            />
            <button className="track-btn" onClick={handleTrack} disabled={loading}>
              {loading ? t('complaints.loading') : t('tracking.check')}
            </button>
          </div>

          {error && <p className="track-error" role="alert">{error}</p>}

          {complaint && (
            <div className="track-result">
              <section className="complaint-details">
                <h3>{t('tracking.details')}</h3>
                <dl className="track-detail-list">
                  <div className="track-detail-row">
                    <dt>{t('complaints.id')}</dt>
                    <dd>{complaint.id}</dd>
                  </div>
                  <div className="track-detail-row">
                    <dt>{t('admin.location')}</dt>
                    <dd>{complaint.location}</dd>
                  </div>
                  {complaint.district && (
                    <div className="track-detail-row">
                      <dt>{t('tracking.district')}</dt>
                      <dd>{complaint.district}</dd>
                    </div>
                  )}
                  {complaint.mandal && (
                    <div className="track-detail-row">
                      <dt>{t('tracking.mandal')}</dt>
                      <dd>{complaint.mandal}</dd>
                    </div>
                  )}
                  {complaint.village && (
                    <div className="track-detail-row">
                      <dt>{t('tracking.village')}</dt>
                      <dd>{complaint.village}</dd>
                    </div>
                  )}
                  <div className="track-detail-row">
                    <dt>{t('admin.details')}</dt>
                    <dd>{complaint.description}</dd>
                  </div>
                  <div className="track-detail-row">
                    <dt>{t('complaints.date')}</dt>
                    <dd>{new Date(complaint.created_at).toLocaleString(i18n.language)}</dd>
                  </div>
                  <div className="track-detail-row">
                    <dt>{t('complaints.status')}</dt>
                    <dd>
                      <span className="track-status-badge">
                        {t(`statusNames.${complaint.status}`, { defaultValue: complaint.status })}
                      </span>
                    </dd>
                  </div>
                  <div className="track-detail-row">
                    <dt>{t('complaints.severity')}</dt>
                    <dd>{t(`severityNames.${complaint.severity}`)}</dd>
                  </div>
                  <div className="track-detail-row">
                    <dt>{t('complaints.votes')}</dt>
                    <dd>{complaint.vote_count || 0}</dd>
                  </div>
                </dl>
                {complaint.rating !== null && complaint.rating !== undefined && (
                  <ResolutionFeedbackSummary rating={complaint.rating} feedback={complaint.feedback} />
                )}
                {feedbackEligibilityError && (
                  <p className="track-feedback-error" role="alert">{feedbackEligibilityError}</p>
                )}
                {canRate && complaint.status === 'Resolved' && (
                  <ResolutionFeedback
                    complaintId={complaint.id}
                    onSubmitted={(result) => {
                      setComplaint((current) => ({ ...current, ...result }));
                      setCanRate(false);
                    }}
                  />
                )}
                <div className="track-vote">
                  {user ? (
                    <button
                      className="btn btn-success"
                      type="button"
                      disabled={hasVoted}
                      onClick={voteForComplaint}
                    >
                      {hasVoted ? t('complaints.voted') : t('complaints.vote')}
                    </button>
                  ) : (
                    <Link to="/login">{t('complaints.loginToVote')}</Link>
                  )}
                  {voteMessage && <p role="status">{voteMessage}</p>}
                </div>
              </section>

              <div className="track-result-side">
                {complaint.image && (
                  <img
                    className="track-photo"
                    src={`${API_URL}/uploads/${complaint.image}`}
                    alt={t('admin.complaintPhotoAlt', { id: complaint.id })}
                  />
                )}
                <section className="status-timeline" aria-label={t('tracking.timeline')}>
                  <h4>{t('tracking.timeline')}</h4>
                  {historyError && <p role="alert">{historyError}</p>}
                  {history.length === 0 && !historyError && <p>{t('tracking.noHistory')}</p>}
                  <ol>
                    {history.map((entry) => (
                      <li key={entry.id}>
                        <strong>{t(`statusNames.${entry.status}`, { defaultValue: entry.status })}</strong>
                        <time>{new Date(entry.created_at).toLocaleString(i18n.language)}</time>
                        <p>{entry.remark}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrackComplaint;
