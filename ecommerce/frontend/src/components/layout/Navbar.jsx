import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((s) => s.auth);
  const { cartItems } = useSelector((s) => s.cart);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [search, setSearch] = useState('');

  const userRef = useRef(null);
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    const handler = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const cartCount = cartItems.reduce((acc, i) => acc + i.qty, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?keyword=${search.trim()}`);
    setSearch('');
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    setUserOpen(false);
  };

  // ── Admin navbar ──────────────────────────────────────────────────────────
  if (isAdminPage) {
    return (
      <nav className="bg-gray-900 text-white shadow-lg sticky top-0 z-50 h-16 flex items-center px-6">
        <Link
          to="/admin/dashboard"
          className="text-xl font-bold tracking-tight hover:text-gray-300 transition-colors whitespace-nowrap"
        >
          🛍️ ShopMERN <span className="text-xs font-normal text-gray-400 ml-1">Admin</span>
        </Link>
      </nav>
    );
  }

  // ── Storefront navbar ─────────────────────────────────────────────────────
  return (
    <nav className="bg-blue-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold tracking-tight hover:text-blue-200 transition-colors whitespace-nowrap">
          🛍️ ShopMERN
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
          <div className="flex w-full">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="flex-1 px-4 py-2 rounded-l-lg text-gray-900 focus:outline-none"
            />
            <button type="submit" className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-r-lg font-semibold hover:bg-yellow-300 transition-colors">
              Search
            </button>
          </div>
        </form>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4">
          {/* Cart — hidden for admins and guests */}
          {userInfo && !userInfo.isAdmin && (
            <Link to="/cart" className="flex items-center gap-1 hover:text-blue-200 transition-colors">
              <span className="text-xl">🛒</span>
              <span className="font-medium">Cart</span>
              {cartCount > 0 && (
                <span className="bg-yellow-400 text-gray-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {userInfo ? (
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setUserOpen(!userOpen)}
                className="flex items-center gap-2 hover:text-blue-200 transition-colors"
              >
                <div className="w-8 h-8 bg-yellow-400 text-gray-900 rounded-full flex items-center justify-center font-bold text-sm">
                  {userInfo.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium">{userInfo.name.split(' ')[0]}</span>
                <span className="text-xs">▼</span>
              </button>
              {userOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl text-gray-900 py-1 z-50">
                  {userInfo.isAdmin ? (
                    <Link to="/admin/dashboard" className="block px-4 py-2 hover:bg-gray-100" onClick={() => setUserOpen(false)}>
                      Admin Panel
                    </Link>
                  ) : (
                    <>
                      <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100" onClick={() => setUserOpen(false)}>Profile</Link>
                      <Link to="/my-orders" className="block px-4 py-2 hover:bg-gray-100" onClick={() => setUserOpen(false)}>My Orders</Link>
                    </>
                  )}
                  <hr className="my-1" />
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600">
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-2xl">
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-blue-800 px-4 pb-4 space-y-3">
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="flex-1 px-3 py-2 rounded-l-lg text-gray-900 focus:outline-none"
            />
            <button type="submit" className="bg-yellow-400 text-gray-900 px-3 py-2 rounded-r-lg font-semibold">
              Go
            </button>
          </form>
          {userInfo && !userInfo.isAdmin && (
            <Link to="/cart" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
              🛒 Cart {cartCount > 0 && <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-1.5 py-0.5 rounded-full">{cartCount}</span>}
            </Link>
          )}
          {userInfo ? (
            <>
              {userInfo.isAdmin ? (
                <Link to="/admin/dashboard" className="block" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
              ) : (
                <>
                  <Link to="/profile" className="block" onClick={() => setMenuOpen(false)}>Profile</Link>
                  <Link to="/my-orders" className="block" onClick={() => setMenuOpen(false)}>My Orders</Link>
                </>
              )}
              <button onClick={handleLogout} className="text-red-300">Logout</button>
            </>
          ) : (
            <Link to="/login" className="block" onClick={() => setMenuOpen(false)}>Sign In</Link>
          )}
        </div>
      )}
    </nav>
  );
}
