import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import Spinner from '../components/ui/Spinner';
import Rating from '../components/ui/Rating';
import { toast } from 'react-toastify';
import axios from 'axios';

export default function ProductPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { product, loading, error } = useSelector((s) => s.product);
  const { userInfo } = useSelector((s) => s.auth);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  const addToCartHandler = () => {
    dispatch(addToCart({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      countInStock: product.countInStock,
      qty,
    }));
    toast.success('Added to cart!');
    navigate('/cart');
  };

  const submitReviewHandler = async (e) => {
    e.preventDefault();
    if (!rating || !comment.trim()) {
      toast.error('Please add a rating and comment');
      return;
    }
    setReviewLoading(true);
    try {
      await axios.post(
        `/api/products/${id}/reviews`,
        { rating, comment },
        { headers: { Authorization: `Bearer ${userInfo.token}` } }
      );
      toast.success('Review submitted!');
      setRating(0);
      setComment('');
      dispatch(fetchProductById(id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    }
    setReviewLoading(false);
  };

  if (loading) return <Spinner size="lg" />;
  if (error) return <div className="text-red-600 p-8">{error}</div>;
  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link to="/" className="text-blue-600 hover:underline mb-6 inline-block">← Back to Products</Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="card overflow-hidden">
          <img src={product.image} alt={product.name} className="w-full h-96 object-cover" />
        </div>

        {/* Details */}
        <div>
          <p className="text-blue-600 text-sm font-medium uppercase tracking-wide mb-1">{product.brand}</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>
          <div className="mb-3">
            <Rating value={product.rating} numReviews={product.numReviews} size="lg" />
          </div>
          <p className="text-gray-500 text-sm mb-1">Category: <span className="text-gray-700 font-medium">{product.category}</span></p>
          <p className="text-3xl font-bold text-gray-900 my-4">₱{product.price.toFixed(2)}</p>
          <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

          {/* Stock */}
          <div className="flex items-center gap-3 mb-4">
            <span className={`font-medium ${product.countInStock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {product.countInStock > 0 ? `✓ In Stock (${product.countInStock} left)` : '✗ Out of Stock'}
            </span>
          </div>

          {product.countInStock > 0 && !userInfo?.isAdmin && (
            <div className="flex items-center gap-4 mb-6">
              <label className="font-medium">Qty:</label>
              <select
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Array.from({ length: Math.min(product.countInStock, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={addToCartHandler}
            disabled={product.countInStock === 0 || userInfo?.isAdmin}
            className="btn-primary w-full py-3 text-lg"
          >
            {userInfo?.isAdmin ? '🔒 Admins cannot purchase' : '🛒 Add to Cart'}
          </button>
        </div>
      </div>

      {/* Reviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div>
          <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="text-gray-500 bg-gray-50 p-6 rounded-lg text-center">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((r) => (
                <div key={r._id} className="bg-white border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{r.name}</span>
                    <span className="text-gray-400 text-sm">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <Rating value={r.rating} />
                  <p className="text-gray-600 mt-2">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Form */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Write a Review</h2>
          {!userInfo ? (
            <div className="bg-blue-50 p-6 rounded-xl text-center">
              <p className="text-gray-600 mb-3">Please sign in to write a review</p>
              <Link to="/login" className="btn-primary">Sign In</Link>
            </div>
          ) : (
            <form onSubmit={submitReviewHandler} className="card p-6 space-y-4">
              <div>
                <label className="block font-medium mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400 transition-colors`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-medium mb-2">Comment</label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="input-field resize-none"
                />
              </div>
              <button type="submit" disabled={reviewLoading} className="btn-primary w-full">
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
