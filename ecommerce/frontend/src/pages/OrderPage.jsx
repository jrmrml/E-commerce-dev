import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById, payOrder, deliverOrder } from '../store/slices/orderSlice';
import Spinner from '../components/ui/Spinner';
import { toast } from 'react-toastify';

export default function OrderPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { order, loading, error } = useSelector((s) => s.order);
  const { userInfo } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchOrderById(id));
  }, [dispatch, id]);

  const handlePay = () => {
    dispatch(payOrder({ orderId: id, paymentResult: { id: `PAY-${Date.now()}`, status: 'COMPLETED', update_time: new Date().toISOString(), payer: { email_address: userInfo.email } } }))
      .then(() => { toast.success('Payment successful!'); dispatch(fetchOrderById(id)); });
  };

  const handleDeliver = () => {
    dispatch(deliverOrder(id))
      .then(() => { toast.success('Order marked as delivered!'); dispatch(fetchOrderById(id)); });
  };

  if (loading) return <Spinner size="lg" />;
  if (error) return <div className="text-red-600 p-8">{error}</div>;
  if (!order) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Order #{order._id.slice(-8).toUpperCase()}</h1>
      <p className="text-gray-500 text-sm mb-8">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {/* Shipping */}
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-3">Shipping</h2>
            <p className="text-gray-600 text-sm mb-1"><strong>Name:</strong> {order.user?.name}</p>
            <p className="text-gray-600 text-sm mb-2"><strong>Address:</strong> {order.shippingAddress.address}, {order.shippingAddress.city}</p>
            {order.isDelivered ? (
              <span className="badge-success">✓ Delivered on {new Date(order.deliveredAt).toLocaleDateString()}</span>
            ) : (
              <span className="badge-warning">⏳ Not Delivered</span>
            )}
          </div>

          {/* Payment */}
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-3">Payment</h2>
            <p className="text-gray-600 text-sm mb-2"><strong>Method:</strong> {order.paymentMethod}</p>
            {order.isPaid ? (
              <span className="badge-success">✓ Paid on {new Date(order.paidAt).toLocaleDateString()}</span>
            ) : (
              <span className="badge-danger">✗ Not Paid</span>
            )}
          </div>

          {/* Items */}
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">Items</h2>
            <div className="space-y-3">
              {order.orderItems.map((item) => (
                <div key={item._id} className="flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-lg" />
                  <span className="flex-1 text-sm font-medium">{item.name}</span>
                  <span className="text-sm text-gray-600">{item.qty} × ${item.price.toFixed(2)} = <strong>${(item.qty * item.price).toFixed(2)}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:w-80">
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between"><span>Items</span><span>${Number(order.itemsPrice).toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>${Number(order.shippingPrice).toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>${Number(order.taxPrice).toFixed(2)}</span></div>
              <hr />
              <div className="flex justify-between font-bold text-lg"><span>Total</span><span>${Number(order.totalPrice).toFixed(2)}</span></div>
            </div>

            {!order.isPaid && (
              <button onClick={handlePay} className="btn-primary w-full py-3 mb-3">
                Mark as Paid (Demo)
              </button>
            )}

            {userInfo?.isAdmin && order.isPaid && !order.isDelivered && (
              <button onClick={handleDeliver} className="btn-primary w-full py-3 bg-green-600 hover:bg-green-700">
                Mark as Delivered
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
