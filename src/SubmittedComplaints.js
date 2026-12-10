import React, { useEffect, useState } from 'react';
import './SubmittedComplaints.css';
import API_URL, { getAuthHeaders } from './api';
import { Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useTranslation } from 'react-i18next';
import ResolutionFeedback, { ResolutionFeedbackSummary } from './ResolutionFeedback';

function SubmittedComplaints({ mine = false }) {
  const [complaints, setComplaints] = useState([]);
  const [votedIds, setVotedIds] = useState([]);
  const [voteMessages, setVoteMessages] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [error, setError] = useState('');
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchComplaints = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = mine ? '/my-complaints' : '/complaints';
        const res = await fetch(`${API_URL}${endpoint}`, {
          headers: mine ? getAuthHeaders() : undefined
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Unable to load complaints');
        }
        if (!Array.isArray(data)) {
          throw new Error('Invalid complaints response');
        }

        setComplaints(data);
        setVotedIds([]);
        setVoteMessages({});
        if (user) {
          const voteStatuses = await Promise.all(data.map(async (complaint) => {
            const voteResponse = await fetch(`${API_URL}/complaint/${complaint.id}/vote-status`, {
              headers: getAuthHeaders()
            });
            if (!voteResponse.ok) {
              return null;
            }
            return { id: complaint.id, ...(await voteResponse.json()) };
          }));
          setVotedIds(voteStatuses.filter((status) => status && status.hasVoted).map((status) => status.id));
        }
      } catch (fetchError) {
        setError(t('complaints.loadFailed'));
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [mine, user, t]);

  const voteForComplaint = async (complaintId) => {
    setVoteMessages((current) => ({ ...current, [complaintId]: '' }));
    try {
      const response = await fetch(`${API_URL}/complaint/${complaintId}/vote`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(response.status === 409
          ? t('complaints.alreadyVoted')
          : t('complaints.voteFailed'));
      }

      setComplaints((current) => current.map((complaint) => (
        complaint.id === complaintId
          ? { ...complaint, vote_count: data.voteCount }
          : complaint
      )));
      setVotedIds((current) => [...current, complaintId]);
      setVoteMessages((current) => ({
        ...current,
        [complaintId]: t('complaints.voteRecorded')
      }));
    } catch {
      setVoteMessages((current) => ({
        ...current,
        [complaintId]: t('complaints.voteFailed')
      }));
    }
  };

  return (
    <div className="submitted-container">
      <div className="submitted-overlay">

        <h2>{mine ? t('complaints.myTitle') : t('complaints.submittedTitle')}</h2>

        <p>
          {t('complaints.review')}
        </p>

        {error && <p role="alert">{error}</p>}
        {loading && <p role="status">{t('complaints.loading')}</p>}
        {!loading && !error && complaints.length === 0 && <p>{t('complaints.empty')}</p>}

        <div className="complaint-list">

          {complaints.map((complaint) => (

            <div
              className="complaint-card"
              key={complaint.id}
            >

              <h4>{complaint.location}</h4>
              {complaint.village && <p><strong>{t('complaints.village')}:</strong> {complaint.village}</p>}

              <p>
                <strong>{t('complaints.id')}:</strong>
                {complaint.id}
              </p>

              <p>
                <strong>{t('complaints.status')}:</strong>

                <span
                  className={`status ${(complaint.status || '').toLowerCase()}`}
                >
                  {t(`statusNames.${complaint.status}`, { defaultValue: complaint.status })}
                </span>
              </p>

              <p><strong>{t('complaints.severity')}:</strong> {t(`severityNames.${complaint.severity}`)}</p>
              <p><strong>{t('complaints.votes')}:</strong> {complaint.vote_count || 0}</p>
              {user ? (
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={votedIds.includes(complaint.id)}
                  onClick={() => voteForComplaint(complaint.id)}
                >
                  {votedIds.includes(complaint.id) ? t('complaints.voted') : t('complaints.vote')}
                </button>
              ) : (
                <Link to="/login">{t('complaints.loginToVote')}</Link>
              )}
              {voteMessages[complaint.id] && <p role="status">{voteMessages[complaint.id]}</p>}

              <p>
                <strong>{t('complaints.date')}:</strong>
                {new Date(complaint.created_at).toLocaleString(i18n.language)}
              </p>

              {mine && user && user.role === 'citizen' && complaint.status === 'Resolved'
                && (complaint.rating === null || complaint.rating === undefined ? (
                  <ResolutionFeedback
                    complaintId={complaint.id}
                    onSubmitted={(result) => setComplaints((current) => current.map((item) => (
                      item.id === complaint.id ? { ...item, ...result } : item
                    )))}
                  />
                ) : (
                  <ResolutionFeedbackSummary rating={complaint.rating} feedback={complaint.feedback} />
                ))}

            </div>

          ))}

        </div>

      </div>
    </div>
  );
}

export default SubmittedComplaints;