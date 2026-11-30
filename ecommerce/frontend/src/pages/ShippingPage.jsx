import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { saveShippingAddress } from '../store/slices/cartSlice';
import CheckoutSteps from '../components/ui/CheckoutSteps';

export default function ShippingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { shippingAddress } = useSelector((s) => s.cart);
  const { userInfo } = useSelector((s) => s.auth);

  if (userInfo?.isAdmin) return <Navigate to="/admin/dashboard" replace />;

  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(saveShippingAddress({ address, city, postalCode, country }));
    navigate('/payment');
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <CheckoutSteps step={1} />
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Shipping Address</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="input-field" placeholder="123 Main St" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="input-field" placeholder="New York" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
              <input type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="input-field" placeholder="10001" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="input-field" placeholder="USA" required />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full py-3 text-base">Continue to Payment</button>
        </form>
      </div>
    </div>
  );
}
