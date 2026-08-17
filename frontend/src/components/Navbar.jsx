import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-console-border bg-console-panel">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-lg">
          <span className="text-signal-green">$</span>
          <span className="font-semibold text-console-text">devmock</span>
          <span className="blink-cursor" />
        </div>
        {currentUser && (
          <div className="flex items-center gap-4 font-mono text-sm">
            <span className="text-console-dim truncate max-w-[220px]">{currentUser.email}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded border border-console-border text-console-text hover:border-signal-red hover:text-signal-red transition-colors"
            >
              logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
