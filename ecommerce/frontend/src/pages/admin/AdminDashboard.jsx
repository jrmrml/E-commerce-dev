import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import Spinner from '../../components/ui/Spinner';

export default function AdminDashboard() {
  const { userInfo } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const headers = { Authorization: `Bearer ${userInfo.token}` };
        const [ordersRes, usersRes, productsRes] = await Promise.all([
          axios.get('/api/orders', { headers }),
          axios.get('/api/users', { headers }),
          axios.get('/api/products'),
        ]);
        const orders = ordersRes.data;
        const totalRevenue = orders
          .filter((o) => o.isPaid)
          .reduce((acc, o) => acc + Number(o.totalPrice), 0);
        setStats({
          totalOrders: orders.length,
          totalRevenue: totalRevenue.toFixed(2),
          totalUsers: usersRes.data.length,
          totalProducts: productsRes.data.total ?? 0,
          recentOrders: orders.slice(0, 5),
        });
      } catch (err) {
        setError('Failed to load dashboard data');
      }
      setLoading(false);
    };
    fetchStats();
  }, [userInfo]);

  if (loading) return <Spinner size="lg" />;
  if (error) return <div className="p-8 text-red-600 bg-red-50 rounded-lg m-8">{error}</div>;

  const cards = [
    { label: 'Total Revenue',  value: `₱${stats.totalRevenue}`, icon: '💰', color: 'bg-green-500',  link: '/admin/orders' },
    { label: 'Total Orders',   value: stats.totalOrders,        icon: '📦', color: 'bg-blue-500',   link: '/admin/orders' },
    { label: 'Total Users',    value: stats.totalUsers,         icon: '👥', color: 'bg-purple-500', link: '/admin/users' },
    { label: 'Total Products', value: stats.totalProducts,      icon: '🏪', color: 'bg-orange-500', link: '/admin/products' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card) => (
          <Link key={card.label} to={card.link} className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{card.icon}</span>
              <div className={`w-10 h-10 ${card.color} bg-opacity-20 rounded-full`}></div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-gray-500 text-sm mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold">Recent Orders</h2>
          <Link to="/admin/orders" className="text-blue-600 text-sm hover:underline">View All</Link>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Order ID</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-center">Paid</th>
              <th className="px-4 py-3 text-center">Delivered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {stats.recentOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-gray-400">No orders yet</td>
              </tr>
            ) : (
              stats.recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link to="/admin/orders" className="text-blue-600 hover:underline font-mono text-xs">                      #{order._id.slice(-8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{order.user?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-right font-semibold">₱{Number(order.totalPrice).toFixed(2)}</td>
                  <td className="px-4 py-3 text-center">
                    {order.isPaid ? <span className="badge-success">✓</span> : <span className="badge-danger">✗</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {order.isDelivered ? <span className="badge-success">✓</span> : <span className="badge-warning">⏳</span>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
