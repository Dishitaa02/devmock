import { useState } from 'react';
import api from '../api/axiosConfig';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

const DEFAULT_JSON = `{
  "message": "hello from devmock"
}`;

const EndpointForm = ({ onCreated }) => {
  const [endpointPath, setEndpointPath] = useState('/api/users');
  const [method, setMethod] = useState('GET');
  const [statusCode, setStatusCode] = useState(200);
  const [jsonPayload, setJsonPayload] = useState(DEFAULT_JSON);
  const [jsonError, setJsonError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const validateJson = (value) => {
    try {
      JSON.parse(value);
      setJsonError('');
      return true;
    } catch (e) {
      setJsonError('Invalid JSON — check for missing commas or quotes.');
      return false;
    }
  };

  const handleJsonChange = (e) => {
    const value = e.target.value;
    setJsonPayload(value);
    if (value.trim()) validateJson(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!endpointPath.trim()) return;
    if (!validateJson(jsonPayload)) return;

    setSubmitting(true);
    try {
      const res = await api.post('/api/endpoints', {
        endpointPath,
        method,
        statusCode: Number(statusCode) || 200,
        jsonPayload,
      });
      onCreated(res.data);
      setEndpointPath('/api/users');
      setMethod('GET');
      setStatusCode(200);
      setJsonPayload(DEFAULT_JSON);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to create endpoint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-console-panel border border-console-border rounded-lg p-5 space-y-4"
    >
      <h2 className="font-mono text-sm text-console-dim uppercase tracking-wide">
        New endpoint
      </h2>

      <div className="flex gap-3">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="font-mono text-sm bg-console-bg border border-console-border rounded px-3 py-2 text-signal-blue"
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={endpointPath}
          onChange={(e) => setEndpointPath(e.target.value)}
          placeholder="/api/users"
          required
          className="flex-1 font-mono text-sm bg-console-bg border border-console-border rounded px-3 py-2 text-console-text placeholder:text-console-dim focus:outline-none focus:border-signal-green"
        />

        <input
          type="number"
          value={statusCode}
          onChange={(e) => setStatusCode(e.target.value)}
          min="100"
          max="599"
          className="w-24 font-mono text-sm bg-console-bg border border-console-border rounded px-3 py-2 text-console-text focus:outline-none focus:border-signal-green"
          title="Response status code"
        />
      </div>

      <div>
        <label className="block font-mono text-xs text-console-dim mb-1">
          response body (JSON)
        </label>
        <textarea
          value={jsonPayload}
          onChange={handleJsonChange}
          rows={8}
          required
          spellCheck={false}
          className={`w-full font-mono text-sm bg-console-bg border rounded px-3 py-2 text-console-text focus:outline-none ${
            jsonError ? 'border-signal-red' : 'border-console-border focus:border-signal-green'
          }`}
        />
        {jsonError && <p className="text-signal-red text-xs mt-1 font-mono">{jsonError}</p>}
      </div>

      {serverError && <p className="text-signal-red text-sm font-mono">{serverError}</p>}

      <button
        type="submit"
        disabled={submitting || !!jsonError}
        className="w-full sm:w-auto px-5 py-2 rounded bg-signal-green text-console-bg font-mono text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
      >
        {submitting ? 'creating…' : 'create endpoint'}
      </button>
    </form>
  );
};

export default EndpointForm;
