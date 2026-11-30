import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';

export default function AdminProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userInfo } = useSelector((s) => s.auth);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [image, setImage] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [countInStock, setCountInStock] = useState(0);
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const [productRes, catRes] = await Promise.all([
          axios.get(`/api/products/${id}`),
          axios.get('/api/products/categories'),
        ]);
        const data = productRes.data;
        setName(data.name);
        setPrice(data.price);
        setImage(data.image);
        setBrand(data.brand);
        setCountInStock(data.countInStock);
        setDescription(data.description);
        setCategories(catRes.data);
        // If existing category matches a known one, select it; otherwise use "Other"
        if (catRes.data.includes(data.category)) {
          setCategory(data.category);
        } else {
          setCategory('__other__');
          setCustomCategory(data.category);
        }
      } catch (err) {
        toast.error('Failed to load product');
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  const uploadHandler = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    try {
      const { data } = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${userInfo.token}` },
      });
      setImage(data);
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error('Image upload failed');
    }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalCategory = category === '__other__' ? customCategory.trim() : category;
    if (!finalCategory) {
      toast.error('Please enter a category');
      return;
    }
    setSaving(true);
    try {
      await axios.put(`/api/products/${id}`, { name, price, image, brand, category: finalCategory, countInStock, description }, {
        headers: { Authorization: `Bearer ${userInfo.token}` },
      });
      toast.success('Product updated!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  if (loading) return <Spinner size="lg" />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to="/admin/products" className="text-blue-600 hover:underline mb-6 inline-block">← Back to Products</Link>
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price (₱)</label>
              <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Count in Stock</label>
              <input type="number" value={countInStock} onChange={(e) => setCountInStock(e.target.value)} className="input-field" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Brand</label>
              <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
                required
              >
                <option value="">Select category…</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="__other__">Other…</option>
              </select>
              {category === '__other__' && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter new category"
                  className="input-field mt-2"
                  required
                />
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Image URL</label>
            <input type="text" value={image} onChange={(e) => setImage(e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Upload Image</label>
            <input type="file" onChange={uploadHandler} className="text-sm text-gray-600" accept="image/*" />
            {uploading && <p className="text-sm text-blue-600 mt-1">Uploading...</p>}
            {image && <img src={image} alt="preview" className="mt-2 h-24 object-cover rounded-lg" />}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="input-field resize-none" required />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-3">
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </form>
      </div>
    </div>
  );
}
