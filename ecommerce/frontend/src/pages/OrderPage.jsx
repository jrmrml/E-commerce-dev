import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById, deliverOrder, submitPaymentReference, confirmPayment } from '../store/slices/orderSlice';
import Spinner from '../components/ui/Spinner';
import { toast } from 'react-toastify';
import { CURRENCY } from '../utils/pricing';

const PAYMENT_DETAILS = {
  GCash: {
    icon: '📱',
    instructions: 'Send the exact amount to the GCash number below, then enter your reference number.',
    fields: [
      { label: 'GCash Number', value: '09XX-XXX-XXXX' },
      { label: 'Account Name', value: 'ShopMERN Store' },
    ],
  },
  PayPal: {
    icon: '🅿️',
    instructions: 'Send the exact amount to the PayPal email below, then enter your transaction ID.',
    fields: [
      { label: 'PayPal Email', value: 'shopmern@example.com' },
    ],
  },
  CashOnDelivery: {
    icon: '💵',
    instructions: 'Pay in cash when your order arrives. No reference number needed.',
    fields: [],
  },
};

export default function OrderPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { order, loading, error } = useSelector((s) => s.order);
  const { userInfo } = useSelector((s) => s.auth);
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchOrderById(id));
  }, [dispatch, id]);

  const handleSubmitReference = async (e) => {
    e.preventDefault();
    if (!reference.trim()) { toast.error('Please enter your reference number'); return; }
    setSubmitting(true);
    const result = await dispatch(submitPaymentReference({ orderId: id, reference }));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Payment submitted! Waiting for admin confirmation.');
      setReference('');
    } else {
      toast.error(result.payload || 'Failed to submit payment');
    }
    setSubmitting(false);
  };

  const handleConfirmPayment = async () => {
    if (!window.confirm('Confirm this payment?')) return;
    const result = await dispatch(confirmPayment(id));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Payment confirmed!');
      dispatch(fetchOrderById(id));
    } else {
      toast.error('Failed to confirm payment');
    }
  };

  const handleDeliver = async () => {
    if (!window.confirm('Mark as delivered?')) return;
    const result = await dispatch(deliverOrder(id));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Order marked as delivered!');
      dispatch(fetchOrderById(id));
    }
  };

  if (loading) return <Spinner size="lg" />;
  if (error) return <div className="text-red-600 p-8">{error}</div>;
  if (!order) return null;

  const isCOD = order.paymentMethod === 'CashOnDelivery';
  const paymentInfo = PAYMENT_DETAILS[order.paymentMethod] || PAYMENT_DETAILS.CashOnDelivery;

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
            <p className="text-gray-600 text-sm mb-2">
              <strong>Address:</strong> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
            </p>
            {order.isDelivered
              ? <span className="badge-success">✓ Delivered on {new Date(order.deliveredAt).toLocaleDateString()}</span>
              : <span className="badge-warning">⏳ Not Delivered</span>}
          </div>

          {/* Payment */}
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-3">Payment</h2>
            <p className="text-gray-600 text-sm mb-3">
              <strong>Method:</strong> {paymentInfo.icon} {order.paymentMethod}
            </p>
            {order.isPaid ? (
              <div>
                <span className="badge-success">✓ Paid on {new Date(order.paidAt).toLocaleDateString()}</span>
                {order.paymentReference && (
                  <p className="text-gray-500 text-xs mt-2">Reference: {order.paymentReference}</p>
                )}
              </div>
            ) : order.paymentPending ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 font-medium text-sm">⏳ Payment submitted — awaiting admin confirmation</p>
                <p className="text-yellow-700 text-xs mt-1">Reference: <strong>{order.paymentReference}</strong></p>
              </div>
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
                  <span className="text-sm text-gray-600">
                    {item.qty} × {CURRENCY}{item.price.toFixed(2)} = <strong>{CURRENCY}{(item.qty * item.price).toFixed(2)}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:w-80 space-y-4">

          {/* Order Summary */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between"><span>Items</span><span>{CURRENCY}{Number(order.itemsPrice).toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{CURRENCY}{Number(order.shippingPrice).toFixed(2)}</span></div>
              <div className="flex justify-between"><span>VAT (12%)</span><span>{CURRENCY}{Number(order.taxPrice).toFixed(2)}</span></div>
              <hr />
              <div className="flex justify-between font-bold text-lg"><span>Total</span><span>{CURRENCY}{Number(order.totalPrice).toFixed(2)}</span></div>
            </div>

            {/* Admin actions */}
            {userInfo?.isAdmin && (
              <div className="space-y-2 mt-4">
                {order.paymentPending && !order.isPaid && (
                  <button
                    onClick={handleConfirmPayment}
                    className="btn-primary w-full py-3 bg-green-600 hover:bg-green-700"
                  >
                    ✅ Confirm Payment
                  </button>
                )}
                {!order.isDelivered && (
                  <button
                    onClick={handleDeliver}
                    className="btn-primary w-full py-3"
                  >
                    🚚 Mark as Delivered
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Payment instructions — shown to customer only when not yet paid */}
          {!userInfo?.isAdmin && !order.isPaid && !order.paymentPending && (
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-3">{paymentInfo.icon} How to Pay</h2>
              <p className="text-gray-600 text-sm mb-4">{paymentInfo.instructions}</p>

              {paymentInfo.fields.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-2">
                  {paymentInfo.fields.map((f) => (
                    <div key={f.label}>
                      <p className="text-xs text-gray-500">{f.label}</p>
                      <p className="font-semibold text-gray-900">{f.value}</p>
                    </div>
                  ))}
                  <div>
                    <p className="text-xs text-gray-500">Amount to Send</p>
                    <p className="font-bold text-blue-600 text-lg">{CURRENCY}{Number(order.totalPrice).toFixed(2)}</p>
                  </div>
                </div>
              )}

              {!isCOD && (
                <form onSubmit={handleSubmitReference} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Reference / Transaction Number</label>
                    <input
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="e.g. 1234567890"
                      className="input-field"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-3"
                  >
                    {submitting ? 'Submitting...' : "I've Sent Payment"}
                  </button>
                </form>
              )}

              {isCOD && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
                  ✓ Your order is confirmed. Prepare the exact cash amount upon delivery.
                </div>
              )}
            </div>
          )}

          {/* Waiting confirmation state */}
          {!userInfo?.isAdmin && order.paymentPending && !order.isPaid && (
            <div className="card p-6 bg-yellow-50 border border-yellow-200">
              <h2 className="text-lg font-bold mb-2 text-yellow-800">⏳ Awaiting Confirmation</h2>
              <p className="text-sm text-yellow-700">
                Your payment reference <strong>{order.paymentReference}</strong> has been received.
                The admin will verify and confirm your payment shortly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
