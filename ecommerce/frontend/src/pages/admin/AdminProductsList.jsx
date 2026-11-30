import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../store/slices/productSlice';
import Spinner from '../../components/ui/Spinner';
import axios from 'axios';
import { toast } from 'react-toastify';

const PAGE_SIZE = 15;

export default function AdminProductsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, pages, loading, error } = useSelector((s) => s.product);
  const { userInfo } = useSelector((s) => s.auth);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = (p = page, kw = search) => {
    dispatch(fetchProducts({ keyword: kw, page: p, pageSize: PAGE_SIZE }));
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    load(1, search);
  };

  const createHandler = async () => {
    if (!window.confirm('Create a new product?')) return;
    try {
      const { data } = await axios.post('/api/products', {}, {
        headers: { Authorization: `Bearer ${userInfo.token}` },
      });
      navigate(`/admin/product/${data._id}/edit`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating product');
    }
  };

  const deleteHandler = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await axios.delete(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${userInfo.token}` },
      });
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting product');
    }
  };

  const changePage = (p) => {
    setPage(p);
    load(p, search);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Products</h1>
        <button onClick={createHandler} className="btn-primary flex items-center gap-2">
          + Create Product
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-sm"
        />
        <button type="submit" className="btn-primary">Search</button>
        {search && (
          <button
            type="button"
            onClick={() => { setSearch(''); setPage(1); load(1, ''); }}
            className="btn-secondary"
          >
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>
      ) : (
        <>
          <div className="card overflow-hidden mb-4">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">Brand</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg" />
                        <span className="font-medium line-clamp-1 max-w-[200px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.brand}</td>
                    <td className="px-4 py-3">
                      <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">{p.category}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">₱{p.price.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={p.countInStock > 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                        {p.countInStock}
                      </span>
                    </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <Link
                        to={`/admin/product/${p._id}/edit`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        ✏️ Edit
                      </Link>
                      <button
                        onClick={() => deleteHandler(p._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && (
              <div className="text-center py-12 text-gray-500">No products found.</div>
            )}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex gap-2 justify-center">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => changePage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    p === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
