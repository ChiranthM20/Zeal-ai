import React from 'react';
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

export default function Settings({ onBack }) {
  const [profile, setProfile] = React.useState({
    name: 'Guest User',
    email: 'guest@zealai.com',
    newsletter: true,
  });

  const handleProfileChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-yellow-400 hover:text-yellow-500 mb-6 font-bold"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      <h1 className="text-4xl font-bold text-black dark:text-white mb-8">Settings</h1>

      <div className="space-y-8">
        {/* Profile Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">Profile</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleProfileChange('name', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => handleProfileChange('email', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:border-yellow-400"
              />
            </div>

            <div className="flex items-center gap-4 py-4 border-t border-gray-200 dark:border-gray-700">
              <input
                type="checkbox"
                checked={profile.newsletter}
                onChange={(e) => handleProfileChange('newsletter', e.target.checked)}
                className="w-5 h-5"
              />
              <label className="text-gray-700 dark:text-gray-300 font-bold">
                Subscribe to newsletter
              </label>
            </div>
          </div>

          <button className="mt-6 bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-2 px-6 rounded-lg transition">
            Save Changes
          </button>
        </div>

        {/* Display Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">Display</h2>
          
          <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700">
            <label className="text-gray-700 dark:text-gray-300 font-bold">Dark Mode</label>
            <ThemeToggle />
          </div>

          <div className="py-4">
            <label className="text-gray-700 dark:text-gray-300 font-bold">Color Scheme</label>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              ZEAL AI uses a black, white, and yellow color scheme for optimal accessibility
            </p>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">About</h2>
          
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <div>
              <p className="font-bold text-black dark:text-white mb-2">ZEAL AI Shop</p>
              <p className="text-sm">Version 1.0.0</p>
            </div>

            <div>
              <p className="font-bold text-black dark:text-white mb-2">About ZEAL AI</p>
              <p className="text-sm">
                ZEAL AI is an intelligent product assistant powered by advanced natural language processing
                and computer vision. It provides accurate product information and personalized recommendations.
              </p>
            </div>

            <div>
              <p className="font-bold text-black dark:text-white mb-2">Features</p>
              <ul className="text-sm space-y-1 list-disc list-inside">
                <li>Product information and specifications</li>
                <li>Image-based product identification</li>
                <li>Personalized recommendations</li>
                <li>Multi-image upload support</li>
                <li>Camera capture capability</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
