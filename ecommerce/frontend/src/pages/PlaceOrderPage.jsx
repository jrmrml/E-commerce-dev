import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder, resetOrder } from '../store/slices/orderSlice';
import { clearCart } from '../store/slices/cartSlice';
import CheckoutSteps from '../components/ui/CheckoutSteps';
import { calcPrices, CURRENCY } from '../utils/pricing';
import { toast } from 'react-toastify';

export default function PlaceOrderPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, shippingAddress, paymentMethod } = useSelector((s) => s.cart);
  const { order, success, loading, error } = useSelector((s) => s.order);

  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calcPrices(cartItems);

  useEffect(() => {
    if (success && order) {
      dispatch(clearCart());
      dispatch(resetOrder());
      navigate(`/order/${order._id}`);
    }
  }, [success, order, navigate, dispatch]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const placeOrderHandler = () => {
    dispatch(createOrder({
      orderItems: cartItems.map((i) => ({ ...i })),
      shippingAddress,
      paymentMethod,
      itemsPrice: itemsPrice.toFixed(2),
      taxPrice,
      shippingPrice,
      totalPrice,
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <CheckoutSteps step={3} />
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {/* Shipping */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-3">Shipping Address</h2>
            <p className="text-gray-600">
              {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.postalCode}, {shippingAddress.country}
            </p>
            <Link to="/shipping" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Edit</Link>
          </div>

          {/* Payment */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-3">Payment Method</h2>
            <p className="text-gray-600">{paymentMethod}</p>
            <Link to="/payment" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Edit</Link>
          </div>

          {/* Items */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4">Order Items</h2>
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item.product} className="flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-lg" />
                  <Link to={`/product/${item.product}`} className="flex-1 text-sm font-medium hover:text-blue-600">{item.name}</Link>
                  <span className="text-sm text-gray-600">
                    {item.qty} × {CURRENCY}{item.price.toFixed(2)} = <strong>{CURRENCY}{(item.qty * item.price).toFixed(2)}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:w-80">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between"><span>Items</span><span>{CURRENCY}{itemsPrice.toFixed(2)}</span></div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingPrice === 0 ? <span className="text-green-600">FREE</span> : `${CURRENCY}${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between"><span>VAT (12%)</span><span>{CURRENCY}{taxPrice.toFixed(2)}</span></div>
              <hr />
              <div className="flex justify-between font-bold text-lg"><span>Total</span><span>{CURRENCY}{totalPrice.toFixed(2)}</span></div>
            </div>
            <button onClick={placeOrderHandler} disabled={loading || cartItems.length === 0} className="btn-primary w-full py-3 text-base">
              {loading ? 'Placing Order...' : '🎉 Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
