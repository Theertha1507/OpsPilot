import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

function IncidentDetails() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchIncident = async () => {
    try {
      const response = await api.get(`/incidents/${id}`);
      setIncident(response.data.data.incident);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load incident.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncident();
  }, [id]);

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      await api.post(`/incidents/${id}/comments`, { text: comment });
      setComment('');
      fetchIncident();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add comment.');
    }
  };

  const updateStatus = async (status) => {
    try {
      await api.patch(`/incidents/${id}/status`, { status });
      fetchIncident();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status.');
    }
  };

  if (loading) return <p>Loading incident...</p>;
  if (!incident) return <p>{error || 'Incident not found.'}</p>;

  return (
    <main>
      <Link to="/incidents">Back to incidents</Link>

      <h1>{incident.title}</h1>
      <p>{incident.description}</p>
      <p>Severity: {incident.severity}</p>
      <p>Status: {incident.status}</p>
      <p>Reported by: {incident.reporter?.name || 'Unknown'}</p>
      <p>Assigned to: {incident.assignedTo?.name || 'Unassigned'}</p>

      <h2>Update status</h2>
      <div>
        {incident.status === 'Open' && (
          <>
            <button onClick={() => updateStatus('In Progress')}>Start Progress</button>
            <button onClick={() => updateStatus('Closed')}>Close</button>
          </>
        )}

        {incident.status === 'In Progress' && (
          <>
            <button onClick={() => updateStatus('Resolved')}>Resolve</button>
            <button onClick={() => updateStatus('Closed')}>Close</button>
          </>
        )}
      </div>

      <h2>Comments</h2>

      {(incident.embeddedComments || []).map((item) => (
        <article key={item._id}>
          <strong>{item.user?.name || 'User'}</strong>
          <p>{item.text}</p>
          <small>{new Date(item.createdAt).toLocaleString()}</small>
        </article>
      ))}

      <form onSubmit={addComment}>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write a comment..."
          rows={3}
          required
        />
        <button type="submit">Add Comment</button>
      </form>

      {error && <p role="alert">{error}</p>}
    </main>
  );
}

export default IncidentDetails;
