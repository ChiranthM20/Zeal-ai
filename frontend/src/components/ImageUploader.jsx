import React from 'react';
import { Upload, X } from 'lucide-react';

export default function ImageUploader({ onImagesSelected }) {
  const [images, setImages] = React.useState([]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      id: Math.random(),
      file,
      preview: URL.createObjectURL(file),
      labels: []
    }));
    setImages([...images, ...newImages]);
    onImagesSelected([...images, ...newImages]);
  };

  const removeImage = (id) => {
    const updated = images.filter(img => img.id !== id);
    setImages(updated);
    onImagesSelected(updated);
  };

  return (
    <div className="space-y-3">
      {/* Upload Area */}
      <label className="block border-2 border-dashed border-yellow-400 rounded-lg p-4 cursor-pointer hover:bg-yellow-50 dark:hover:bg-gray-700 transition">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-300">
          <Upload size={20} />
          <span>Click to upload images or drag and drop</span>
        </div>
      </label>

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map(image => (
            <div key={image.id} className="relative">
              <img src={image.preview} alt="preview" className="w-full h-20 object-cover rounded" />
              <button
                onClick={() => removeImage(image.id)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
