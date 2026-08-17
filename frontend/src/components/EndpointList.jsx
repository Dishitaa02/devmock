import { useState } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const METHOD_COLORS = {
  GET: 'text-signal-blue border-signal-blue',
  POST: 'text-signal-green border-signal-green',
  PUT: 'text-signal-amber border-signal-amber',
  PATCH: 'text-signal-amber border-signal-amber',
  DELETE: 'text-signal-red border-signal-red',
};

const EndpointList = ({ endpoints, onDeleted }) => {
  const { currentUser } = useAuth();
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const buildLiveUrl = (endpoint) =>
    `${API_BASE_URL}/mock/${currentUser.uid}${endpoint.endpointPath}`;

  const handleCopy = (endpoint) => {
    navigator.clipboard.writeText(buildLiveUrl(endpoint));
    setCopiedId(endpoint._id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/api/endpoints/${id}`);
      onDeleted(id);
    } catch (err) {
      console.error('Failed to delete endpoint', err);
    } finally {
      setDeletingId(null);
    }
  };

  if (endpoints.length === 0) {
    return (
      <div className="border border-dashed border-console-border rounded-lg p-8 text-center">
        <p className="font-mono text-console-dim text-sm">
          No endpoints yet. Create one above to get a live mock URL.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {endpoints.map((endpoint) => (
        <div
          key={endpoint._id}
          className="bg-console-panel border border-console-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`font-mono text-xs border rounded px-1.5 py-0.5 ${
                  METHOD_COLORS[endpoint.method] || 'text-console-dim border-console-border'
                }`}
              >
                {endpoint.method}
              </span>
              <span className="font-mono text-sm text-console-text">{endpoint.endpointPath}</span>
              <span className="font-mono text-xs text-console-dim">→ {endpoint.statusCode}</span>
            </div>
            <p className="font-mono text-xs text-console-dim truncate">{buildLiveUrl(endpoint)}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleCopy(endpoint)}
              className="px-3 py-1.5 rounded border border-console-border text-xs font-mono text-console-text hover:border-signal-blue hover:text-signal-blue transition-colors"
            >
              {copiedId === endpoint._id ? 'copied!' : 'copy url'}
            </button>
            <button
              onClick={() => handleDelete(endpoint._id)}
              disabled={deletingId === endpoint._id}
              className="px-3 py-1.5 rounded border border-console-border text-xs font-mono text-console-text hover:border-signal-red hover:text-signal-red transition-colors disabled:opacity-50"
            >
              {deletingId === endpoint._id ? 'deleting…' : 'delete'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default EndpointList;
