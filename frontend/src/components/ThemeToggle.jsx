import React from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle({ onToggle }) {
  const [isDark, setIsDark] = React.useState(localStorage.getItem('darkMode') === 'true');

  const handleToggle = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    localStorage.setItem('darkMode', newMode);
    if (onToggle) {
      onToggle(newMode);
    }
  };

  React.useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <button
      onClick={handleToggle}
      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
      aria-label="Toggle dark mode"
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
