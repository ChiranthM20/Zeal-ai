import { MessageCircle, Zap } from 'lucide-react'

export default function Intro({ onStart }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white to-gray-50 dark:from-black dark:to-gray-900 px-4">
      <div className="text-center max-w-2xl">
        <div className="mb-8 flex justify-center">
          <div className="w-20 h-20 bg-zeal-yellow rounded-full flex items-center justify-center text-4xl font-bold text-black">
            Z
          </div>
        </div>

        <h1 className="text-5xl font-bold mb-4">ZEAL AI</h1>
        <p className="text-2xl mb-6 text-muted">Your Smart Shopping Assistant</p>

        <p className="text-lg text-muted mb-8 leading-relaxed">
          Welcome to ZEAL AI. I'm here to help you make smarter shopping decisions. 
          Ask me anything about our products, compare items, or upload images to get instant product insights.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
            <MessageCircle className="text-zeal-yellow mx-auto mb-3" size={36} />
            <h3 className="font-bold mb-2">Ask Questions</h3>
            <p className="text-sm text-muted">Get accurate answers about any product</p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
            <Zap className="text-zeal-yellow mx-auto mb-3" size={36} />
            <h3 className="font-bold mb-2">Compare Products</h3>
            <p className="text-sm text-muted">Find the best product for your needs</p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border-2 border-gray-200 dark:border-gray-700">
            <MessageCircle className="text-zeal-yellow mx-auto mb-3" size={36} />
            <h3 className="font-bold mb-2">Analyze Images</h3>
            <p className="text-sm text-muted">Upload images to identify products</p>
          </div>
        </div>

        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 mb-8 border-l-4 border-zeal-yellow">
          <h3 className="font-bold mb-4">Try These:</h3>
          <div className="space-y-2 text-sm">
            <button className="block w-full btn btn-ghost text-left">💬 What can you do?</button>
            <button className="block w-full btn btn-ghost text-left">⚖️ How do you help?</button>
            <button className="block w-full btn btn-ghost text-left">🔄 Can you compare products?</button>
          </div>
        </div>

        <button onClick={onStart} className="btn btn-primary text-lg px-12 py-4">
          Start Chat →
        </button>
      </div>
    </div>
  )
}
