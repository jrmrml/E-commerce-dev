import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-3">🛍️ ShopMERN</h3>
          <p className="text-sm text-gray-400">Your one-stop destination for quality products at unbeatable prices.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Categories</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/search?category=Electronics" className="hover:text-white transition-colors">Electronics</Link></li>
            <li><Link to="/search?category=Fashion" className="hover:text-white transition-colors">Fashion</Link></li>
            <li><Link to="/search?category=Sports" className="hover:text-white transition-colors">Sports</Link></li>
            <li><Link to="/search?category=Home+%26+Kitchen" className="hover:text-white transition-colors">Home & Kitchen</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-700 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} ShopMERN. Built with the MERN Stack.
      </div>
    </footer>
  );
}
