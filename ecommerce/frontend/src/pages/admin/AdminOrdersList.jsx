import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllOrders, deliverOrder, confirmPayment } from '../../store/slices/orderSlice';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';

export default function AdminOrdersList() {
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((s) => s.order);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | paid | unpaid | delivered | pending

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const handleConfirmPayment = async (orderId) => {
    if (!window.confirm('Confirm this payment?')) return;
    const result = await dispatch(confirmPayment(orderId));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Payment confirmed!');
      dispatch(fetchAllOrders());
    } else {
      toast.error('Failed to confirm payment');
    }
  };

  const handleDeliver = async (orderId) => {
    if (!window.confirm('Mark this order as delivered?')) return;
    const result = await dispatch(deliverOrder(orderId));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Order marked as delivered');
      dispatch(fetchAllOrders());
    } else {
      toast.error('Failed to update order');
    }
  };

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      o._id.toLowerCase().includes(q) ||
      (o.user?.name || '').toLowerCase().includes(q);

    const matchFilter =
      filter === 'all' ||
      (filter === 'paid'      &&  o.isPaid) ||
      (filter === 'unpaid'    && !o.isPaid) ||
      (filter === 'delivered' &&  o.isDelivered) ||
      (filter === 'pending'   && !o.isDelivered);

    return matchSearch && matchFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">All Orders</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by order ID or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field max-w-[180px]"
        >
          <option value="all">All Orders</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="delivered">Delivered</option>
          <option value="pending">Pending Delivery</option>
        </select>
        <span className="self-center text-sm text-gray-500">
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Order ID</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Paid</th>
                <th className="px-4 py-3 text-center">Delivered</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">{order.user?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right font-semibold">₱{Number(order.totalPrice).toFixed(2)}</td>
                  <td className="px-4 py-3 text-center">
                    {order.isPaid
                      ? <span className="badge-success">✓ {new Date(order.paidAt).toLocaleDateString()}</span>
                      : order.paymentPending
                      ? <span className="badge-warning">🔔 Pending confirm</span>
                      : <span className="badge-danger">✗ No</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {order.isDelivered
                      ? <span className="badge-success">✓ {new Date(order.deliveredAt).toLocaleDateString()}</span>
                      : <span className="badge-warning">⏳ Pending</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center items-center flex-wrap">
                      <Link
                        to={`/admin/order/${order._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        🔍 Details
                      </Link>
                      {order.paymentPending && !order.isPaid && (
                        <button
                          onClick={() => handleConfirmPayment(order._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-yellow-50 text-yellow-700 hover:bg-yellow-100 transition-colors"
                        >
                          ✅ Confirm Pay
                        </button>
                      )}
                      {!order.isDelivered && (
                        <button
                          onClick={() => handleDeliver(order._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                        >
                          🚚 Deliver
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">No orders found.</div>
          )}
        </div>
      )}
    </div>
  );
}
