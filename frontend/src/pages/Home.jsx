import React from 'react';
import { getProducts } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function Home({ onSelectProduct, onAddToCart }) {
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState('all');

  React.useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const data = await getProducts();
    setProducts(data);
    setLoading(false);
  };

  const filteredProducts = filter === 'all' 
    ? products 
    : products.filter(p => p.category === filter);

  if (loading) {
    return <div className="text-center py-12">Loading products...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-black dark:text-white mb-4">
          Welcome to ZEAL AI Shop
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          10 carefully curated products powered by intelligent AI assistant
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        {['all', 'clothes', 'laptops'].map(category => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`px-6 py-2 rounded-lg font-bold transition capitalize ${
              filter === category
                ? 'bg-yellow-400 text-black'
                : 'bg-gray-200 dark:bg-gray-700 text-black dark:text-white hover:opacity-80'
            }`}
          >
            {category === 'all' ? 'All Products' : category}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onViewDetails={onSelectProduct}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No products found in this category
        </div>
      )}
    </div>
  );
}
