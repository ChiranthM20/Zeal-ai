import React from 'react';
import { getProduct } from '../services/api';
import ChatBot from '../components/ChatBot';
import { ArrowLeft } from 'lucide-react';

export default function ProductDetail({ productId, onBack }) {
  const [product, setProduct] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    setLoading(true);
    const data = await getProduct(productId);
    setProduct(data);
    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-12">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p>Product not found</p>
        <button onClick={onBack} className="mt-4 text-yellow-400 hover:text-yellow-500">
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-yellow-400 hover:text-yellow-500 mb-6 font-bold"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Product Info */}
        <div>
          <img
            src={product.image}
            alt={product.name}
            className="w-full rounded-lg mb-6"
          />
          
          <h1 className="text-4xl font-bold text-black dark:text-white mb-2">{product.name}</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-4">{product.brand}</p>
          
          <div className="text-3xl font-bold text-yellow-400 mb-6">${product.price}</div>
          
          <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-6">
            <p className="text-gray-700 dark:text-gray-300 mb-4">{product.full_description}</p>
          </div>

          {/* Features */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3 text-black dark:text-white">Features</h2>
            <ul className="space-y-2">
              {product.features?.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                  <span className="text-yellow-400">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Specifications */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3 text-black dark:text-white">Specifications</h2>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg space-y-2">
              {Object.entries(product.specifications || {}).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{key}:</span>
                  <span className="font-bold text-black dark:text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Product Link */}
          <div className="bg-yellow-50 dark:bg-gray-900 border border-yellow-200 dark:border-gray-700 p-4 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Product Link:</p>
            <code className="text-black dark:text-white font-mono font-bold break-all">
              {product.product_link}
            </code>
          </div>
        </div>

        {/* Right: Chat */}
        <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden h-96 lg:h-auto">
          <ChatBot productId={productId} />
        </div>
      </div>
    </div>
  );
}
