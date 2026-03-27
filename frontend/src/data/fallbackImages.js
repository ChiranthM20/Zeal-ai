// Fallback images for products if URLs fail to load
export const fallbackImages = {
  // Clothes
  1: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
  2: 'https://images.unsplash.com/photo-1579554166842-8355e2cf0d52?w=400&h=400&fit=crop',
  3: 'https://images.unsplash.com/photo-1556821552-5ff63b1b3c34?w=400&h=400&fit=crop',
  4: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
  5: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop',
  // Laptops
  6: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
  7: 'https://images.unsplash.com/photo-1588872657840-790ff3bde4c5?w=400&h=400&fit=crop',
  8: 'https://images.unsplash.com/photo-1603468620905-8016b91decc4?w=400&h=400&fit=crop',
  9: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=400&fit=crop',
  10: 'https://images.unsplash.com/photo-1588872657840-790ff3bde4c5?w=400&h=400&fit=crop',
};

export const getImageUrl = (productId, fallback = true) => {
  return fallbackImages[productId] || 'https://images.unsplash.com/photo-1505228395891-9a51e7e86e81?w=400&h=400&fit=crop';
};
