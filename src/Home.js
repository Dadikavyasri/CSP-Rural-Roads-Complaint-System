import React, { useEffect, useState } from 'react';
import './Home.css'; 
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import API_URL from './api';

function Home() {
  const { t, i18n } = useTranslation();
  const [villageScorecard, setVillageScorecard] = useState([]);
  const [scorecardLoading, setScorecardLoading] = useState(true);
  const [scorecardError, setScorecardError] = useState(false);

  useEffect(() => {
    const loadVillageScorecard = async () => {
      try {
        const response = await fetch(`${API_URL}/village-scorecard`);
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
          throw new Error('Unable to load village scorecard');
        }
        setVillageScorecard(data);
      } catch {
        setScorecardError(true);
      } finally {
        setScorecardLoading(false);
      }
    };

    loadVillageScorecard();
  }, []);

  return (
    <main className="home-page">
      <div className="home-banner">
        <h1 className="h1">{t('home.title')}</h1>
        <p className="p">
          {t('home.intro')}
        </p>
        <div>
          <button className="btn btn-success "><Link to="/UploadComplaint" className="btn btn-success">{t('home.report')}</Link></button>
          <button className="btn btn-success"><Link to="/TrackComplaint" className="btn btn-success">{t('home.track')}</Link></button>
        </div>
      </div>

      <section className="home-scorecard" aria-labelledby="village-scorecard-heading">
        <header className="home-scorecard-heading">
          <h2 id="village-scorecard-heading">{t('scorecard.title')}</h2>
          <p>{t('scorecard.intro')}</p>
        </header>

        {scorecardLoading && <p role="status">{t('scorecard.loading')}</p>}
        {scorecardError && <p role="alert">{t('scorecard.loadFailed')}</p>}
        {!scorecardLoading && !scorecardError && villageScorecard.length === 0 && (
          <p>{t('scorecard.empty')}</p>
        )}

        {!scorecardLoading && !scorecardError && villageScorecard.length > 0 && (
          <div className="home-scorecard-table-wrap">
            <table className="home-scorecard-table">
              <thead>
                <tr>
                  <th scope="col">{t('scorecard.village')}</th>
                  <th scope="col">{t('scorecard.totalIssues')}</th>
                  <th scope="col">{t('scorecard.resolvedCount')}</th>
                  <th scope="col">{t('scorecard.resolutionRate')}</th>
                  <th scope="col">{t('scorecard.averageDays')}</th>
                </tr>
              </thead>
              <tbody>
                {villageScorecard.map((row) => {
                  const totalIssues = Number(row.total_issues) || 0;
                  const resolvedCount = Number(row.resolved_count) || 0;
                  const rateValue = Number(row.resolution_rate);
                  const resolutionRate = Number.isFinite(rateValue) ? rateValue : 0;
                  const averageValue = row.average_days_to_resolve === null
                    || row.average_days_to_resolve === undefined
                    ? null
                    : Number(row.average_days_to_resolve);
                  const averageDays = averageValue === null || !Number.isFinite(averageValue)
                    ? t('scorecard.notAvailable')
                    : `${averageValue.toLocaleString(i18n.language, { maximumFractionDigits: 1 })} ${t('scorecard.days')}`;

                  return (
                    <tr key={row.village}>
                      <th scope="row">
                        {row.village === 'Unspecified' ? t('scorecard.unspecified') : row.village}
                      </th>
                      <td>{totalIssues}</td>
                      <td>{resolvedCount}</td>
                      <td>{resolutionRate.toLocaleString(i18n.language, { maximumFractionDigits: 1 })}%</td>
                      <td>{averageDays}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Home;
