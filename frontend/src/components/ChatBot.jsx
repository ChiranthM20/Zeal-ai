import React from 'react';
import { Send, X, Upload } from 'lucide-react';
import { sendChatMessage, sendImageQuery, sendLinkQuery } from '../services/api';
import ImageUploader from './ImageUploader';
import CameraCapture from './CameraCapture';

export default function ChatBot({ productId = null, onClose = null }) {
  const [messages, setMessages] = React.useState([]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [showUpload, setShowUpload] = React.useState(false);
  const [selectedImages, setSelectedImages] = React.useState([]);
  const messagesEndRef = React.useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setLoading(true);

    try {
      let result;
      
      // Check if it's a link query
      if (userMessage.includes('/product/') || userMessage.includes('product/')) {
        result = await sendLinkQuery(userMessage);
      } else if (selectedImages.length > 0) {
        // Image query
        const imageLabels = selectedImages.map(img => img.name || 'image');
        result = await sendImageQuery(userMessage, imageLabels, productId);
        setSelectedImages([]);
      } else {
        // Regular chat
        result = await sendChatMessage(userMessage, productId);
      }

      const aiMessage = result.response || 'Sorry, I could not process that.';
      setMessages(prev => [...prev, { type: 'ai', text: aiMessage }]);
    } catch (error) {
      setMessages(prev => [...prev, { type: 'ai', text: 'Error processing message. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageCapture = (imageData) => {
    setSelectedImages([...selectedImages, { preview: imageData, name: 'captured-image' }]);
  };

  const handleImagesSelected = (images) => {
    setSelectedImages(images);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-bold text-black dark:text-white">ZEAL AI</h2>
        {onClose && (
          <button onClick={onClose} className="hover:opacity-60">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            <p className="font-semibold mb-2">Hello! I'm ZEAL AI</p>
            <p>Ask me anything about products, features, prices, or upload images for product identification.</p>
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <div key={idx} className={lex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}}>
            <div
              className={max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                msg.type === 'user'
                  ? 'bg-yellow-400 text-black'
                  : 'bg-gray-200 dark:bg-gray-700 text-black dark:text-white'
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded-lg">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Image Upload Area */}
      {showUpload && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900">
          <ImageUploader onImagesSelected={handleImagesSelected} />
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {selectedImages.length} image(s) selected
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900 space-y-2">
        {/* Controls */}
        <div className="flex gap-2 justify-between">
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="flex items-center gap-2 text-sm px-3 py-1 bg-black dark:bg-white text-white dark:text-black rounded hover:opacity-80 transition"
          >
            <Upload size={14} />
            Images
          </button>
          <CameraCapture onImageCapture={handleImageCapture} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ZEAL AI..."
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:border-yellow-400"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-yellow-400 text-black font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition flex items-center gap-2"
          >
            <Send size={16} />
          </button>
        </form>

        {/* Product Link Hint */}
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Tip: Paste a product link like "/product/1" to ask about that product
        </div>
      </div>
    </div>
  );
}
