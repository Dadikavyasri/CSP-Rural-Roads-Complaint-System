import React, { useCallback, useEffect, useState } from 'react';
import './AdminDashboard.css';
import API_URL, { getAuthHeaders } from './api';
import { useTranslation } from 'react-i18next';

const STATUSES = [
  'Pending',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected'
];

function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [remarks, setRemarks] = useState({});
  const [statusCounts, setStatusCounts] = useState([]);
  const [villageCounts, setVillageCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ search, status: statusFilter });
      const headers = getAuthHeaders();
      const [response, statsResponse] = await Promise.all([
        fetch(`${API_URL}/admin/complaints?${params}`, { headers }),
        fetch(`${API_URL}/admin/stats`, { headers })
      ]);
      const [data, stats] = await Promise.all([response.json(), statsResponse.json()]);
      if (!response.ok || !statsResponse.ok) {
        throw new Error(t('admin.loadFailed'));
      }

      setComplaints(data);
      setStatusCounts(stats.byStatus);
      setVillageCounts(stats.byVillage);
      setSelectedStatuses(Object.fromEntries(data.map((complaint) => [
        complaint.id,
        complaint.status
      ])));
    } catch (fetchError) {
      setError(t('admin.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, t]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const updateStatus = async (complaintId) => {
    setSavingId(complaintId);
    setError('');
    setSuccess('');
    try {
      const response = await fetch(`${API_URL}/admin/complaints/${complaintId}/status`, {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: selectedStatuses[complaintId],
          remark: remarks[complaintId] || ''
        })
      });
      if (!response.ok) {
        throw new Error(t('admin.updateFailed'));
      }

      setSuccess(`${t('admin.updated')} #${complaintId}`);
      setRemarks((current) => ({ ...current, [complaintId]: '' }));
      await loadComplaints();
    } catch {
      setError(t('admin.updateFailed'));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="admin-dashboard">
      <header className="admin-heading">
        <div className="admin-heading-copy">
          <h1>{t('admin.title')}</h1>
          <p>{t('admin.intro')}</p>
        </div>
        <p className="admin-priority-formula">{t('admin.priorityFormula')}</p>
      </header>

      <div className="admin-charts">
        <BarChart title={t('admin.statusChart')} rows={statusCounts} labelKey="status" t={t} />
        <BarChart title={t('admin.villageChart')} rows={villageCounts} labelKey="village" t={t} />
      </div>

      <div className="admin-filters">
        <label>
          {t('admin.search')}
          <input
            className="admin-filter-control"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('admin.searchPlaceholder')}
          />
        </label>
        <label>
          {t('admin.statusFilter')}
          <select
            className="admin-filter-control"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">{t('admin.all')}</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{t(`statusNames.${status}`)}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="admin-message error" role="alert">{error}</p>}
      {success && <p className="admin-message success" role="status">{success}</p>}
      {loading && <p role="status">{t('admin.loading')}</p>}
      {!loading && !error && complaints.length === 0 && <p>{t('complaints.noMatches')}</p>}

      <div className="admin-complaints">
        {complaints.map((complaint) => (
          <article className="admin-complaint" key={complaint.id}>
            <div className="admin-complaint-main">
              <div className="admin-complaint-heading">
                <h2 className="admin-complaint-id">#{complaint.id}</h2>
                <span className="admin-status-badge">
                  {t(`statusNames.${complaint.status}`)}
                </span>
                <span className="admin-severity-badge">
                  {t('admin.severity')}: {t(`severityNames.${complaint.severity}`)}
                </span>
                <span className="admin-priority-badge">
                  {t('admin.priority')}: {complaint.priority_score}
                </span>
              </div>
              <div className={`admin-complaint-content${complaint.image ? ' has-photo' : ''}`}>
                <dl className="admin-complaint-meta">
                  <div className="admin-meta-row">
                    <dt>{t('admin.region')}</dt>
                    <dd>{[complaint.village, complaint.mandal, complaint.district].filter(Boolean).join(' / ') || t('admin.notProvided')}</dd>
                  </div>
                  <div className="admin-meta-row">
                    <dt>{t('admin.location')}</dt>
                    <dd>{complaint.location}</dd>
                  </div>
                  <div className="admin-meta-row admin-description-row">
                    <dt>{t('admin.details')}</dt>
                    <dd>{complaint.description}</dd>
                  </div>
                  <div className="admin-meta-row">
                    <dt>{t('admin.citizen')}</dt>
                    <dd>{complaint.citizen_name || t('admin.unavailable')}</dd>
                  </div>
                  <div className="admin-meta-row">
                    <dt>{t('auth.email')}</dt>
                    <dd>{complaint.email || t('admin.unavailable')}</dd>
                  </div>
                  {complaint.latitude != null && complaint.longitude != null && (
                    <div className="admin-meta-row">
                      <dt>{t('admin.coordinates')}</dt>
                      <dd>{complaint.latitude}, {complaint.longitude}</dd>
                    </div>
                  )}
                  <div className="admin-meta-row">
                    <dt>{t('admin.submitted')}</dt>
                    <dd>{new Date(complaint.created_at).toLocaleString(i18n.language)}</dd>
                  </div>
                  <div className="admin-meta-row">
                    <dt>{t('admin.votes')}</dt>
                    <dd>{complaint.vote_count}</dd>
                  </div>
                  {complaint.rating !== null && complaint.rating !== undefined && (
                    <>
                      <div className="admin-meta-row">
                        <dt>{t('resolutionFeedback.citizenRating')}</dt>
                        <dd>{complaint.rating}/5</dd>
                      </div>
                      {complaint.feedback && (
                        <div className="admin-meta-row admin-description-row">
                          <dt>{t('resolutionFeedback.citizenFeedback')}</dt>
                          <dd>{complaint.feedback}</dd>
                        </div>
                      )}
                    </>
                  )}
                </dl>
                {complaint.image && (
                  <a
                    className="admin-complaint-photo-link"
                    href={`${API_URL}/uploads/${encodeURIComponent(complaint.image)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      className="admin-complaint-image"
                      src={`${API_URL}/uploads/${encodeURIComponent(complaint.image)}`}
                      alt={t('admin.complaintPhotoAlt', { id: complaint.id })}
                    />
                  </a>
                )}
              </div>
            </div>

            <div className="admin-status-form">
              <label>
                {t('admin.statusFilter')}
                <select
                  value={selectedStatuses[complaint.id] || complaint.status}
                  onChange={(event) => setSelectedStatuses((current) => ({
                    ...current,
                    [complaint.id]: event.target.value
                  }))}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>{t(`statusNames.${status}`)}</option>
                  ))}
                </select>
              </label>
              <label>
                {t('admin.remark')}
                <textarea
                  rows="3"
                  value={remarks[complaint.id] || ''}
                  onChange={(event) => setRemarks((current) => ({
                    ...current,
                    [complaint.id]: event.target.value
                  }))}
                  placeholder={t('admin.remarkPlaceholder')}
                />
              </label>
              <button
                className="btn btn-success admin-update-button"
                type="button"
                disabled={savingId === complaint.id || !(remarks[complaint.id] || '').trim()}
                onClick={() => updateStatus(complaint.id)}
              >
                {savingId === complaint.id ? t('admin.saving') : t('admin.save')}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function BarChart({ title, rows, labelKey, t }) {
  const maximum = Math.max(1, ...rows.map((row) => Number(row.count)));

  return (
    <section className="admin-chart">
      <h2>{title}</h2>
      {rows.length === 0 && <p>{t('admin.noData')}</p>}
      {rows.map((row) => (
        <div className="admin-chart-row" key={row[labelKey]}>
          <span>{labelKey === 'status' ? t(`statusNames.${row[labelKey]}`) : row[labelKey]}</span>
          <div className="admin-chart-track">
            <div
              className="admin-chart-bar"
              style={{ width: `${(Number(row.count) / maximum) * 100}%` }}
            />
          </div>
          <strong>{row.count}</strong>
        </div>
      ))}
    </section>
  );
}

export default AdminDashboard;
