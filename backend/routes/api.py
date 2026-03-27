from flask import Blueprint, request, jsonify, current_app
import sys
import os
import json

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ai.zeal_ai import ZealAI
from utils.link_utils import parse_product_link

api_bp = Blueprint('api', __name__)
zeal = ZealAI()

# Constants
MAX_MESSAGE_LENGTH = 2000
MAX_PRODUCT_ID = 10

def load_products():
    """Load products from current app config"""
    try:
        return current_app.config.get('PRODUCTS', [])
    except:
        try:
            data_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'products.json')
            with open(data_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except:
            return []

def error_response(message, status_code=400):
    """Consistent error response format"""
    return jsonify({
        'error': message,
        'success': False
    }), status_code

@api_bp.route('/products', methods=['GET'])
def get_products():
    """GET /api/products - Get all products"""
    try:
        products = load_products()
        if not products:
            return error_response('No products found', 404)
        return jsonify({
            'success': True,
            'count': len(products),
            'data': products
        })
    except Exception as e:
        return error_response(f'Server error: {str(e)}', 500)

@api_bp.route('/product/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """GET /api/product/<id> - Get single product by ID"""
    try:
        if product_id < 1 or product_id > MAX_PRODUCT_ID:
            return error_response(f'Product ID must be between 1 and {MAX_PRODUCT_ID}', 400)
        
        products = load_products()
        product = next((p for p in products if p.get('id') == product_id), None)
        
        if not product:
            return error_response('Product not found', 404)
        
        return jsonify({
            'success': True,
            'data': product
        })
    except Exception as e:
        return error_response(f'Server error: {str(e)}', 500)

@api_bp.route('/chat', methods=['POST'])
def chat():
    """POST /api/chat - Process chat message for selected product"""
    try:
        if not request.json:
            return error_response('Request body must be JSON', 400)
        
        message = request.json.get('message', '').strip()
        current_product_id = request.json.get('current_product_id')
        
        # Validate message
        if not message:
            return error_response('Message cannot be empty', 400)
        
        if len(message) > MAX_MESSAGE_LENGTH:
            return error_response(f'Message exceeds maximum length of {MAX_MESSAGE_LENGTH}', 400)
        
        # Validate product ID if provided
        if current_product_id is not None:
            if not isinstance(current_product_id, int) or current_product_id < 1 or current_product_id > MAX_PRODUCT_ID:
                return error_response('Invalid product ID', 400)
        
        products = load_products()
        result = zeal.process_query(message, current_product_id, None, products)
        
        return jsonify({
            'success': True,
            'data': result
        })
    except Exception as e:
        return error_response(f'Chat processing error: {str(e)}', 500)

@api_bp.route('/image-query', methods=['POST'])
def image_query():
    """POST /api/image-query - Process image-based query using CLIP"""
    try:
        if not request.json:
            return error_response('Request body must be JSON', 400)
        
        message = request.json.get('message', '').strip()
        image_labels = request.json.get('image_labels', [])
        current_product_id = request.json.get('current_product_id')
        
        # Validate inputs
        if not message and not image_labels:
            return error_response('Either message or image_labels must be provided', 400)
        
        if message and len(message) > MAX_MESSAGE_LENGTH:
            return error_response(f'Message exceeds maximum length', 400)
        
        if not isinstance(image_labels, list):
            return error_response('image_labels must be an array', 400)
        
        if len(image_labels) > 20:
            return error_response('Too many image labels (max 20)', 400)
        
        # Validate product ID if provided
        if current_product_id is not None:
            if not isinstance(current_product_id, int) or current_product_id < 1 or current_product_id > MAX_PRODUCT_ID:
                return error_response('Invalid product ID', 400)
        
        products = load_products()
        result = zeal.process_query(message, current_product_id, image_labels, products)
        
        return jsonify({
            'success': True,
            'data': result
        })
    except Exception as e:
        return error_response(f'Image query processing error: {str(e)}', 500)

@api_bp.route('/link-query', methods=['POST'])
def link_query():
    """POST /api/link-query - Process product link query"""
    try:
        if not request.json:
            return error_response('Request body must be JSON', 400)
        
        link = request.json.get('link', '').strip()
        message = request.json.get('message', '').strip()
        
        # Validate inputs
        if not link:
            return error_response('Product link cannot be empty', 400)
        
        if message and len(message) > MAX_MESSAGE_LENGTH:
            return error_response('Message exceeds maximum length', 400)
        
        # Parse product ID from link
        product_id = parse_product_link(link)
        if product_id is None or product_id < 1 or product_id > MAX_PRODUCT_ID:
            return error_response('Invalid or unrecognized product link', 400)
        
        products = load_products()
        product = next((p for p in products if p.get('id') == product_id), None)
        
        if not product:
            return error_response('Product not found', 404)
        
        result = zeal.process_query(message or 'Tell me about this product', product_id, None, products)
        
        return jsonify({
            'success': True,
            'product_id': product_id,
            'data': result
        })
    except Exception as e:
        return error_response(f'Link query processing error: {str(e)}', 500)

@api_bp.route('/health', methods=['GET'])
def health():
    """GET /api/health - Health check endpoint"""
    try:
        products = load_products()
        return jsonify({
            'status': 'ok',
            'model': 'ready',
            'products_loaded': len(products)
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 503

