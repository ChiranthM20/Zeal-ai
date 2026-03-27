"""Image processing utilities for ZEAL AI"""

import base64
import io
from PIL import Image
import json
import os

def process_base64_image(image_data):
    """
    Process base64 encoded image data.
    
    Args:
        image_data: Base64 encoded image string (may include data URL prefix)
        
    Returns:
        dict: {success: bool, image: PIL.Image or None, error: str or None}
    """
    try:
        # Remove data URL prefix if present
        if isinstance(image_data, str):
            if image_data.startswith('data:image'):
                image_data = image_data.split(',')[1]
        
        # Decode base64
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))
        
        return {
            'success': True,
            'image': image,
            'error': None
        }
    except Exception as e:
        return {
            'success': False,
            'image': None,
            'error': str(e)
        }

def resize_image(image, max_size=512):
    """
    Resize image for processing.
    
    Args:
        image: PIL.Image object
        max_size: Maximum size for longest dimension
        
    Returns:
        PIL.Image: Resized image
    """
    try:
        if image.width > max_size or image.height > max_size:
            image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
        return image
    except Exception:
        return image

def get_image_labels_from_labels(image_labels):
    """
    Process image labels for similarity matching.
    
    Args:
        image_labels: List of label strings from image analysis
        
    Returns:
        dict: {original: list, combined: str for embedding}
    """
    try:
        if not image_labels:
            return {'original': [], 'combined': ''}
        
        # Ensure it's a list
        if isinstance(image_labels, str):
            image_labels = [image_labels]
        
        # Clean and filter labels
        cleaned_labels = [label.strip().lower() for label in image_labels if label]
        combined = ' '.join(cleaned_labels)
        
        return {
            'original': cleaned_labels,
            'combined': combined
        }
    except Exception:
        return {'original': [], 'combined': ''}

def extract_product_features_from_labels(image_labels, products):
    """
    Extract product features based on image labels for matching.
    
    Args:
        image_labels: List of extracted image labels/text
        products: List of product dictionaries
        
    Returns:
        dict: Product matching scores
    """
    try:
        if not image_labels or not products:
            return {}
        
        label_text = ' '.join(str(label).lower() for label in image_labels)
        matches = {}
        
        for product in products:
            score = 0
            product_id = product.get('id')
            category = product.get('category', '').lower()
            brand = product.get('brand', '').lower()
            name = product.get('name', '').lower()
            
            # Category matching (highest priority for cloth vs laptop)
            if category in label_text:
                score += 10
            elif ('laptop' in label_text or 'computer' in label_text) and category == 'laptops':
                score += 5
            elif ('cloth' in label_text or 'shirt' in label_text or 'polo' in label_text) and category == 'clothes':
                score += 5
            
            # Brand matching
            if brand in label_text:
                score += 3
            
            # Product name matching
            if name in label_text:
                score += 2
            
            if score > 0:
                matches[product_id] = score
        
        return matches
    except Exception:
        return {}
