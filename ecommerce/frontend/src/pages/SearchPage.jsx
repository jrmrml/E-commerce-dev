import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, fetchCategories } from '../store/slices/productSlice';
import ProductCard from '../components/ui/ProductCard';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';

export default function SearchPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories, loading, error, page, pages, total } = useSelector((s) => s.product);
  const [currentPage, setCurrentPage] = useState(1);

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';

  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, category]);

  useEffect(() => {
    dispatch(fetchProducts({ keyword, page: currentPage, category }));
    dispatch(fetchCategories());
  }, [dispatch, keyword, category, currentPage]);

  const handleCategory = (cat) => {
    setSearchParams(cat ? { category: cat } : {});
    setCurrentPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="md:w-56 shrink-0">
          <h3 className="font-bold text-lg mb-4">Categories</h3>
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => handleCategory('')}
                className={`text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${!category ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}
              >
                All Categories
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat}>
                <button
                  onClick={() => handleCategory(cat)}
                  className={`text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${category === cat ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {keyword ? `Results for "${keyword}"` : category ? `${category}` : 'All Products'}
            </h2>
            <span className="text-gray-500 text-sm">{total} products</span>
          </div>

          {loading ? (
            <Spinner />
          ) : error ? (
            <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>
          ) : products.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">Try a different keyword or category.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              <Pagination page={page} pages={pages} onPageChange={setCurrentPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
