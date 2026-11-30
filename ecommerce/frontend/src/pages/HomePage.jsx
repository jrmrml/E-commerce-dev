import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { fetchProducts, fetchTopProducts, fetchCategories } from '../store/slices/productSlice';
import ProductCard from '../components/ui/ProductCard';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';

export default function HomePage() {
  const dispatch = useDispatch();
  const { products, topProducts, categories, loading, error, page, pages } = useSelector((s) => s.product);
  const { userInfo } = useSelector((s) => s.auth);

  if (userInfo?.isAdmin) return <Navigate to="/admin/dashboard" replace />;
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchProducts({ page: currentPage }));
    dispatch(fetchTopProducts());
    dispatch(fetchCategories());
  }, [dispatch, currentPage]);

  const handlePageChange = (p) => setCurrentPage(p);

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Shop the Best Deals</h1>
          <p className="text-blue-100 text-lg mb-8">Discover thousands of products at unbeatable prices.</p>
          <Link to="/search" className="bg-yellow-400 text-gray-900 px-8 py-3 rounded-full font-bold text-lg hover:bg-yellow-300 transition-colors">
            Browse All Products
          </Link>
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 py-10">
          <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat}
                to={`/search?category=${encodeURIComponent(cat)}`}
                className="bg-blue-50 text-blue-700 border border-blue-200 px-5 py-2 rounded-full font-medium hover:bg-blue-600 hover:text-white transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Top Rated */}
      {topProducts.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 pb-10">
          <h2 className="text-2xl font-bold mb-6">⭐ Top Rated Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topProducts.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}

      {/* All Products */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-bold mb-6">All Products</h2>
        {loading ? (
          <Spinner />
        ) : error ? (
          <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
            <Pagination page={page} pages={pages} onPageChange={handlePageChange} />
          </>
        )}
      </div>
    </div>
  );
}
