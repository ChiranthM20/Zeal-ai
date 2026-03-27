import React from 'react';
import { Camera, X } from 'lucide-react';

export default function CameraCapture({ onImageCapture }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsOpen(true);
    } catch (error) {
      console.error('Camera error:', error);
      alert('Unable to access camera. Check browser permissions.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      const imageData = canvasRef.current.toDataURL('image/jpeg');
      onImageCapture(imageData);
      closeCamera();
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={startCamera}
        className="w-full flex items-center justify-center gap-2 bg-black dark:bg-white text-white dark:text-black font-bold py-2 px-4 rounded hover:opacity-80 transition"
      >
        <Camera size={18} />
        Take Photo
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-lg w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Capture Photo</h3>
          <button onClick={closeCamera} className="hover:opacity-60">
            <X size={20} />
          </button>
        </div>
        
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-64 bg-black rounded-lg mb-4"
        />
        
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="flex gap-2">
          <button
            onClick={capturePhoto}
            className="flex-1 bg-yellow-400 text-black font-bold py-2 rounded hover:bg-yellow-500"
          >
            Capture
          </button>
          <button
            onClick={closeCamera}
            className="flex-1 bg-gray-300 dark:bg-gray-700 text-black dark:text-white font-bold py-2 rounded hover:opacity-80"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
