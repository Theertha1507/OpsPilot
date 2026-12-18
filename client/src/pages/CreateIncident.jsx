import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function CreateIncident() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Low');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await api.post('/incidents', { title, description, severity });
      navigate('/incidents');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create incident.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <Link to="/incidents">Back to incidents</Link>
      <h1>Report a New Incident</h1>
      <p>Provide details about the issue you encountered.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Incident title</label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Login page not responding"
          required
        />

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the issue..."
          rows={5}
        />

        <label htmlFor="severity">Severity</label>
        <select
          id="severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create Incident'}
        </button>
      </form>
    </main>
  );
}

export default CreateIncident;
