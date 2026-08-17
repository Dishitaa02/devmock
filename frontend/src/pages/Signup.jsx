import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await signup(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.code === 'auth/email-already-in-use' ? 'Email already in use.' : 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-console-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="font-mono text-2xl text-console-text">
            <span className="text-signal-green">$</span> devmock<span className="blink-cursor" />
          </span>
          <p className="text-console-dim text-sm mt-2 font-mono">fake APIs for real frontends</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-console-panel border border-console-border rounded-lg p-6 space-y-4"
        >
          <h1 className="font-mono text-console-text text-sm uppercase tracking-wide">
            Create account
          </h1>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full font-mono text-sm bg-console-bg border border-console-border rounded px-3 py-2 text-console-text placeholder:text-console-dim focus:outline-none focus:border-signal-green"
          />
          <input
            type="password"
            placeholder="min. 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full font-mono text-sm bg-console-bg border border-console-border rounded px-3 py-2 text-console-text placeholder:text-console-dim focus:outline-none focus:border-signal-green"
          />

          {error && <p className="text-signal-red text-xs font-mono">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded bg-signal-green text-console-bg font-mono text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? 'creating…' : 'sign up'}
          </button>

          <p className="text-center text-console-dim text-xs font-mono">
            already have an account?{' '}
            <Link to="/login" className="text-signal-blue hover:underline">
              log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
