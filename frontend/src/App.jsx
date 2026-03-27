import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Settings from './pages/Settings'

export default function App() {
  const [page, setPage] = useState('home')
  const [currentProductId, setCurrentProductId] = useState(null)
  const [cartItems, setCartItems] = useState([])
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true')

  // Initialize dark mode on component mount
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', newDarkMode)
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const navigateTo = (pageName, productId = null) => {
    setPage(pageName)
    if (productId) {
      setCurrentProductId(productId)
    }
  }

  const handleAddToCart = (product) => {
    const existingItem = cartItems.find(item => item.id === product.id)
    
    if (existingItem) {
      setCartItems(cartItems.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }])
    }
  }

  const handleRemoveFromCart = (productId) => {
    setCartItems(cartItems.filter(item => item.id !== productId))
  }

  const handleUpdateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId)
    } else {
      setCartItems(cartItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      ))
    }
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="bg-white dark:bg-gray-900 text-black dark:text-white">
        <Navbar 
          cartCount={cartItems.length}
          onNavigate={navigateTo}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
        />

        <main className="pt-20">
          {page === 'home' && (
            <Home 
              onProductClick={(id) => navigateTo('product', id)}
              onAddToCart={handleAddToCart}
            />
          )}
          
          {page === 'product' && (
            <ProductDetail 
              productId={currentProductId}
              onBack={() => navigateTo('home')}
              onAddToCart={handleAddToCart}
            />
          )}
          
          {page === 'cart' && (
            <Cart 
              items={cartItems}
              onRemove={handleRemoveFromCart}
              onUpdateQuantity={handleUpdateQuantity}
              onBack={() => navigateTo('home')}
            />
          )}
          
          {page === 'settings' && (
            <Settings onBack={() => navigateTo('home')} />
          )}
        </main>
      </div>
    </div>
  )
}
