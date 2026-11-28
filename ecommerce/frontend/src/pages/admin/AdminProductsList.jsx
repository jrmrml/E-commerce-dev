import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../store/slices/productSlice';
import Spinner from '../../components/ui/Spinner';
import axios from 'axios';
import { toast } from 'react-toastify';

export default function AdminProductsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, loading, error } = useSelector((s) => s.product);
  const { userInfo } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchProducts({ pageSize: 100 }));
  }, [dispatch]);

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
      dispatch(fetchProducts({ pageSize: 100 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting product');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Products</h1>
        <button onClick={createHandler} className="btn-primary flex items-center gap-2">
          + Create Product
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>
      ) : (
        <div className="card overflow-hidden">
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
                  <td className="px-4 py-3 text-right font-semibold">${p.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={p.countInStock > 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                      {p.countInStock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <Link to={`/admin/product/${p._id}/edit`} className="text-blue-600 hover:underline font-medium text-xs">Edit</Link>
                      <button onClick={() => deleteHandler(p._id)} className="text-red-600 hover:underline font-medium text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
