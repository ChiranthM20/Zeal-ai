import React from 'react';
import { ShoppingCart, Eye } from 'lucide-react';
import { getImageUrl } from '../data/fallbackImages';

export default function ProductCard({ product, onViewDetails, onAddToCart }) {
  const [imageError, setImageError] = React.useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition transform hover:scale-105">
      {/* Image */}
      <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden">
        <img
          src={imageError ? getImageUrl(product.id) : product.image}
          onError={() => setImageError(true)}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-bold">
          ${product.price}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category badge */}
        <div className="inline-block bg-black dark:bg-white text-white dark:text-black text-xs font-bold px-2 py-1 rounded mb-2">
          {product.category}
        </div>

        {/* Name and Brand */}
        <h3 className="font-bold text-lg text-black dark:text-white mb-1">{product.name}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{product.brand}</p>

        {/* Description */}
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
          {product.short_description}
        </p>

        {/* Rating */}
        <div className="flex items-center mb-3">
          <span className="text-yellow-400">★</span>
          <span className="text-sm text-gray-600 dark:text-gray-400 ml-1">{product.rating}</span>
        </div>

        {/* Product Link */}
        <div className="mb-3 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs break-all text-gray-600 dark:text-gray-400">
          Link: {product.product_link}
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onViewDetails(product.id)}
            className="flex-1 flex items-center justify-center gap-2 bg-black dark:bg-white text-white dark:text-black font-bold py-2 rounded hover:opacity-80 transition"
          >
            <Eye size={16} />
            Details
          </button>
          <button
            onClick={() => onAddToCart(product)}
            className="flex-1 flex items-center justify-center gap-2 bg-yellow-400 text-black font-bold py-2 rounded hover:bg-yellow-500 transition"
          >
            <ShoppingCart size={16} />
            Cart
          </button>
        </div>
      </div>
    </div>
  );
}
            -{discount}%
          </div>
        )}
      </div>

      <div>
        <p className="text-xs text-muted mb-1">{product.brand}</p>
        <h3 className="font-bold truncate mb-2">{product.name}</h3>

        <div className="flex items-center gap-1 mb-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < Math.round(product.rating) ? 'fill-zeal-yellow text-zeal-yellow' : 'text-gray-300'}
              />
            ))}
          </div>
          <span className="text-xs text-muted">{product.rating}/5</span>
        </div>

        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-lg">${product.price}</span>
            {originalPrice > product.price && (
              <span className="text-xs text-muted line-through">${originalPrice}</span>
            )}
          </div>
          {savings > 0 && (
            <p className="text-xs text-green-600">Save ${savings}</p>
          )}
        </div>

        <button className="w-full btn btn-primary text-sm flex items-center justify-center gap-2">
          <ShoppingCart size={16} />
          View Details
        </button>
      </div>
    </div>
  )
}
