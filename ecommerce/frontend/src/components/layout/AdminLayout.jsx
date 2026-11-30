import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin/products',  label: 'Products',  icon: '📦' },
  { to: '/admin/orders',    label: 'Orders',    icon: '🧾' },
  { to: '/admin/users',     label: 'Users',     icon: '👥' },
];

export default function AdminLayout() {
  const { userInfo } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-gray-900 text-gray-300 flex flex-col">
        {/* User info */}
        <div className="px-5 py-4 border-b border-gray-700">
          <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">Logged in as</p>
          <p className="text-white font-semibold truncate">{userInfo?.name}</p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 py-4">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <span>{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="px-5 py-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors w-full"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Page content */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <Outlet />
      </div>
    </div>
  );
}
