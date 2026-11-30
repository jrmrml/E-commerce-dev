import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../store/slices/cartSlice';
import { calcPrices, CURRENCY, FREE_SHIPPING_THRESHOLD } from '../utils/pricing';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((s) => s.cart);
  const { userInfo } = useSelector((s) => s.auth);

  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calcPrices(cartItems);

  const handleCheckout = () => {
    if (!userInfo) navigate('/login?redirect=/shipping');
    else if (userInfo.isAdmin) return;
    else navigate('/shipping');
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-7xl mb-6">🛒</div>
        <h2 className="text-2xl font-bold mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Looks like you haven't added anything yet.</p>
        <Link to="/" className="btn-primary text-lg px-8 py-3">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        <div className="flex-1 space-y-4">
          {cartItems.map((item) => (
            <div key={item.product} className="card p-4 flex items-center gap-4">
              <Link to={`/product/${item.product}`}>
                <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product}`} className="font-semibold text-gray-900 hover:text-blue-600 line-clamp-2">
                  {item.name}
                </Link>
                <p className="text-blue-600 font-bold mt-1">{CURRENCY}{item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={item.qty}
                  onChange={(e) => dispatch(addToCart({ ...item, qty: Number(e.target.value) }))}
                  className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
                >
                  {Array.from({ length: Math.min(item.countInStock, 10) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <span className="font-bold text-gray-900 w-20 text-right">{CURRENCY}{(item.price * item.qty).toFixed(2)}</span>
                <button
                  onClick={() => dispatch(removeFromCart(item.product))}
                  className="text-red-500 hover:text-red-700 text-xl transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:w-80">
          <div className="card p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between">
                <span>Subtotal ({cartItems.reduce((a, i) => a + i.qty, 0)} items)</span>
                <span>{CURRENCY}{itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingPrice === 0 ? <span className="text-green-600">FREE</span> : `${CURRENCY}${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT (12%)</span>
                <span>{CURRENCY}{taxPrice.toFixed(2)}</span>
              </div>
              <hr />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{CURRENCY}{totalPrice.toFixed(2)}</span>
              </div>
            </div>
            {shippingPrice > 0 && (
              <p className="text-sm text-green-600 mb-4">
                🎉 Add {CURRENCY}{(FREE_SHIPPING_THRESHOLD - itemsPrice).toFixed(2)} more for free shipping!
              </p>
            )}
            {userInfo?.isAdmin ? (
              <div className="text-center text-sm text-red-500 bg-red-50 rounded-lg py-3 px-4">
                Admin accounts cannot place orders
              </div>
            ) : (
              <button onClick={handleCheckout} className="btn-primary w-full py-3 text-base">
                Proceed to Checkout
              </button>
            )}
            <Link to="/" className="block text-center text-blue-600 mt-3 text-sm hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
