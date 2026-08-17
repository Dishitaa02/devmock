import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import EndpointForm from '../components/EndpointForm';
import EndpointList from '../components/EndpointList';

const Dashboard = () => {
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEndpoints = async () => {
      try {
        const res = await api.get('/api/endpoints');
        setEndpoints(res.data);
      } catch (err) {
        setError('Failed to load endpoints. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };
    fetchEndpoints();
  }, []);

  const handleCreated = (newEndpoint) => {
    setEndpoints((prev) => [newEndpoint, ...prev]);
  };

  const handleDeleted = (id) => {
    setEndpoints((prev) => prev.filter((e) => e._id !== id));
  };

  return (
    <div className="min-h-screen bg-console-bg">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="font-mono text-xl text-console-text mb-1">Your endpoints</h1>
          <p className="font-mono text-sm text-console-dim">
            Design a JSON response, get a live URL, fetch it from any frontend.
          </p>
        </div>

        <EndpointForm onCreated={handleCreated} />

        {loading ? (
          <p className="font-mono text-console-dim text-sm">loading…</p>
        ) : error ? (
          <p className="font-mono text-signal-red text-sm">{error}</p>
        ) : (
          <EndpointList endpoints={endpoints} onDeleted={handleDeleted} />
        )}
      </main>
    </div>
  );
};

export default Dashboard;
