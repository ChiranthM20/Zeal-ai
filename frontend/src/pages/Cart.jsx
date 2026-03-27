import React from 'react';
import { Trash2, ArrowLeft } from 'lucide-react';

export default function Cart({ items, onRemove, onQuantityChange, onBack }) {
  const total = items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);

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

      <h1 className="text-4xl font-bold text-black dark:text-white mb-8">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="mb-4 text-lg">Your cart is empty</p>
          <button onClick={onBack} className="text-yellow-400 hover:text-yellow-500 font-bold">
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div
                key={item.id}
                className="flex gap-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md"
              >
                {/* Image */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded"
                />

                {/* Details */}
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-black dark:text-white">{item.name}</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">{item.brand}</p>
                  <p className="font-bold text-yellow-400">${item.price}</p>
                </div>

                {/* Quantity and Price */}
                <div className="flex flex-col items-end justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onQuantityChange(item.id, (item.quantity || 1) - 1)}
                      className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded hover:opacity-80"
                      disabled={(item.quantity || 1) <= 1}
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-bold">{item.quantity || 1}</span>
                    <button
                      onClick={() => onQuantityChange(item.id, (item.quantity || 1) + 1)}
                      className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded hover:opacity-80"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => onRemove(item.id)}
                    className="text-red-500 hover:text-red-700 font-bold flex items-center gap-1"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-fit">
            <h2 className="font-bold text-xl mb-4 text-black dark:text-white">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600 dark:text-gray-300">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300 border-b pb-3">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-black dark:text-white">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 rounded-lg transition">
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
