import React from 'react';
import ThemeToggle from './ThemeToggle';
import { ShoppingCart, Settings } from 'lucide-react';

export default function Navbar({ cartCount, onNavigate, onToggleDarkMode }) {
  return (
    <nav className="bg-black dark:bg-white text-white dark:text-black shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center hover:opacity-80 transition"
          >
            <h1 className="text-2xl font-bold text-yellow-400">ZEAL AI</h1>
          </button>

          {/* Center nav items */}
          <div className="hidden md:flex space-x-8">
            <button
              onClick={() => onNavigate('home')}
              className="hover:text-yellow-400 transition font-bold"
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="hover:text-yellow-400 transition font-bold"
            >
              Products
            </button>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Cart Button */}
            <button
              onClick={() => onNavigate('cart')}
              className="relative hover:text-yellow-400 transition"
              title="Shopping Cart"
            >
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-400 text-black rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Settings Button */}
            <button
              onClick={() => onNavigate('settings')}
              className="hover:text-yellow-400 transition"
              title="Settings"
            >
              <Settings size={24} />
            </button>

            {/* Theme Toggle */}
            <ThemeToggle onToggle={onToggleDarkMode} />
          </div>
        </div>
      </div>
    </nav>
  );
}

