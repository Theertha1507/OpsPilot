import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsResponse, incidentsResponse] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/incidents?limit=5')
        ]);

        setStats(statsResponse.data.data);
        setRecentIncidents(incidentsResponse.data.data.incidents || []);
      } catch (err) {
        setError('Unable to load dashboard information.');
      }
    };

    fetchDashboard();
  }, []);

  if (!stats && !error) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  const statusCards = [
    { label: 'Open', value: stats.status.Open },
    { label: 'In Progress', value: stats.status['In Progress'] },
    { label: 'Resolved', value: stats.status.Resolved },
    { label: 'Closed', value: stats.status.Closed }
  ];

  const severityLevels = ['Low', 'Medium', 'High', 'Critical'];

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's an overview of your incident management workspace.</p>
        </div>
        <Link className="primary-link" to="/incidents/new">
          + Report Incident
        </Link>
      </div>

      <section className="stats-grid">
        <article className="stat-card total-card">
          <span>Total Incidents</span>
          <h2>{stats.totalIncidents}</h2>
          <small>All reported incidents</small>
        </article>

        {statusCards.map((item) => (
          <article className="stat-card" key={item.label}>
            <span>{item.label}</span>
            <h2>{item.value}</h2>
            <small>Incidents</small>
          </article>
        ))}
      </section>

      <section className="dashboard-bottom">
        <article className="dashboard-panel">
          <h2>Incidents by Severity</h2>
          <p className="panel-subtitle">Breakdown of reported issues</p>

          {severityLevels.map((level) => {
            const count = stats.severity[level];
            const percentage = stats.totalIncidents
              ? (count / stats.totalIncidents) * 100
              : 0;

            return (
              <div className="severity-row" key={level}>
                <div className="severity-info">
                  <span>{level}</span>
                  <strong>{count}</strong>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${level.toLowerCase()}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </article>

        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Incidents</h2>
              <p className="panel-subtitle">Latest reported issues</p>
            </div>
            <Link to="/incidents">View all</Link>
          </div>

          {recentIncidents.length === 0 ? (
            <p className="empty-state">No incidents reported yet.</p>
          ) : (
            <div className="recent-list">
              {recentIncidents.map((incident) => (
                <Link
                  to={`/incidents/${incident._id}`}
                  className="recent-item"
                  key={incident._id}
                >
                  <div>
                    <strong>{incident.title}</strong>
                    <span>{incident.severity} priority</span>
                  </div>
                  <span className="recent-status">{incident.status}</span>
                </Link>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
