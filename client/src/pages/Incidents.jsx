import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await api.get('/incidents');
        setIncidents(response.data.data.incidents || []);
      } catch (err) {
        setError('Unable to load incidents.');
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  if (loading) return <p>Loading incidents...</p>;

  return (
    <main>
      <header>
        <h1>Incidents</h1>
        <Link to="/incidents/new">Create Incident</Link>
      </header>

      {error && <p role="alert">{error}</p>}

      {incidents.length === 0 ? (
        <p>No incidents found. Create your first incident.</p>
      ) : (
        <section>
          {incidents.map((incident) => (
            <article key={incident._id}>
              <h2>{incident.title}</h2>
              <p>{incident.description}</p>
              <p>Severity: {incident.severity}</p>
              <p>Status: {incident.status}</p>
              <p>
                Assigned to: {incident.assignedTo?.name || 'Unassigned'}
              </p>
              <Link to={`/incidents/${incident._id}`}>View details</Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Incidents;
