import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllOrders } from '../../store/slices/orderSlice';
import Spinner from '../../components/ui/Spinner';

export default function AdminOrdersList() {
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((s) => s.order);

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">All Orders</h1>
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
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">{order.user?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right font-semibold">${Number(order.totalPrice).toFixed(2)}</td>
                  <td className="px-4 py-3 text-center">
                    {order.isPaid
                      ? <span className="badge-success">✓ {new Date(order.paidAt).toLocaleDateString()}</span>
                      : <span className="badge-danger">✗ No</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {order.isDelivered
                      ? <span className="badge-success">✓ {new Date(order.deliveredAt).toLocaleDateString()}</span>
                      : <span className="badge-warning">⏳ No</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/order/${order._id}`} className="text-blue-600 hover:underline font-medium">Details</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <div className="text-center py-12 text-gray-500">No orders found.</div>
          )}
        </div>
      )}
    </div>
  );
}
