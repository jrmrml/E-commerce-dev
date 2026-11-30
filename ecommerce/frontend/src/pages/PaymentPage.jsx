import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { savePaymentMethod } from '../store/slices/cartSlice';
import CheckoutSteps from '../components/ui/CheckoutSteps';

export default function PaymentPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { paymentMethod: saved } = useSelector((s) => s.cart);
  const [paymentMethod, setPaymentMethod] = useState(saved || 'PayPal');

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    navigate('/placeorder');
  };

  const methods = [
    { id: 'PayPal', label: 'PayPal', icon: '🅿️' },
    { id: 'GCash', label: 'GCash', icon: '📱' },
    { id: 'CashOnDelivery', label: 'Cash on Delivery', icon: '💵' },
  ];

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <CheckoutSteps step={2} />
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Payment Method</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {methods.map((m) => (
            <label
              key={m.id}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                paymentMethod === m.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                value={m.id}
                checked={paymentMethod === m.id}
                onChange={() => setPaymentMethod(m.id)}
                className="accent-blue-600"
              />
              <span className="text-2xl">{m.icon}</span>
              <span className="font-medium">{m.label}</span>
            </label>
          ))}
          <button type="submit" className="btn-primary w-full py-3 text-base mt-4">Continue to Review Order</button>
        </form>
      </div>
    </div>
  );
}
